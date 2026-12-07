import type { FC } from "react";
import type { SvgProps } from "react-native-svg";

import CheerEarned from "../../assets/svgs/badges/cheer-earned.svg";
import CheerLocked from "../../assets/svgs/badges/cheer-locked.svg";
import CollectorEarned from "../../assets/svgs/badges/collector-earned.svg";
import CollectorLocked from "../../assets/svgs/badges/collector-locked.svg";
import GuardianEarned from "../../assets/svgs/badges/guardian-earned.svg";
import GuardianLocked from "../../assets/svgs/badges/guardian-locked.svg";
import LoveEarned from "../../assets/svgs/badges/love-earned.svg";
import LoveLocked from "../../assets/svgs/badges/love-locked.svg";
import SupportEarned from "../../assets/svgs/badges/support-earned.svg";
import SupportLocked from "../../assets/svgs/badges/support-locked.svg";

/**
 * 주간 뱃지 5종. 모두 이번 주(월~일) 진행도로 따지고, 기준을 채우면 매주 다시 받을 수 있다.
 * 화면·바텀시트에 보이는 순서도 이 배열 순서(수호·응원·사랑·지지·수집)를 따른다.
 */
export const BADGE_TYPES = [
  "guardian",
  "cheer",
  "love",
  "support",
  "collector",
] as const;

export type BadgeType = (typeof BADGE_TYPES)[number];

type BadgeInfo = {
  /** 뱃지 이름 (예: 이화 응원단) */
  name: string;
  /** 짧은 이름. 접근성 라벨에 쓴다. */
  shortName: string;
  /** 바텀시트에 보이는 달성 기준 (두 줄) */
  criteria: string;
  /** 뱃지 달성 다이얼로그 설명 (예: 이번 주에 배꽃을 31번 눌렀어요) */
  achievement: string;
  /** 이번 주 목표치. 진행도 = 이번 주 값 ÷ goal */
  goal: number;
  /** 받은 모습 / 못 받은 모습(회색) 그림 */
  Earned: FC<SvgProps>;
  Locked: FC<SvgProps>;
};

export const BADGES: Record<BadgeType, BadgeInfo> = {
  guardian: {
    name: "이화 수호단",
    shortName: "수호단",
    criteria: "배꽃과 응원으로\n1886번 채우기",
    achievement: "이번 주에 배꽃과 응원으로 1886번 채웠어요",
    goal: 1886,
    Earned: GuardianEarned,
    Locked: GuardianLocked,
  },
  cheer: {
    name: "이화 응원단",
    shortName: "응원단",
    criteria: "응원 메시지를\n5번 보내기",
    achievement: "이번 주에 응원 메시지를 5번 보냈어요",
    goal: 5,
    Earned: CheerEarned,
    Locked: CheerLocked,
  },
  love: {
    name: "이화 사랑단",
    shortName: "사랑단",
    criteria: "응원 메시지를\n5번 받기",
    achievement: "이번 주에 응원 메시지를 5번 받았어요",
    goal: 5,
    Earned: LoveEarned,
    Locked: LoveLocked,
  },
  support: {
    name: "이화 지지단",
    shortName: "지지단",
    criteria: "배꽃을\n31번 누르기",
    achievement: "이번 주에 배꽃을 31번 눌렀어요",
    goal: 31,
    Earned: SupportEarned,
    Locked: SupportLocked,
  },
  collector: {
    name: "이화 수집단",
    shortName: "수집단",
    criteria: "한 주간 다른 뱃지\n모두 달성하기",
    achievement: "이번 주에 다른 뱃지를 모두 받았어요",
    goal: 4,
    Earned: CollectorEarned,
    Locked: CollectorLocked,
  },
};
