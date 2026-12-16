import {
  createMinutePage,
  getPageByPath,
  InitializeGrowiApiClient,
  publishPage,
  unpublishPage,
} from "@board/growi/client";
import { prisma } from "@board/prisma/client";
import {
  Client,
  Events,
  GatewayIntentBits,
  type ThreadChannel,
} from "discord.js";

// ---------- 環境変数 ----------
const getEnv = (name: string): string => {
  const value = process.env[name];
  if (!value) {
    throw new Error(`環境変数 ${name} が設定されていません`);
  }
  return value;
};

const DISCORD_BOT_TOKEN = getEnv("DISCORD_BOT_TOKEN");
const FORUM_CHANNEL_ID = getEnv("DISCORD_FORUM_CHANNEL_ID");
const OPENROUTER_API_KEY = getEnv("OPENROUTER_API_KEY");
const OPENROUTER_BASE_URL =
  process.env.OPENROUTER_BASE_URL ?? "https://openrouter.ai/api/v1";
const OPENROUTER_MODEL =
  process.env.OPENROUTER_MODEL ?? "google/gemini-2.0-flash-001";
const GROWI_BASE_URL = getEnv("GROWI_BASE_URL").replace(/\/$/, "");
const GROWI_API_TOKEN = getEnv("GROWI_API_TOKEN");
const GROWI_MINUTE_PAGE_DIR =
  process.env.GROWI_MINUTE_PAGE_DIR ?? "/役員会/議事録";
const GROWI_MINUTE_GRANT_GROUP_ID = getEnv("GROWI_MINUTE_GRANT_GROUP_ID");

// ---------- タグ名（フォーラムチャンネルのタグと一致させる） ----------
const TAG_PENDING = "保留・審議中"; // 新規スレッド作成時に付与
const TAG_APPROVED = "可決"; // OpenRouter で要約 → GROWI 保存 → レビュー待ち
const TAG_REJECTED = "否決"; // OpenRouter で要約 → GROWI 保存 → レビュー待ち
const TAG_GENERATING = "議事録生成中"; // 要約作業中
const TAG_REVIEW = "レビュー待ち"; // 要約完了、レビュー待ち
const TAG_PUBLIC = "公開"; // レビュー待ち解除 + GROWI 公開
const TAG_NON_PUBLIC = "非公開"; // レビュー待ち解除 + GROWI 非公開

const SUMMARIZED_STATUSES = new Set(["review", "published", "unpublished"]);

// 同じスレッドの要約処理が並行実行されるのを防ぐプロセス内ロック
const summarizingThreads = new Set<string>();

// ---------- GROWI クライアント初期化 ----------
InitializeGrowiApiClient({
  appName: "boardmembers",
  baseURL: GROWI_BASE_URL,
  token: GROWI_API_TOKEN,
});

const grantUserGroupIds = [
  { type: "GROUP", item: GROWI_MINUTE_GRANT_GROUP_ID },
];

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.GuildMessageContent,
  ],
});

// フォーラムチャンネル（親）の availableTags からタグ ID を引く（存在しなければ undefined）
const findTagId = (
  thread: ThreadChannel,
  tagName: string,
): string | undefined => {
  const parent = thread.parent as
    | { availableTags: { id: string; name: string }[] }
    | undefined;
  return parent?.availableTags.find((tag) => tag.name === tagName)?.id;
};

// タグ ID からタグ名を引く（親チャンネルの availableTags を参照）
const tagNameById = (thread: ThreadChannel): Map<string, string> => {
  const parent = thread.parent as
    | { availableTags: { id: string; name: string }[] }
    | undefined;
  return new Map(parent?.availableTags?.map((tag) => [tag.id, tag.name]) ?? []);
};

// GROWI のページパスに使えるよう、スレッド名から禁止文字を置換する
const sanitizePageName = (name: string): string =>
  name.replace(/[/\\#?%*:|"<>]/g, "-").trim();

// GROWI ページの URL（/{pageId} 形式）を生成する
const growiPageUrl = (pageId: string) => `${GROWI_BASE_URL}/page/${pageId}`;

/**
 * スレッドの会話ログを、要約用テキストとして取得する（スターターメッセージ含む）
 */
const fetchThreadTranscript = async (
  thread: ThreadChannel,
): Promise<string> => {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 30_000);
  try {
    const messages = await thread.messages.fetch({
      limit: 100,
      signal: controller.signal,
    });
    const sorted = messages.sort(
      (a, b) => a.createdTimestamp - b.createdTimestamp,
    );
    return sorted
      .map((message) => {
        const author = message.author ?? message.member?.user;
        const name = author
          ? (message.member?.nickname ?? author.username)
          : "不明";
        return `${name}: ${message.content ?? "(本文なし)"}`;
      })
      .join("\n");
  } finally {
    clearTimeout(timeoutId);
  }
};

/**
 * OpenRouter 経由で会話ログを議事録に要約する
 */
const summarizeMinutes = async (
  threadName: string,
  transcript: string,
): Promise<string> => {
  const prompt = `あなたは役員会の書記です。
以下の Discord フォーラムスレッドの会話ログを読み、日本語の議事録を作成してください。

# スレッド名
${threadName}

# 会話ログ
${transcript}

以下の形式でマークダウンを出力してください。見出しは必ず含め、余計な前置きは不要です。

## 会議名
${threadName}

## 概要
...

## 決定事項
- ...

## アクションアイテム
- ...`;

  const response = await fetch(`${OPENROUTER_BASE_URL}/chat/completions`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${OPENROUTER_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: OPENROUTER_MODEL,
      messages: [{ role: "user", content: prompt }],
    }),
  });

  if (!response.ok) {
    const text = await response.text();
    throw new Error(`OpenRouter API エラー (${response.status}): ${text}`);
  }

  const data = await response.json();
  const content = data.choices?.[0]?.message?.content ?? "";
  if (!content?.trim()) {
    throw new Error("OpenRouter から空の要約が返されました");
  }
  return content;
};

/**
 * 議事録生成中タグを外す（失敗経路で呼び出す）
 */
const removeGeneratingTag = async (
  thread: ThreadChannel,
  generatingTagId: string | undefined,
): Promise<void> => {
  if (!generatingTagId) return;
  const nextIds = thread.appliedTags.filter((id) => id !== generatingTagId);
  try {
    await thread.setAppliedTags(nextIds);
  } catch (error) {
    console.error(
      `[${thread.id}] 議事録生成中タグの解除に失敗しました:`,
      error,
    );
  }
};

/**
 * 可決/否決タグが付いたら OpenRouter で要約し GROWI に保存、レビュー待ちタグに切り替える
 */
const handleSummarize = async (thread: ThreadChannel) => {
  // 同じスレッドの並行実行を防止
  if (summarizingThreads.has(thread.id)) {
    console.log(`[${thread.id}] 要約処理が既に実行中です`);
    return;
  }
  summarizingThreads.add(thread.id);
  try {
    const existing = await prisma.minute.findUnique({
      where: { discordThreadId: thread.id },
    });
    if (existing && SUMMARIZED_STATUSES.has(existing.status)) {
      return; // すでに要約済み
    }

    // 議事録生成中タグを付与
    const generatingTagId = findTagId(thread, TAG_GENERATING);
    if (generatingTagId && !thread.appliedTags.includes(generatingTagId)) {
      await thread.setAppliedTags([...thread.appliedTags, generatingTagId]);
    }

    let summary: string;
    try {
      const transcript = await fetchThreadTranscript(thread);
      summary = await summarizeMinutes(thread.name, transcript);
    } catch (error) {
      console.error(`[${thread.id}] 要約に失敗しました:`, error);
      await removeGeneratingTag(thread, generatingTagId);
      return;
    }

    // GROWI ページパス（同名重複回避）
    let pagePath = `${GROWI_MINUTE_PAGE_DIR}/${sanitizePageName(thread.name)}`;
    try {
      await getPageByPath(pagePath);
      pagePath = `${GROWI_MINUTE_PAGE_DIR}/${sanitizePageName(thread.name)}-${thread.id.slice(-6)}`;
      // サフィックス付きパスも既存ならエラーとして扱う（重複回避）
      try {
        await getPageByPath(pagePath);
        throw new Error(`GROWI ページパスが既に存在します: ${pagePath}`);
      } catch (err: unknown) {
        const e = err as { status?: number; response?: { status?: number } };
        if (e?.status !== 404 && e?.response?.status !== 404) {
          throw err;
        }
      }
    } catch (error: unknown) {
      const err = error as { status?: number; response?: { status?: number } };
      if (err?.status !== 404 && err?.response?.status !== 404) {
        console.error(`[${thread.id}] GROWI ページ確認に失敗しました:`, error);
        await removeGeneratingTag(thread, generatingTagId);
        return;
      }
    }

    let pageId: string;
    try {
      const result = await createMinutePage({
        path: pagePath,
        body: `# ${thread.name}\n\n出典: ${thread.url}\n\n${summary}`,
        grantUserGroupIds,
      });
      pageId = result.id;
    } catch (error) {
      console.error(`[${thread.id}] GROWI への保存に失敗しました:`, error);
      await removeGeneratingTag(thread, generatingTagId);
      return;
    }

    // GROWI ページ作成直後に DB 保存（Discord タグ更新より先）
    const reviewTagId = findTagId(thread, TAG_REVIEW);
    const nextIds = thread.appliedTags.filter((id) => id !== generatingTagId);
    const names = tagNameById(thread);
    if (reviewTagId && !nextIds.includes(reviewTagId))
      nextIds.push(reviewTagId);
    const nextNames = nextIds
      .map((id) => names.get(id))
      .filter((name): name is string => name !== undefined);

    await prisma.minute.upsert({
      where: { discordThreadId: thread.id },
      update: {
        title: thread.name,
        content: summary,
        growiPageId: pageId,
        growiPageUrl: growiPageUrl(pageId),
        status: "review",
        tags: nextNames,
      },
      create: {
        title: thread.name,
        content: summary,
        discordThreadId: thread.id,
        discordThreadUrl: thread.url,
        growiPageId: pageId,
        growiPageUrl: growiPageUrl(pageId),
        status: "review",
        tags: nextNames,
      },
    });

    // Discord タグ更新は DB 保存後に実行（失敗しても DB 記録は残る）
    try {
      await thread.setAppliedTags(nextIds);
    } catch (error) {
      console.error(`[${thread.id}] Discord タグ更新に失敗しました:`, error);
    }

    console.log(`[${thread.id}] 議事録を作成しました: ${pagePath}`);
  } finally {
    summarizingThreads.delete(thread.id);
  }
};

/**
 * レビュー待ち解除 + 公開/非公開 タグに応じて GROWI ページを公開/非公開にする
 * （GROWI の権限・グループ設定は変更しない）
 */
const handlePublishChange = async (thread: ThreadChannel) => {
  const minute = await prisma.minute.findUnique({
    where: { discordThreadId: thread.id },
  });
  if (!minute?.growiPageId) return;

  const publicTagId = findTagId(thread, TAG_PUBLIC);
  const nonPublicTagId = findTagId(thread, TAG_NON_PUBLIC);
  const isPublic =
    publicTagId !== undefined && thread.appliedTags.includes(publicTagId);
  const isNonPublic =
    nonPublicTagId !== undefined && thread.appliedTags.includes(nonPublicTagId);
  if (!isPublic && !isNonPublic) return;

  try {
    if (isPublic) {
      await publishPage(minute.growiPageId);
      await prisma.minute.update({
        where: { id: minute.id },
        data: { status: "published" },
      });
    } else {
      await unpublishPage(minute.growiPageId);
      await prisma.minute.update({
        where: { id: minute.id },
        data: { status: "unpublished" },
      });
    }
    console.log(
      `[${thread.id}] GROWI ページを ${isPublic ? "公開" : "非公開"} にしました`,
    );
  } catch (error) {
    console.error(`[${thread.id}] GROWI 公開/非公開に失敗しました:`, error);
  }
};

client.on(Events.ThreadCreate, async (thread) => {
  try {
    // 対象フォーラムチャンネル内の新規スレッドに「保留・審議中」を付与
    if (thread.parentId !== FORUM_CHANNEL_ID) return;

    const tagId = findTagId(thread, TAG_PENDING);
    if (tagId && !thread.appliedTags.includes(tagId)) {
      await thread.setAppliedTags([...thread.appliedTags, tagId]);
      console.log(`[${thread.id}] 新規スレッド: ${TAG_PENDING} を付与`);
    }
  } catch (error) {
    console.error(`[${thread.id}] ThreadCreate エラー:`, error);
  }
});

client.on(Events.ThreadUpdate, async (oldThread, newThread) => {
  try {
    if (newThread.parentId !== FORUM_CHANNEL_ID) return;

    const oldTagIds = new Set(oldThread.appliedTags);
    const addedIds = newThread.appliedTags.filter((id) => !oldTagIds.has(id));
    const removedIds = oldThread.appliedTags.filter(
      (id) => !newThread.appliedTags.includes(id),
    );
    const names = tagNameById(newThread);
    const addedNames = addedIds
      .map((id) => names.get(id))
      .filter((name): name is string => name !== undefined);
    const removedNames = removedIds
      .map((id) => names.get(id))
      .filter((name): name is string => name !== undefined);

    // 可決/否決 → 議事録生成（要約 → GROWI 保存 → レビュー待ち）
    if (
      addedNames.includes(TAG_APPROVED) ||
      addedNames.includes(TAG_REJECTED)
    ) {
      await handleSummarize(newThread);
      return;
    }

    // レビュー待ち解除 + 公開/非公開 → GROWI 公開/非公開
    if (
      removedNames.includes(TAG_REVIEW) &&
      (addedNames.includes(TAG_PUBLIC) || addedNames.includes(TAG_NON_PUBLIC))
    ) {
      await handlePublishChange(newThread);
    }
  } catch (error) {
    console.error(`[${newThread.id}] ThreadUpdate エラー:`, error);
  }
});

client.on(Events.Error, (error) =>
  console.error("Discord クライアントエラー:", error),
);
client.on(Events.Warn, (warn) => console.warn("Discord 警告:", warn));

client.login(DISCORD_BOT_TOKEN).then(() => {
  console.log("DiscordBot が起動しました");
});
