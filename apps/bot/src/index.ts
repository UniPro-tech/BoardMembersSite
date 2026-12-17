import {
  createMinutePage,
  type GrantUserGroup,
  getPageByPath,
  InitializeGrowiApiClient,
  unpublishPage,
} from "@board/growi/client";
import { prisma } from "@board/prisma/client";
import { OpenRouter } from "@openrouter/sdk";
import axios from "axios";
import {
  Client,
  EmbedBuilder,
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
const GROWI_ACCESS_TOKEN = getEnv("GROWI_ACCESS_TOKEN");
const GROWI_MINUTE_PAGE_DIR =
  process.env.GROWI_MINUTE_PAGE_DIR ?? "/役員会/議事録";
const GROWI_MINUTE_GRANT_GROUP_ID = getEnv("GROWI_MINUTE_GRANT_GROUP_ID");

// ---------- OpenRouter クライアント ----------
const openrouter = new OpenRouter({
  apiKey: OPENROUTER_API_KEY,
  serverURL: OPENROUTER_BASE_URL,
  timeoutMs: 900_000,
  retryConfig: { strategy: "none" },
});

// ---------- タグ名（フォーラムチャンネルのタグと一致させる） ----------
const TAG_PENDING = "保留・審議中"; // 新規スレッド作成時に付与
const TAG_APPROVED = "可決"; // OpenRouter で要約 → GROWI 保存 → wip化
const TAG_REJECTED = "否決"; // OpenRouter で要約 → GROWI 保存 → wip化
const TAG_GENERATING = "議事録生成中"; // 要約作業中

const SUMMARIZED_STATUSES = new Set(["review", "published", "unpublished"]);

// スレッドタグの上限（Discord は 1 スレッドに最大 5 件まで適用可能）
const MAX_APPLIED_TAGS = 5;

// 状態タグ：同時に 1 件だけ有効にし、遷移時に置き換える
const STATE_TAG_NAMES = [TAG_PENDING, TAG_GENERATING] as const;

// 同じスレッドの要約処理が並行実行されるのを防ぐプロセス内ロック
const summarizingThreads = new Set<string>();

// ---------- GROWI クライアント初期化 ----------
InitializeGrowiApiClient({
  appName: "boardmembers",
  baseURL: GROWI_BASE_URL,
  token: GROWI_ACCESS_TOKEN,
});

const grantUserGroupIds: GrantUserGroup[] = [
  { type: "UserGroup", item: GROWI_MINUTE_GRANT_GROUP_ID },
];

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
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

// 状態タグの ID 一覧を引く
const stateTagIds = (thread: ThreadChannel): string[] =>
  STATE_TAG_NAMES.map((name) => findTagId(thread, name)).filter(
    (id): id is string => id !== undefined,
  );

/**
 * スレッドの適用タグを再計算して Discord に反映する。
 * 状態タグは排他的に適用し、Discord のタグ上限（5 件）以内に収める。
 * 返り値は適用後のタグ ID 配列。
 */
const applyTagChanges = async (
  thread: ThreadChannel,
  changes: { add?: string[]; remove?: string[] },
): Promise<string[]> => {
  const { add = [], remove = [] } = changes;
  const appliedStateIds = new Set(stateTagIds(thread));
  const addSet = new Set(add);

  let next = thread.appliedTags.filter((id) => !remove.includes(id));
  for (const id of addSet) {
    if (!next.includes(id)) next.push(id);
  }

  // 追加された状態タグがあれば、他の状態タグを外す（状態の排他）
  const addedState = [...addSet].find((id) => appliedStateIds.has(id));
  if (addedState !== undefined) {
    appliedStateIds.delete(addedState);
    next = next.filter((id) => !appliedStateIds.has(id));
  }

  // タグ上限を超える場合は、追加対象でも状態タグでもないタグから優先的に外す。
  // それでも超える場合は、追加対象ではない状態タグから外す。
  // 追加しようとしている状態タグ（例: レビュー待ち）は最後まで保持する。
  // 可決・否決（議決結果タグ）も保護対象とし、上限超過時の外し候補から除外する。
  const approvedTagId = findTagId(thread, TAG_APPROVED);
  const rejectedTagId = findTagId(thread, TAG_REJECTED);
  const protectedIds = new Set<string>([
    ...addSet,
    ...stateTagIds(thread),
    ...(approvedTagId ? [approvedTagId] : []),
    ...(rejectedTagId ? [rejectedTagId] : []),
  ]);

  while (next.length > MAX_APPLIED_TAGS) {
    const id = next.find((nid) => !protectedIds.has(nid));
    if (id === undefined) break;
    next = next.filter((nid) => nid !== id);
  }
  while (next.length > MAX_APPLIED_TAGS) {
    const currentStateIds = new Set(stateTagIds(thread));
    const id = next.find((nid) => currentStateIds.has(nid) && !addSet.has(nid));
    if (id === undefined) break;
    next = next.filter((nid) => nid !== id);
  }

  const unchanged =
    next.length === thread.appliedTags.length &&
    next.every((id, index) => id === thread.appliedTags[index]);
  if (unchanged) return thread.appliedTags;

  await thread.setAppliedTags(next);
  return next;
};

// GROWI のページパスに使えるよう、スレッド名から禁止文字を置換する
const sanitizePageName = (name: string): string =>
  name.replace(/[/\\#?%*:|"<>]/g, "-").trim();

// GROWI ページの URL（/{pageId} 形式）を生成する
const growiPageUrl = (pageId: string) => `${GROWI_BASE_URL}/${pageId}`;

/**
 * スレッドの会話ログを、要約用テキストとして取得する（スターターメッセージ含む）
 */
const fetchThreadTranscript = async (
  thread: ThreadChannel,
): Promise<string> => {
  const messages = await thread.messages.fetch({
    limit: 100,
  });
  const sorted = [...messages.values()].sort(
    (a, b) => a.createdTimestamp - b.createdTimestamp,
  );

  // スターターメッセージは message_count に含まれないため、
  // 件数に関係なく別途取得して先頭に含める
  try {
    const starter = await thread.fetchStarterMessage();
    if (starter && !sorted.some((message) => message.id === starter.id)) {
      sorted.unshift(starter);
    }
  } catch (error) {
    console.error(
      `[${thread.id}] スターターメッセージの取得に失敗しました:`,
      error,
    );
  }

  return sorted
    .map((message) => {
      const author = message.author ?? message.member?.user;
      const name = author
        ? (message.member?.nickname ?? author.username)
        : "不明";
      return `${name}: ${message.content ?? "(本文なし)"}`;
    })
    .join("\n");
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

以下の形式でマークダウンを出力してください。見出しは必ず含め、余計な前置きや思考過程の出力は不要です。
また、決定事項には賛成者・反対者・棄権者の記載をしてください。

## 会議名
${threadName}

## 概要
...

## 決定事項
- ...

## アクションアイテム
- ...`;

  const stream = await openrouter.chat.send({
    chatRequest: {
      model: OPENROUTER_MODEL,
      messages: [
        {
          role: "user",
          content: prompt,
        },
      ],
      stream: true,
    },
  });

  let response = "";
  for await (const chunk of stream) {
    const content = chunk.choices[0]?.delta?.content;
    if (content) {
      response += content;
    }

    // Usage information comes in the final chunk
    if (chunk.usage) {
      console.log(
        "\nReasoning tokens:",
        chunk.usage.completionTokensDetails?.reasoningTokens,
      );
    }
  }

  const content = response;
  if (typeof content !== "string" || !content.trim()) {
    throw new Error("OpenRouter から空の要約が返されました");
  }
  return content;
};

/**
 * イベント取得時のスレッドオブジェクトを、可能なら最新の状態に取り直す。
 * タグ変更の直前に呼び出すことで、利用者の操作を上書きしないようにする。
 * fresh が false の場合は取得に失敗しており、古いタグ情報に基づいた更新を行わない。
 */
type FreshThreadResult = { thread: ThreadChannel; fresh: boolean };

const fetchFreshThread = async (
  discordClient: Client,
  thread: ThreadChannel,
): Promise<FreshThreadResult> => {
  try {
    const fetched = await discordClient.channels.fetch(thread.id, {
      force: true,
    });
    if (fetched != null && "appliedTags" in fetched) {
      return { thread: fetched as ThreadChannel, fresh: true };
    }
  } catch {
    // 取得に失敗した場合はイベント時点でのオブジェクトをそのまま返す
    // 古いタグ情報で上書きしないよう、呼び出し側で fresh=false をチェックする
  }
  return { thread, fresh: false };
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
    const generatingTagId = findTagId(thread, TAG_GENERATING);
    const pendingTagId = findTagId(thread, TAG_PENDING);

    const existing = await prisma.minute.findUnique({
      where: { discordThreadId: thread.id },
    });
    const alreadySummarized = Boolean(
      existing && SUMMARIZED_STATUSES.has(existing.status),
    );

    // すでに要約済みの行がある場合は再生成せず、タグの整合性だけ整える
    if (alreadySummarized) {
      const changes: { add?: string[]; remove?: string[] } = {
        remove: [generatingTagId, pendingTagId].filter(
          (id): id is string => id !== undefined,
        ),
      };
      await applyTagChanges(thread, changes);
      return;
    }

    // 議事録生成中タグを付与（付いていればそのまま）
    if (generatingTagId && !thread.appliedTags.includes(generatingTagId)) {
      await applyTagChanges(thread, { add: [generatingTagId] });
    }

    let summary: string;
    try {
      const transcript = await fetchThreadTranscript(thread);
      summary = await summarizeMinutes(thread.name, transcript);
    } catch (error) {
      console.error(`[${thread.id}] 要約に失敗しました:`, error);
      // 失敗時も `議事録生成中` タグは外さず、次回実行で再開できるようにする
      return;
    }

    // GROWI ページパス（既存ページを再利用し、同名の新規作成を避ける）
    let pagePath = `${GROWI_MINUTE_PAGE_DIR}/${sanitizePageName(thread.name)}`;
    let pageId: string | null = null;
    let isNewPage = false;

    try {
      const existingPage = await getPageByPath(pagePath);
      if (!existingPage?.page?._id) {
        throw new Error(`GROWI ページ応答が無効です: ${pagePath}`);
      }
      pageId = existingPage.page._id;
    } catch (error: unknown) {
      const err = error as { status?: number; response?: { status?: number } };
      if (err?.status !== 404 && err?.response?.status !== 404) {
        console.error(`[${thread.id}] GROWI ページ確認に失敗しました:`, error);
        if (generatingTagId) {
          await applyTagChanges(thread, { remove: [generatingTagId] });
        }
        return;
      }
      pagePath = `${GROWI_MINUTE_PAGE_DIR}/${sanitizePageName(thread.name)}-${thread.id.slice(-6)}`;
      try {
        const existingPage = await getPageByPath(pagePath);
        if (!existingPage?.page?._id) {
          throw new Error(`GROWI ページ応答が無効です: ${pagePath}`);
        }
        pageId = existingPage.page._id; // 前回の失敗で残ったページを再利用（冪等な再開）
      } catch (err2: unknown) {
        const e = err2 as { status?: number; response?: { status?: number } };
        if (e?.status !== 404 && e?.response?.status !== 404) {
          throw e;
        }
      }
    }

    // 既存ページが議事録 DB に登録済みかつ同一スレッドに属しているか確認
    // （未登録の既存ページや別スレッド登録済みページを勝手に乗っ取らない）
    if (pageId !== null) {
      const existingMinute = await prisma.minute.findFirst({
        where: { growiPageId: pageId },
      });
      if (!existingMinute || existingMinute.discordThreadId !== thread.id) {
        pageId = null;
        // 未登録または別スレッドに紐付いているページなので、サフィックス付きパスで既存ページを確認する
        pagePath = `${GROWI_MINUTE_PAGE_DIR}/${sanitizePageName(thread.name)}-${thread.id.slice(-6)}`;
        try {
          const existingPage = await getPageByPath(pagePath);
          const suffixPageId = existingPage.page?._id;
          if (suffixPageId) {
            const suffixMinute = await prisma.minute.findFirst({
              where: { growiPageId: suffixPageId },
            });
            if (!suffixMinute || suffixMinute.discordThreadId === thread.id) {
              pageId = suffixPageId;
            } else {
              pageId = null;
            }
          }
        } catch (error: unknown) {
          const e = error as {
            status?: number;
            response?: { status?: number };
          };
          // 404 のみ pageId は null のまま新規作成フローへ。503 などの検索エラーや
          // 所有者検索の失敗は無視せず処理を中断する。
          if (e?.status !== 404 && e?.response?.status !== 404) {
            throw error;
          }
        }
      }
    }

    if (pageId === null) {
      let result: { id: string; path: string };
      try {
        result = await createMinutePage({
          path: pagePath,
          body: `# ${thread.name}\n\n出典: ${thread.url}\n\n${summary}`,
          grantUserGroupIds,
        });
        isNewPage = true;
      } catch (error) {
        if (axios.isAxiosError(error)) {
          console.error(
            `[${thread.id}] GROWI への保存に失敗しました:`,
            error.request.data.error,
          );
        } else
          console.error(`[${thread.id}] GROWI への保存に失敗しました:`, error);
        if (generatingTagId) {
          await applyTagChanges(thread, { remove: [generatingTagId] });
        }
        return;
      }
      pageId = result.id;
    }

    // ページ作成/取得直後に必ず wip 化（非公開）して、ユーザーの確認を促す
    try {
      await unpublishPage(pageId);
    } catch (error) {
      console.error(
        `[${thread.id}] GROWI ページの wip 化に失敗しました:`,
        error,
      );
      if (generatingTagId) {
        await applyTagChanges(thread, { remove: [generatingTagId] });
      }
      return;
    }

    // GROWI ページ取得/作成直後に DB 保存（Discord タグ更新より先）
    const minute = await prisma.minute.upsert({
      where: { discordThreadId: thread.id },
      update: {
        title: thread.name,
        content: summary,
        growiPageId: pageId,
        growiPageUrl: growiPageUrl(pageId),
        status: "review",
      },
      create: {
        title: thread.name,
        content: summary,
        discordThreadId: thread.id,
        discordThreadUrl: thread.url,
        growiPageId: pageId,
        growiPageUrl: growiPageUrl(pageId),
        status: "review",
      },
    });

    // Discord タグ更新：生成中タグと保留タグを外す（レビュー待ち・公開・非公開タグは廃止）
    const { thread: tagThread, fresh } = await fetchFreshThread(client, thread);
    if (!fresh) {
      console.log(
        `[${thread.id}] スレッドの最新状態を取得できなかったため、タグ更新をスキップします`,
      );
    } else {
      const nextIds = await applyTagChanges(tagThread, {
        add: [],
        remove: [generatingTagId, pendingTagId].filter(
          (id): id is string => id !== undefined,
        ),
      });
      const names = tagNameById(tagThread);
      const nextNames = nextIds
        .map((id) => names.get(id))
        .filter((name): name is string => name !== undefined);

      await prisma.minute.update({
        where: { id: minute.id },
        data: { tags: nextNames },
      });
    }

    // スレッドに embed で通知：wip 状態であることを伝え、必要に応じて wip を外すよう促す
    try {
      const embed = new EmbedBuilder()
        .setTitle("議事録が生成されました")
        .setDescription(
          `GROWI ページが作成されました。現在 **wip（非公開）** 状態です。\n内容を確認し、問題なければ GROWI 側で wip を外して公開してください。`,
        )
        .addFields(
          {
            name: "GROWI ページ",
            value: growiPageUrl(pageId),
            inline: false,
          },
          {
            name: "スレッド",
            value: thread.url,
            inline: false,
          },
        )
        .setColor(0x0099ff)
        .setTimestamp();
      await thread.send({ embeds: [embed] });
    } catch (error) {
      console.error(`[${thread.id}] embed 通知の送信に失敗しました:`, error);
    }

    console.log(
      `[${thread.id}] 議事録を${isNewPage ? "作成" : "既存ページに紐付け"}しました: ${pagePath}`,
    );
  } finally {
    summarizingThreads.delete(thread.id);
  }
};

client.on(Events.ThreadCreate, async (thread) => {
  try {
    // 対象フォーラムチャンネル内の新規スレッドに「保留・審議中」を付与
    if (thread.parentId !== FORUM_CHANNEL_ID) return;

    const tagId = findTagId(thread, TAG_PENDING);
    if (tagId && !thread.appliedTags.includes(tagId)) {
      await applyTagChanges(thread, { add: [tagId] });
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
    const names = tagNameById(newThread);
    const addedNames = addedIds
      .map((id) => names.get(id))
      .filter((name): name is string => name !== undefined);

    // 可決/否決 → 議事録生成（要約 → GROWI 保存 → wip化）
    if (
      addedNames.includes(TAG_APPROVED) ||
      addedNames.includes(TAG_REJECTED)
    ) {
      await handleSummarize(newThread);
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
