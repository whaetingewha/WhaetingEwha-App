import { useQuery } from "@tanstack/react-query";

import { queryKeys } from "@/constants/queryKeys";
import { useAuthStore } from "@/stores/authStore";

import { queryClient } from "./queryClient";
import { getAccessToken, setAccessToken } from "./token";

/**
 * 앱을 켤 때 SecureStore에 저장된 토큰을 읽어 자동 로그인한다.
 * 서버에 묻지 않고 기기 저장소만 읽는다(그래서 HTTP 메서드 이름이 없다).
 *
 * - 읽는 동안(isPending)은 _layout.tsx가 스플래시를 유지한다. 로그인 화면이 잠깐 보였다가 홈으로 바뀌는 깜빡임을 막는다.
 * - 토큰이 있으면 로그인 상태로 바꾼다 → 로그인 화면을 건너뛰고 홈으로 간다.
 * - 토큰이 무효(목 DB 초기화 등)면 첫 요청이 401이 되고, client.ts가 clearSession()으로 로그인 화면에 보낸다.
 * - 한 번 읽으면 다시 읽지 않는다(staleTime Infinity). 이후 로그인 여부는 authStore가 들고 있다.
 */
export function useRestoreSession() {
  return useQuery({
    queryKey: queryKeys.storedToken,
    queryFn: async () => {
      const token = await getAccessToken();
      if (token) useAuthStore.getState().login();
      return token;
    },
    staleTime: Infinity,
    gcTime: Infinity,
    retry: false,
  });
}

/**
 * 로그아웃 처리를 한곳에 모은다. 설정의 로그아웃과 401(토큰 무효) 둘 다 이걸 부른다.
 * 토큰 삭제 → 캐시 비우기 → 로그인 상태 끄기. _layout.tsx가 로그인 화면으로 바꿔 준다.
 */
export async function clearSession() {
  await setAccessToken(null);
  queryClient.clear();
  // clear()가 자동 로그인 쿼리까지 지우면 _layout.tsx가 저장소를 다시 읽느라 스플래시(빈 화면)로 돌아간다.
  // 이미 "토큰 없음"인 걸 아니까 그 값을 바로 넣어 둔다.
  queryClient.setQueryData(queryKeys.storedToken, null);
  useAuthStore.getState().logout();
}
