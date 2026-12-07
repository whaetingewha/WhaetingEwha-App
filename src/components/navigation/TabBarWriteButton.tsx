import { Pressable } from "react-native";
import { PencilSquareIcon as PencilSquareOutline } from "react-native-heroicons/outline";
import { PencilSquareIcon as PencilSquareSolid } from "react-native-heroicons/solid";

import { colors } from "@/styles/theme";

const ICON_SIZE = 28;

type TabBarWriteButtonProps = {
  /** 쓰기 화면에 있을 때 true → 초록으로 채움 */
  selected?: boolean;
  onPress?: () => void;
};

/**
 * 탭 바 가운데 응원 쓰기 버튼 (Figma tabBar/write).
 * 60 원형. 기본은 초록 선 + 선 아이콘, 선택되면 초록 채움 + 흰 아이콘.
 * 탭 바 위로 튀어나오는 위치는 TabBar가 정한다.
 */
export default function TabBarWriteButton({
  selected = false,
  onPress,
}: TabBarWriteButtonProps) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="tab"
      accessibilityLabel="응원 쓰기"
      accessibilityState={{ selected }}
      className={
        selected
          ? "size-[60px] items-center justify-center rounded-full bg-action-primary active:bg-action-primaryPressed"
          : "size-[60px] items-center justify-center rounded-full border-2 border-action-primary bg-surface active:bg-muted"
      }
    >
      {selected ? (
        <PencilSquareSolid size={ICON_SIZE} color={colors.text.onBrand} />
      ) : (
        <PencilSquareOutline size={ICON_SIZE} color={colors.icon.brand} />
      )}
    </Pressable>
  );
}
