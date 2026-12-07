/**
 * TanStack Query 키를 한 곳에서 관리한다.
 * 같은 데이터를 여러 화면이 쓰거나 새로고침(invalidate)할 때 키 오타가 나지 않게 하려고.
 */
export const queryKeys = {
  /** 기기에 저장된 로그인 토큰 (자동 로그인) */
  storedToken: ["auth", "storedToken"] as const,
  account: ["account"] as const,
  clickerToday: ["clicker", "today"] as const,
  receivedMessages: ["messages", "received"] as const,
  sentMessages: ["messages", "sent"] as const,
  badges: ["badges"] as const,
  settings: ["settings"] as const,
  notificationPermission: ["notificationPermission"] as const,
};
