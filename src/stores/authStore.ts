import { create } from "zustand";

type AuthState = {
  isLoggedIn: boolean;
  /** 목업 로그인. 지금은 상태만 바꾼다. */
  login: () => void;
  logout: () => void;
};

/**
 * 로그인 상태 (전역)
 * 토큰 자체는 SecureStore에 저장된다(src/apis/token.ts). 이 스토어는 "지금 로그인했는가"만 들고 있다.
 * - 앱을 켤 때: useRestoreSession이 저장된 토큰이 있으면 login()을 부른다(자동 로그인).
 * - 로그인: 로그인 화면이 토큰을 받은 뒤 login()을 부른다.
 * - 로그아웃·토큰 무효(401): clearSession()이 logout()을 부른다(src/apis/session.ts).
 *
 * src/app/_layout.tsx가 이 값으로 로그인 화면과 탭 화면 중 하나만 열어 둔다.
 */
export const useAuthStore = create<AuthState>()((set) => ({
  isLoggedIn: false,
  login: () => set({ isLoggedIn: true }),
  logout: () => set({ isLoggedIn: false }),
}));
