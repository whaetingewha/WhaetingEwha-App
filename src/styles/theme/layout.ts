// 화이팅이화 레이아웃 토큰 (Figma 'Layout' 변수와 같은 값, 단위 px)
// - 간격은 space/N = 4N px로 NativeWind 기본 간격과 같다. 클래스는 p-5, gap-3처럼 기본 그대로 쓴다.
// - radius는 tailwind.config.js에서 rounded-* 클래스로 연결한다(Figma 값으로 덮어씀).
// - tailwind.config.js가 이 파일을 불러오므로 다른 파일을 import하지 않는다.

export const space = {
  0: 0,
  1: 4,
  2: 8,
  3: 12,
  4: 16,
  5: 20,
  6: 24,
  8: 32,
  10: 40,
  12: 48,
  16: 64,
} as const;

export const layout = {
  screenX: space[5], // 화면 좌우 여백 20 (px-5)
  sectionGap: space[8], // 섹션 사이 32 (gap-8)
  itemGap: space[3], // 목록 항목 사이 12 (gap-3)
  inlineGap: space[2], // 아이콘-글자, 칩 사이 8 (gap-2)
} as const;

export const radius = {
  none: 0,
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  "2xl": 24,
  full: 9999,
  // 쓰임새별 이름 (rounded-chip, rounded-button …)
  chip: 9999, // 반응 칩
  button: 16, // 버튼
  input: 12, // 입력창
  card: 16, // 메시지 카드
  dialog: 20, // 다이얼로그
  sheet: 24, // 바텀시트 위쪽 (rounded-t-sheet)
} as const;

export const borderWidth = {
  default: 1, // 구분선·입력창 (border)
  strong: 2, // 입력창 포커스·내가 누른 반응 칩 (border-2)
} as const;

// Heroicons 크기
export const iconSize = {
  sm: 16, // micro (size-4)
  md: 20, // mini (size-5)
  lg: 24, // 기본 outline/solid (size-6)
  xl: 32, // 빈 화면 등 큰 아이콘 (size-8)
} as const;

export const size = {
  touchMin: 44, // 누를 수 있는 것의 최소 크기
  buttonHeight: 48, // 기본 버튼
  buttonHeightSm: 36, // 작은 버튼
  inputHeight: 48, // 한 줄 입력창
  chipHeight: 32, // 반응 칩
  headerHeight: 56, // 상단 헤더
  tabBarHeight: 56, // 하단 탭바(홈 인디케이터 영역은 별도)
  clicker: 200, // 홈 배꽃 클리커
} as const;
