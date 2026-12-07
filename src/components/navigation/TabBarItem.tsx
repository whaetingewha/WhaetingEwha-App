import type { ComponentType } from "react";
import { Pressable } from "react-native";
import {
  Cog6ToothIcon as Cog6ToothOutline,
  InboxIcon as InboxOutline,
  PaperAirplaneIcon as PaperAirplaneOutline,
} from "react-native-heroicons/outline";
import {
  Cog6ToothIcon as Cog6ToothSolid,
  InboxIcon as InboxSolid,
  PaperAirplaneIcon as PaperAirplaneSolid,
} from "react-native-heroicons/solid";

import PearBlossomTabOutline from "@/assets/svgs/icons/pear-blossom-tab-outline.svg";
import PearBlossomTabSolid from "@/assets/svgs/icons/pear-blossom-tab-solid.svg";
import { colors, iconSize } from "@/styles/theme";

// 쓰기(write)는 탭이 아니라 가운데 버튼(TabBarWriteButton)이라 여기 없다.
export type TabBarTab = "home" | "received" | "sent" | "setting";

// 배꽃 SVG와 Heroicons를 같은 방식(width·height·color)으로 그리기 위한 공통 타입
type IconComponent = ComponentType<{
  width?: number;
  height?: number;
  color?: string;
}>;

const TABS: Record<
  TabBarTab,
  { label: string; outline: IconComponent; solid: IconComponent }
> = {
  // 홈만 Heroicons가 아니라 직접 그린 배꽃 아이콘을 쓴다 (stroke·fill이 currentColor라 color로 색이 바뀜)
  home: {
    label: "홈",
    outline: PearBlossomTabOutline,
    solid: PearBlossomTabSolid,
  },
  received: { label: "받은 응원", outline: InboxOutline, solid: InboxSolid },
  sent: {
    label: "보낸 응원",
    outline: PaperAirplaneOutline,
    solid: PaperAirplaneSolid,
  },
  setting: { label: "설정", outline: Cog6ToothOutline, solid: Cog6ToothSolid },
};

type TabBarItemProps = {
  tab: TabBarTab;
  selected?: boolean;
  onPress?: () => void;
};

/**
 * 탭 바의 탭 하나 (Figma tabBar/item).
 * 아이콘만 있고 글자는 없다. 선택되면 solid 아이콘 + 초록, 아니면 outline + 회색.
 */
export default function TabBarItem({
  tab,
  selected = false,
  onPress,
}: TabBarItemProps) {
  const { label, outline, solid } = TABS[tab];
  const Icon = selected ? solid : outline;
  // SVG 아이콘은 className으로 색을 받지 못해서 토큰 값을 color로 넘긴다.
  const color = selected ? colors.icon.brand : colors.icon.subtle;

  return (
    <Pressable
      onPress={onPress}
      // 글자가 없으니 화면 낭독기가 읽을 이름을 따로 준다.
      accessibilityRole="tab"
      accessibilityLabel={label}
      accessibilityState={{ selected }}
      className="h-14 flex-1 items-center justify-center"
    >
      <Icon width={iconSize.lg} height={iconSize.lg} color={color} />
    </Pressable>
  );
}
