// .svg 파일을 컴포넌트로 import 할 때의 타입 (react-native-svg-transformer)
declare module "*.svg" {
  import type { FC } from "react";
  import type { SvgProps } from "react-native-svg";

  const content: FC<SvgProps>;
  export default content;
}

// global.css 같은 CSS 파일 import (NativeWind가 처리)
declare module "*.css";
