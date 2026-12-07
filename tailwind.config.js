// 디자인 토큰은 src/styles/theme/에 두고 여기서 NativeWind 클래스로 연결한다.
// (Tailwind가 설정을 jiti로 읽어서 .ts 파일도 require할 수 있다.)
const { colors } = require("./src/styles/theme/colors.ts");
const { textStyles, fontFamily } = require("./src/styles/theme/typography.ts");
const { radius } = require("./src/styles/theme/layout.ts");

/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  theme: {
    // Figma 반경 값으로 덮어쓴다 (Tailwind 기본 rounded-lg=8 → 16 등).
    borderRadius: radius,
    extend: {
      // 시맨틱 색을 쓰임새별로 나눈다. Figma 변수의 code syntax와 같은 이름이다.
      // bg-default, bg-action-primary, bg-reaction-bg, bg-badge-locked …
      backgroundColor: {
        ...colors.bg,
        action: colors.action,
        status: colors.status,
        reaction: {
          bg: colors.reaction.bg,
          bgSelected: colors.reaction.bgSelected,
        },
        badge: colors.badge,
      },
      // text-primary, text-brand, text-icon-default, text-reaction …
      textColor: {
        ...colors.text,
        icon: colors.icon,
        reaction: colors.reaction.text,
      },
      // border-default, border-strong, border-focus, border-action-primary, border-reaction …
      borderColor: {
        ...colors.border,
        // 버튼과 같은 초록 테두리(응원 쓰기 버튼 등): border-action-primary
        action: colors.action,
        reaction: colors.reaction.border,
      },
      // 굵기만 따로 바꿀 때: font-pretendard, font-pretendard-semibold, font-pretendard-bold
      fontFamily: {
        pretendard: [fontFamily.regular],
        "pretendard-semibold": [fontFamily.semibold],
        "pretendard-bold": [fontFamily.bold],
      },
    },
  },
  plugins: [
    // 텍스트 스타일 10개: text-display, text-title1 … text-captionStrong
    // 글꼴·크기·행간·자간을 한 클래스로 묶는다 (Figma 텍스트 스타일 이름과 같음).
    ({ addUtilities }) => {
      const utilities = {};
      for (const [name, s] of Object.entries(textStyles)) {
        utilities[`.text-${name}`] = {
          fontFamily: s.fontFamily,
          fontSize: `${s.fontSize}px`,
          lineHeight: `${s.lineHeight}px`,
          letterSpacing: `${s.letterSpacing}px`,
        };
      }
      addUtilities(utilities);
    },
  ],
};
