import { getDb, newId } from "../db";
import type { Route } from "../http";

/**
 * 로그인 (목업). Google 로그인 없이 바로 목 계정으로 들어간다.
 * 나중에 실서버에서는 Google idToken을 받아 이화 계정인지 확인한 뒤 토큰을 준다.
 */
export const authRoutes: Route[] = [
  {
    method: "post",
    path: "/auth/login",
    public: true,
    handler: () => {
      const db = getDb();
      db.token = `mock-token-${newId("t")}`;
      return [200, { accessToken: db.token, account: db.account }];
    },
  },
  {
    method: "post",
    path: "/auth/logout",
    handler: () => {
      // 로그아웃해도 서버 데이터(메시지·뱃지 등)는 지우지 않는다.
      getDb().token = null;
      return [204];
    },
  },
  {
    method: "get",
    path: "/account",
    handler: () => [200, getDb().account],
  },
];
