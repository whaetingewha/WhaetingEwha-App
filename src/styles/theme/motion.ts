// 화이팅이화 모션·그림자 토큰 (Figma 'Motion' 변수, shadow/sheet 효과 스타일, 클리커 그림자와 같은 값)
// - 애니메이션은 react-native-reanimated로 만든다. 사용 예:
//     withTiming(1, { duration: duration.normal, easing: Easing.bezier(...easing.standard) })
//     withSpring(1, spring)
// - 그림자는 RN boxShadow 스타일(새 아키텍처 지원)로 쓴다. 예: style={{ boxShadow: shadows.sheet }}
//   나머지 요소는 그림자 없이 납작하게 둔다.

export const duration = {
  fast: 150, // 탭 피드백(눌림, 숫자 튀어오름)
  normal: 250, // 바텀시트·다이얼로그·토스트 등장
  slow: 400, // 꽃잎이 차오르는 애니메이션
  spin: 1200, // 로딩 배꽃이 한 바퀴 도는 시간
} as const;

export const easing = {
  // 기본: 빠르게 시작해서 부드럽게 멈춤. Easing.bezier(...easing.standard)
  standard: [0.2, 0, 0, 1] as const,
};

// 통통 튀는 느낌(숫자 피드백, 꽃잎). withSpring(value, spring)
export const spring = {
  damping: 15,
  stiffness: 180,
} as const;

export const shadows = {
  // 바텀시트·토스트: 위쪽으로 드리우는 그림자 (검정 8%, y -4, blur 16)
  sheet: "0px -4px 16px 0px rgba(0, 0, 0, 0.08)",
  // 홈 배꽃 클리커: 따뜻한 갈색 그림자 (#8C6B5C 18%, y 6, blur 18)
  clicker: "0px 6px 18px 0px rgba(140, 107, 92, 0.18)",
} as const;
