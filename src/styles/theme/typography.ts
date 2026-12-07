// 화이팅이화 타이포 토큰 (Figma 'Typography' 변수 + 텍스트 스타일 10개와 같은 값)
// - 글꼴은 Pretendard. 굵기마다 다른 이름으로 불러온다(_layout.tsx의 useFonts 이름과 같아야 함).
//   Android는 커스텀 글꼴에 fontWeight만 바꾸면 굵기가 적용되지 않을 수 있어서다.
// - NativeWind에서는 text-display, text-body1Strong처럼 스타일 이름 그대로 쓴다.
//   (글꼴·크기·행간·자간이 한 번에 들어감. tailwind.config.js 참고)
// - Figma 자간은 %(글자 크기 대비)라서 RN에서 쓰는 px로 바꿔 둔다. 예: 32px × -1% = -0.32
// - tailwind.config.js가 이 파일을 불러오므로 다른 파일을 import하지 않는다.

export const fontFamily = {
  regular: "Pretendard-Regular",
  semibold: "Pretendard-SemiBold",
  bold: "Pretendard-Bold",
} as const;

export type FontWeightName = keyof typeof fontFamily;

/** letterSpacing(%) → px */
const tracking = (fontSize: number, percent: number) =>
  Math.round(fontSize * percent) / 100;

const style = (
  weight: FontWeightName,
  fontSize: number,
  lineHeight: number,
  letterSpacingPercent = 0,
) => ({
  fontFamily: fontFamily[weight],
  fontSize,
  lineHeight,
  letterSpacing: tracking(fontSize, letterSpacingPercent),
});

export const textStyles = {
  display: style("bold", 32, 40, -1), // 홈 큰 숫자(내가 누른 횟수)
  title1: style("bold", 24, 32, -1), // 화면 제목
  title2: style("bold", 20, 28, -1), // 섹션·바텀시트 제목
  title3: style("semibold", 18, 26, -0.5), // 다이얼로그 제목
  body1: style("regular", 16, 24), // 메시지 본문
  body1Strong: style("semibold", 16, 24), // 메시지 본문(강조)
  body2: style("regular", 14, 20), // 보조 설명·목록
  body2Strong: style("semibold", 14, 20), // 보조 설명·목록(강조)
  caption: style("regular", 12, 16), // 시간·글자 수·작은 라벨
  captionStrong: style("semibold", 12, 16), // 시간·글자 수·작은 라벨(강조)
} as const;

export type TextStyleName = keyof typeof textStyles;
