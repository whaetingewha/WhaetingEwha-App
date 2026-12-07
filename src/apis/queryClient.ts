import {
  MutationCache,
  QueryCache,
  QueryClient,
  focusManager,
} from "@tanstack/react-query";
import { isAxiosError } from "axios";
import { AppState, Platform } from "react-native";

import { useToastStore } from "@/stores/overlayStores";

/** 공통 에러 토스트 ("연결이 불안정해요. 잠시 후 다시 시도해 주세요") */
const showErrorToast = () => useToastStore.getState().open({});

/**
 * 토스트를 띄우지 않는 에러
 * - 422: 메시지 거절처럼 화면이 직접 보여 준다.
 * - 401: 토큰이 무효해서 client.ts가 로그인 화면으로 보낸다.
 */
function isHandledByScreen(error: unknown) {
  if (!isAxiosError(error)) return false;
  const status = error.response?.status;
  return status === 422 || status === 401;
}

/**
 * 앱 전체가 같이 쓰는 QueryClient.
 * 모든 조회·요청 실패는 여기서 공통 토스트 하나로 알린다. 화면마다 에러 처리를 따로 쓰지 않기 위해서다.
 * 실패해도 이전 데이터는 캐시에 남아 있어서 목록은 그대로 보인다.
 */
export const queryClient = new QueryClient({
  queryCache: new QueryCache({
    onError: (error) => {
      if (!isHandledByScreen(error)) showErrorToast();
    },
  }),
  mutationCache: new MutationCache({
    onError: (error) => {
      if (!isHandledByScreen(error)) showErrorToast();
    },
  }),
  defaultOptions: {
    queries: { retry: 1, staleTime: 10_000 },
    mutations: { retry: 0 },
  },
});

// 앱이 다시 앞으로 오면 오래된 데이터를 새로 받는다. (웹의 "창 포커스"를 앱 상태로 바꿔 줌)
focusManager.setEventListener((handleFocus) => {
  const sub = AppState.addEventListener("change", (state) => {
    if (Platform.OS !== "web") handleFocus(state === "active");
  });
  return () => sub.remove();
});
