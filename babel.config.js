module.exports = function (api) {
  api.cache(true);
  return {
    presets: [
      // NativeWind: className을 RN 스타일로 바꾸도록 JSX 변환 대상을 nativewind로 지정
      ["babel-preset-expo", { jsxImportSource: "nativewind" }],
      "nativewind/babel",
    ],
  };
};
