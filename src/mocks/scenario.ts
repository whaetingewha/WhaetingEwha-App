/**
 * 시연용 스위치. 영상을 찍을 때 값을 바꾸고 앱을 새로고침한다.
 * 목 모드(EXPO_PUBLIC_USE_MOCK)에서만 쓰인다.
 */
export const scenario = {
  /**
   * 요청 실패 흉내
   * - "none": 실패 없음
   * - "all": 모든 요청이 실패 (에러 토스트 시연)
   * - "random": failRate 확률로 실패
   */
  failMode: "none" as "none" | "all" | "random",
  failRate: 0.2,

  /** 응답 지연(ms). 실제 네트워크처럼 보이게 한다. */
  delayMs: 300,
  /** 메시지 보내기만 더 길게. "보내는 중" 화면이 보이게. */
  sendMessageDelayMs: 800,

  /** 지금 누르는 벗 0명 (문구·쪼꼬미 숨김 시연) */
  noActiveClickers: false,
  /** 받은 응원을 빈 목록으로 (빈 화면 시연) */
  emptyReceived: false,
  /** 보낸 응원을 빈 목록으로 (빈 화면 시연) */
  emptySent: false,

  /**
   * 앱을 켤 때 오늘 지수를 nearBloomScore로 맞춤 (다 핀 화면 시연).
   * 9430에서 꽃이 다 피니 30번 더 누르면 된다. 다른 벗 클릭(초당 0.1)도 계속 쌓인다.
   */
  nearBloom: false,
  nearBloomScore: 9400,

  /** 앱을 켤 때 목 DB를 처음 상태로 되돌림 (저장된 클릭·메시지·반응을 모두 지움) */
  resetOnLaunch: false,
};
