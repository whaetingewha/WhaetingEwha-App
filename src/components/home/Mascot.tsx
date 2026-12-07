import type { FC } from "react";
import type { SvgProps } from "react-native-svg";

import CheerMascot from "../../../assets/svgs/mascots/cheer.svg";
import MiniBlueDefault from "../../../assets/svgs/mascots/mini-blue-default.svg";
import MiniBlueSmile from "../../../assets/svgs/mascots/mini-blue-smile.svg";
import MiniCoralDefault from "../../../assets/svgs/mascots/mini-coral-default.svg";
import MiniCoralSmile from "../../../assets/svgs/mascots/mini-coral-smile.svg";
import MiniCreamDefault from "../../../assets/svgs/mascots/mini-cream-default.svg";
import MiniCreamSmile from "../../../assets/svgs/mascots/mini-cream-smile.svg";
import MiniMintDefault from "../../../assets/svgs/mascots/mini-mint-default.svg";
import MiniMintSmile from "../../../assets/svgs/mascots/mini-mint-smile.svg";
import MiniYellowGreenDefault from "../../../assets/svgs/mascots/mini-yellow-green-default.svg";
import MiniYellowGreenSmile from "../../../assets/svgs/mascots/mini-yellow-green-smile.svg";
import SitMascot from "../../../assets/svgs/mascots/sit.svg";

export const MINI_COLORS = [
  "cream",
  "mint",
  "blue",
  "coral",
  "yellowGreen",
] as const;
export type MiniColor = (typeof MINI_COLORS)[number];
export type MiniExpression = "default" | "smile";

const MINIS: Record<MiniColor, Record<MiniExpression, FC<SvgProps>>> = {
  cream: { default: MiniCreamDefault, smile: MiniCreamSmile },
  mint: { default: MiniMintDefault, smile: MiniMintSmile },
  blue: { default: MiniBlueDefault, smile: MiniBlueSmile },
  coral: { default: MiniCoralDefault, smile: MiniCoralSmile },
  yellowGreen: { default: MiniYellowGreenDefault, smile: MiniYellowGreenSmile },
};

// 그림마다 원본 가로:세로 비율 (SVG viewBox 크기)
const RATIO = { mini: 27 / 24, sit: 288 / 320, cheer: 290 / 322 } as const;

type MascotProps =
  | {
      /** 홈 클리커 주변을 돌아다니는 쪼꼬미 벗 */
      pose: "mini";
      color: MiniColor;
      expression?: MiniExpression;
      /** 가로 크기. 홈은 24. */
      size?: number;
    }
  | {
      /** 앉은 벗(빈 화면) · 응원하는 벗(완료 화면) */
      pose: "sit" | "cheer";
      size?: number;
    };

/**
 * 마스코트 벗 (Figma: 벗, 벗/쪼꼬미)
 * 포즈·색·표정에 맞는 SVG를 골라 가로 size에 맞춰 그린다. 움직임은 WanderingMascot이 맡는다.
 */
export default function Mascot(props: MascotProps) {
  if (props.pose === "mini") {
    const { color, expression = "default", size = 24 } = props;
    const Svg = MINIS[color][expression];
    return <Svg width={size} height={size * RATIO.mini} />;
  }

  const { pose, size = 160 } = props;
  const Svg = pose === "sit" ? SitMascot : CheerMascot;
  return <Svg width={size} height={size * RATIO[pose]} />;
}
