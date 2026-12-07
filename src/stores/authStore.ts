import { create } from "zustand";

type AuthState = {
  isLoggedIn: boolean;
  /** 목업 로그인. 지금은 상태만 바꾼다. */
  login: () => void;
  logout: () => void;
};

/**
 * 로그인 상태 (전역)
 * 지금은 메모리에만 두어서 앱을 켤 때마다 로그인 안 된 상태로 시작한다.
 * (저장된 로그인 정보가 없는 첫 실행과 같다)
 * 자동 로그인은 4-1에서 토큰을 SecureStore에 저장하고, 앱을 켤 때 읽어 오는 것으로 붙인다.
 *
 * src/app/_layout.tsx가 이 값으로 로그인 화면과 탭 화면 중 하나만 열어 둔다.
 */
export const useAuthStore = create<AuthState>()((set) => ({
  isLoggedIn: false,
  login: () => set({ isLoggedIn: true }),
  logout: () => set({ isLoggedIn: false }),
}));
