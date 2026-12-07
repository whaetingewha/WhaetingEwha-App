import type { AxiosInstance, InternalAxiosRequestConfig } from "axios";
import MockAdapter from "axios-mock-adapter";

import { loadDb, resetDb, saveDb, getDb } from "./db";
import { authRoutes } from "./handlers/auth";
import { badgeRoutes } from "./handlers/badges";
import { clickerRoutes } from "./handlers/clicker";
import { messageRoutes } from "./handlers/messages";
import { settingRoutes } from "./handlers/settings";
import { HttpError, type MockResponse, type Route } from "./http";
import { startNearBloom } from "./rules";
import { scenario } from "./scenario";

/**
 * 목 어댑터: axios 요청을 네트워크 대신 여기서 받아 가짜 서버처럼 응답한다.
 *
 * 왜 이렇게 했나
 * - 화면과 쿼리 훅은 진짜 서버를 부르는 코드 그대로다. 목인지 아닌지 모른다.
 * - 나중에 백엔드(Spring/Django)가 생기면 .env의 EXPO_PUBLIC_USE_MOCK=false로 바꾸기만 하면 된다.
 * - 응답 지연·실패도 흉내 내서 로딩·에러 화면을 실제처럼 볼 수 있다.
 */

const routes: Route[] = [
  ...authRoutes,
  ...clickerRoutes,
  ...messageRoutes,
  ...badgeRoutes,
  ...settingRoutes,
];

/** "/messages/received/:id/reactions" → 정규식과 :이름 목록 */
function compile(path: string) {
  const names: string[] = [];
  const pattern = path.replace(/:(\w+)/g, (_, name: string) => {
    names.push(name);
    return "([^/]+)";
  });
  return { regex: new RegExp(`^${pattern}$`), names };
}

const compiled = routes.map((route) => ({ route, ...compile(route.path) }));

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** 요청 URL에서 경로만 뽑는다. (baseURL·쿼리스트링 제거) */
function pathOf(config: InternalAxiosRequestConfig): string {
  const url = config.url ?? "";
  const withoutBase =
    config.baseURL && url.startsWith(config.baseURL)
      ? url.slice(config.baseURL.length)
      : url.replace(/^https?:\/\/[^/]+/, "");
  const path = withoutBase.split("?")[0];
  return path.startsWith("/") ? path : `/${path}`;
}

function parseBody(data: unknown): Record<string, unknown> {
  if (!data) return {};
  if (typeof data === "string") {
    try {
      return JSON.parse(data);
    } catch {
      return {};
    }
  }
  return data as Record<string, unknown>;
}

function shouldFail() {
  if (scenario.failMode === "all") return true;
  if (scenario.failMode === "random") return Math.random() < scenario.failRate;
  return false;
}

// 첫 요청 때 한 번만 DB를 읽는다. 시연 스위치(초기화·거의 다 핌)도 이때 한 번만 적용한다.
let ready: Promise<unknown> | null = null;
const ensureDb = () =>
  (ready ??= (scenario.resetOnLaunch ? resetDb() : loadDb()).then(() => {
    if (scenario.nearBloom) startNearBloom(getDb());
  }));

async function handle(
  config: InternalAxiosRequestConfig,
): Promise<MockResponse> {
  const method = (config.method ?? "get").toLowerCase();
  const path = pathOf(config);
  const isSend = method === "post" && path === "/messages";
  await sleep(isSend ? scenario.sendMessageDelayMs : scenario.delayMs);
  await ensureDb();

  if (shouldFail()) {
    return [503, { code: "SERVER_ERROR", message: "(목) 일부러 낸 실패예요" }];
  }

  for (const { route, regex, names } of compiled) {
    if (route.method !== method) continue;
    const match = regex.exec(path);
    if (!match) continue;

    // 로그인이 필요한 요청은 토큰을 확인한다.
    if (!route.public) {
      const auth = String(config.headers?.Authorization ?? "");
      const token = getDb().token;
      if (!token || auth !== `Bearer ${token}`) {
        return [401, { code: "UNAUTHORIZED", message: "로그인이 필요해요" }];
      }
    }

    const params = Object.fromEntries(
      names.map((name, i) => [name, decodeURIComponent(match[i + 1])]),
    );
    try {
      const response = route.handler({ params, body: parseBody(config.data) });
      if (method !== "get") await saveDb();
      return response;
    } catch (error) {
      if (error instanceof HttpError) return [error.status, error.body];
      throw error;
    }
  }

  return [
    404,
    { code: "NOT_FOUND", message: `(목) ${method.toUpperCase()} ${path} 없음` },
  ];
}

/** axios 인스턴스에 목 어댑터를 붙인다. src/apis/client.ts에서 USE_MOCK일 때만 부른다. */
export function installMockAdapter(instance: AxiosInstance) {
  const mock = new MockAdapter(instance);
  mock.onAny().reply((config) => handle(config as InternalAxiosRequestConfig));
  return mock;
}
