import { axiosInstanceManager } from "@growi/sdk-typescript";
import growiRest from "@growi/sdk-typescript/v3";

export const InitializeGrowiApiClient = (authData: {
  appName: string;
  baseURL: string;
  token: string;
  authorizationHeader?: string;
}) => {
  axiosInstanceManager.addAxiosInstance(authData);
};

const GROWI_APP_NAME = "boardmembers";

const growiRequestOptions = { appName: GROWI_APP_NAME };

// GROWI の付与レベル。5 は「グループ限定」（付与グループのみ閲覧可能）。
// 2 は「リンクを知っている人のみ」（GRANT_RESTRICTED）であり、グループ制限にはならない。
const MINUTE_PAGE_GRANT = 5;

export type GrantUserGroup = {
  type: "UserGroup" | "ExternalUserGroup";
  item: string;
};

export interface CreateMinutePageInput {
  path: string;
  body: string;
  grantUserGroupIds: GrantUserGroup[];
}

export interface MinutePageResult {
  id: string;
  path: string;
}

/**
 * GROWI に議事録ページを作成する。
 * グループ制限（grantUserGroupIds）を付与して限定公開とする。
 */
export const createMinutePage = async (
  input: CreateMinutePageInput,
): Promise<MinutePageResult> => {
  const response = await growiRest.postPage(
    {
      body: input.body,
      path: input.path,
      grant: MINUTE_PAGE_GRANT,
      grantUserGroupIds: input.grantUserGroupIds,
      pageTags: ["議事録"],
    },
    growiRequestOptions,
  );

  const page = response.page;
  if (!page?._id || !page?.path) {
    throw new Error("GROWI への議事録ページ作成に失敗しました");
  }

  return { id: page._id, path: page.path };
};

/**
 * GROWI ページを公開する（ダッシュボード上での公開操作。権限・グループ設定は変更しない）。
 */
export const publishPage = (pageId: string) =>
  growiRest.putPublishByPageIdForPage(pageId, growiRequestOptions);

/**
 * GROWI ページを非公開にする（ダッシュボード上での非公開操作。権限・グループ設定は変更しない）。
 */
export const unpublishPage = (pageId: string) =>
  growiRest.putUnpublishByPageIdForPage(pageId, growiRequestOptions);

/**
 * パス指定で GROWI ページを取得する。
 */
export const getPageByPath = (path: string) =>
  growiRest.getPage({ path }, growiRequestOptions);

/**
 * ページ ID 指定で GROWI ページを取得する。
 * ページの公開状態（isPublish）などを取得するために使用する。
 */
export const getPageById = (pageId: string) =>
  growiRest.getPage({ pageId }, growiRequestOptions);

/**
 * 指定パス配下の子ページ一覧を取得する。
 */
export const getPageChildren = (path: string) =>
  growiRest.getChildrenForPageListing({ path }, growiRequestOptions);
