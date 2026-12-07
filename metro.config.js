const { getDefaultConfig } = require("expo/metro-config");
const { withNativeWind } = require("nativewind/metro");

const config = getDefaultConfig(__dirname);

// SVG: .svg 파일을 이미지가 아니라 React 컴포넌트로 import 하도록 설정
config.transformer = {
  ...config.transformer,
  babelTransformerPath: require.resolve("react-native-svg-transformer/expo"),
};
config.resolver = {
  ...config.resolver,
  assetExts: config.resolver.assetExts.filter((ext) => ext !== "svg"),
  sourceExts: [...config.resolver.sourceExts, "svg"],
};

// NativeWind: global.css를 읽어 Tailwind 클래스를 만든다 (SVG 설정 뒤에 감싸야 둘 다 적용됨)
// inlineRem: NativeWind는 앱에서 1rem을 14px로 계산해서 h-8이 28, px-5가 17.5가 된다.
// Figma와 Tailwind 표(1rem=16px, space/N=4N px)에 맞추려고 16으로 둔다.
module.exports = withNativeWind(config, {
  input: "./src/styles/global.css",
  inlineRem: 16,
});
