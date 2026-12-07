import type { FC } from "react";
import type { SvgProps } from "react-native-svg";

import BlossomIcon from "../../assets/svgs/reactions/blossom.svg";
import ClapIcon from "../../assets/svgs/reactions/clap.svg";
import CloverIcon from "../../assets/svgs/reactions/clover.svg";
import HeartIcon from "../../assets/svgs/reactions/heart.svg";
import ThumbsUpIcon from "../../assets/svgs/reactions/thumbs-up.svg";

// 메시지 반응 5종. 서버(목 API)와 주고받는 값도 이 이름을 그대로 쓴다.
export const REACTION_TYPES = [
  "blossom",
  "heart",
  "clover",
  "thumbsUp",
  "clap",
] as const;

export type ReactionType = (typeof REACTION_TYPES)[number];

type ReactionInfo = {
  /** 반응 아이콘 SVG (원본 24, 색이 들어 있음) */
  Icon: FC<SvgProps>;
  /** 화면 읽기 프로그램이 읽어 줄 이름 */
  label: string;
};

// 반응 칩과 반응 고르기 팝오버가 이 표 하나를 같이 쓴다.
export const REACTIONS: Record<ReactionType, ReactionInfo> = {
  blossom: { Icon: BlossomIcon, label: "배꽃" },
  heart: { Icon: HeartIcon, label: "하트" },
  clover: { Icon: CloverIcon, label: "클로버" },
  thumbsUp: { Icon: ThumbsUpIcon, label: "엄지척" },
  clap: { Icon: ClapIcon, label: "박수" },
};
