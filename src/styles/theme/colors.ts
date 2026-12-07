// 화이팅이화 컬러 토큰 (Figma GUI 파일 "Design System" 페이지 변수와 같은 값)
// - palette = Figma "Primitives" 컬렉션, colors = "Semantic" 컬렉션
// - 화면 코드에서는 colors(시맨틱)만 쓰고, palette는 colors 정의에만 쓴다.
// - 초록 규칙: 어두운 초록(글자·버튼·아이콘)은 green, 밝은 초록(배경·칩)은 mint
// - ★ 표시 = 이화 공식 원본 hex
// - NativeWind 클래스 이름은 tailwind.config.js에서 bg-/text-/border-로 나눠 만든다.
//   (예: colors.bg.default → bg-default, colors.text.primary → text-primary)
// - tailwind.config.js가 이 파일을 불러오므로 다른 파일을 import하지 않는다.

export const palette = {
  white: "#FFFFFF",
  black: "#000000",
  green: {
    50: "#F1F9F6",
    100: "#E2F0EA",
    200: "#C9E0D7",
    300: "#ABCCC0",
    400: "#87B3A3",
    500: "#629986",
    600: "#3B7F6A",
    700: "#00664F", // ★ 공식
    800: "#004E3C",
    900: "#003729",
  },
  mint: {
    50: "#ECFBF6",
    100: "#DAF4EC",
    200: "#BEE8DB",
    300: "#9BD8C6",
    400: "#6EC4AC",
    500: "#36AE92", // ★ 공식
    600: "#189077",
    700: "#00735D",
    800: "#005444",
    900: "#00372B",
  },
  blue: {
    50: "#EDF9FD",
    100: "#DCF1F8",
    200: "#C1E3EF",
    300: "#9ED1E1",
    400: "#75BACF",
    500: "#45A2BC", // ★ 공식
    600: "#2D869E",
    700: "#126B80",
    800: "#004F60",
    900: "#003440",
  },
  yellowGreen: {
    50: "#F6FADF",
    100: "#E9F1BB",
    200: "#D5E083",
    300: "#BCC924", // ★ 공식
    400: "#A4B000",
    500: "#8B9500",
    600: "#737B00",
    700: "#5B6200",
    800: "#444900",
    900: "#2D3100",
  },
  coral: {
    50: "#FFF4F2",
    100: "#FFE4E0",
    200: "#FFC7C0",
    300: "#FFA095",
    400: "#F27367", // ★ 공식
    500: "#D35D53",
    600: "#B44840",
    700: "#97342D",
    800: "#791D1A",
    900: "#5B0406",
  },
  grey: {
    50: "#F7F7F7",
    100: "#EAEAEA",
    200: "#D4D4D4",
    300: "#B9B9B9", // ★ 공식
    400: "#A1A1A1",
    500: "#898989",
    600: "#717171",
    700: "#5B5B5B",
    800: "#444444",
    900: "#2E2E2E",
  },
  cream: {
    50: "#FFFDF1", // ★ 공식
    100: "#FAF3DD",
    200: "#F4E9C8",
    300: "#E8DBAE",
    400: "#D4C490",
    500: "#B7A775",
    600: "#97895B",
    700: "#776B46",
    800: "#584F33",
    900: "#3B3520",
  },
} as const;

export const colors = {
  bg: {
    default: palette.white, // 앱 배경(흰색)
    surface: palette.white, // 시트·다이얼로그·입력창
    subtle: palette.grey[50], // 눌림·구분 영역
    brand: palette.green[700], // 브랜드 영역
    brandSubtle: palette.mint[50], // 연한 브랜드 영역
    inverse: palette.grey[800], // 토스트 배경
    highlight: palette.coral[400], // 홈 탭 숫자 효과(coral 도장)
    muted: palette.grey[100], // 눌림·연한 회색 칩(반응 + 칩)
    overlay: "rgba(0, 0, 0, 0.4)", // 바텀시트·다이얼로그 뒤 어두운 막(검정 40%)
  },
  text: {
    primary: palette.grey[900], // 본문·제목
    secondary: palette.grey[600], // 보조 설명
    tertiary: palette.grey[500], // 플레이스홀더·시간(작은 글씨 X)
    disabled: palette.grey[400], // 비활성
    brand: palette.green[700], // 강조 텍스트·링크
    onBrand: palette.white, // 초록 위 글자
    inverse: palette.white, // 어두운 배경(토스트) 위 글자·아이콘
    error: palette.coral[600], // 거절 사유
    success: palette.green[700], // 성공 문구
  },
  icon: {
    default: palette.grey[700], // 기본 아이콘
    subtle: palette.grey[500], // 비활성 탭 아이콘
    brand: palette.green[700], // 활성 탭 아이콘
  },
  border: {
    default: palette.grey[200], // 구분선
    strong: palette.grey[400], // 입력창 테두리
    focus: palette.green[700], // 입력창 포커스
    error: palette.coral[500], // 입력창 거절
  },
  action: {
    primary: palette.green[700], // 기본 버튼
    primaryPressed: palette.green[900], // 기본 버튼 눌림
    disabled: palette.grey[200], // 비활성 버튼 배경
    secondary: palette.mint[50], // 보조 버튼 배경
    secondaryPressed: palette.mint[100], // 보조 버튼 눌림
  },
  status: {
    errorBg: palette.coral[50], // 에러 배경
    successBg: palette.mint[50], // 성공 배경
  },
  reaction: {
    bg: palette.mint[50], // 반응 칩 배경
    bgSelected: palette.mint[100], // 내가 누른 반응 칩
    border: palette.mint[500], // 내가 누른 반응 칩 테두리
    text: palette.green[700], // 반응 칩 숫자
  },
  badge: {
    locked: palette.grey[300], // 못 받은 뱃지
  },
} as const;

export type Palette = typeof palette;
export type SemanticColors = typeof colors;
