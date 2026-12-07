/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  theme: {
    // 디자인 토큰(src/styles/theme/)은 2-2 단계에서 여기에 연결한다.
    extend: {},
  },
  plugins: [],
};
