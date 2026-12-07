// 화이팅이화 타이포 토큰 (Figma 'Typography' 변수 + 텍스트 스타일 10개와 같은 값)
// - 글꼴은 Pretendard. 굵기 3개(400·600·700)를 "Pretendard" 한 가족으로 불러오고
//   (_layout.tsx의 useFonts), 굵기는 fontWeight로 고른다.
//   예전처럼 굵기마다 이름을 따로 두면(Pretendard-Bold 등) Android가 굵은 글꼴을 400 굵기로
//   요청해서, 글자 폭을 잴 때와 그릴 때가 달라져 굵은 글자가 잘리거나 줄바꿈되어 사라졌다.
// - NativeWind에서는 text-display, text-body1Strong처럼 스타일 이름 그대로 쓴다.
//   (글꼴·크기·행간·자간이 한 번에 들어감. tailwind.config.js 참고)
// - Figma 자간은 %(글자 크기 대비)라서 RN에서 쓰는 px로 바꿔 둔다. 예: 32px × -1% = -0.32
// - tailwind.config.js가 이 파일을 불러오므로 다른 파일을 import하지 않는다.

/** 글자(Text)에 쓰는 글꼴 가족 이름. useFonts의 fontFamily와 같아야 한다. */
export const fontFamilyName = "Pretendard";

/** 굵기 이름 → fontWeight (Pretendard 파일의 굵기와 같다) */
export const fontWeight = {
  regular: "400",
  semibold: "600",
  bold: "700",
} as const;

export type FontWeightName = keyof typeof fontWeight;

/**
 * SVG 글자(react-native-svg)용 글꼴 이름. SVG는 fontWeight로 가족 안 굵기를 고르지 못해서
 * 굵은 파일을 따로 이름 붙여 불러 둔다(_layout.tsx). Text에는 쓰지 않는다.
 */
export const svgFontFamily = {
  bold: "Pretendard-Bold",
} as const;

/** letterSpacing(%) → px */
const tracking = (fontSize: number, percent: number) =>
  Math.round(fontSize * percent) / 100;

const style = (
  weight: FontWeightName,
  fontSize: number,
  lineHeight: number,
  letterSpacingPercent = 0,
) => ({
  fontFamily: fontFamilyName,
  fontWeight: fontWeight[weight],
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
