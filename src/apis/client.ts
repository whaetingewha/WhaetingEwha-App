import axios, { isAxiosError } from "axios";

import { installMockAdapter } from "@/mocks/adapter";

import { clearSession } from "./session";
import { getAccessToken } from "./token";

/** true면 진짜 서버 대신 src/mocks의 목 어댑터가 응답한다. (.env의 EXPO_PUBLIC_USE_MOCK) */
export const USE_MOCK = process.env.EXPO_PUBLIC_USE_MOCK !== "false";

/**
 * 앱 전체가 같이 쓰는 axios 인스턴스.
 * 화면은 이걸 직접 부르지 않고 src/apis의 쿼리 훅을 통해서만 쓴다.
 */
export const client = axios.create({
  baseURL: process.env.EXPO_PUBLIC_API_URL || "https://api.example.invalid",
  timeout: 10_000,
  headers: { "Content-Type": "application/json" },
});

// 로그인 토큰이 있으면 모든 요청에 붙인다.
client.interceptors.request.use(async (config) => {
  const token = await getAccessToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// 토큰이 무효하면(401) 로그아웃하고 로그인 화면으로 보낸다.
// 예: 목 DB를 초기화(scenario.resetOnLaunch)해서 저장해 둔 토큰을 서버가 모르는 경우.
// 이 에러는 공통 토스트를 띄우지 않는다(src/apis/queryClient.ts).
client.interceptors.response.use(undefined, async (error) => {
  if (isAxiosError(error) && error.response?.status === 401) {
    await clearSession();
  }
  return Promise.reject(error);
});

// 목 모드에서는 요청이 네트워크로 나가지 않고 목 어댑터가 가로챈다.
// 실서버로 바꿀 때는 .env만 바꾸면 되고 화면·훅 코드는 그대로다.
if (USE_MOCK) {
  installMockAdapter(client);
}
