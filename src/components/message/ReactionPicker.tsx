import { Pressable, View } from "react-native";

import {
  REACTION_TYPES,
  REACTIONS,
  type ReactionType,
} from "@/constants/reactions";

type ReactionPickerProps = {
  onSelect: (reaction: ReactionType) => void;
  /** 이미 단 반응. 피커에서 빼고 남은 것만 보여 준다(같은 반응을 두 번 달지 않게). */
  exclude?: readonly ReactionType[];
};

/**
 * 반응 고르기 (Figma: reactionPicker, reactionPicker/option)
 * 팝오버 안에 넣는 내용이다. 배꽃·하트·클로버·엄지척·박수 순서로 한 줄.
 * 칸은 44 원형, 아이콘 28. 누르는 동안만 연한 회색이고 "선택됨" 상태는 없다.
 * 다섯 개를 다 달았을 때 + 칩을 숨기는 건 메시지 쪽에서 맡는다.
 */
export default function ReactionPicker({
  onSelect,
  exclude = [],
}: ReactionPickerProps) {
  const options = REACTION_TYPES.filter((type) => !exclude.includes(type));

  return (
    <View className="flex-row gap-1">
      {options.map((type) => {
        const { Icon, label } = REACTIONS[type];
        return (
          <Pressable
            key={type}
            onPress={() => onSelect(type)}
            accessibilityRole="button"
            accessibilityLabel={`${label} 반응 달기`}
            className="size-11 items-center justify-center rounded-full active:bg-muted"
          >
            <Icon width={28} height={28} />
          </Pressable>
        );
      })}
    </View>
  );
}
