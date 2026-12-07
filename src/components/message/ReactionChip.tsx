import { useRef, type ComponentRef } from "react";
import { Pressable, Text, View, type LayoutRectangle } from "react-native";
import { PlusIcon } from "react-native-heroicons/micro";

import { REACTIONS, type ReactionType } from "@/constants/reactions";
import { colors } from "@/styles/theme";

// 칩 높이가 32라서 위아래로 6씩 넓혀 터치 최소 크기 44를 맞춘다.
const HIT_SLOP = { top: 6, bottom: 6, left: 4, right: 4 };

const CHIP_CLASS =
  "h-8 flex-row items-center justify-center gap-1 rounded-chip px-3";

type ReactionChipProps = { className?: string } & (
  | {
      /** 반응 달기(+). 받은 응원에서만 쓴다. */
      type: "add";
      /** 칩의 화면 위치를 같이 넘긴다. 반응 고르기 팝오버를 칩 바로 아래에 띄우기 위해서다. */
      onPress: (anchor: LayoutRectangle) => void;
      /** 반응 고르기 팝오버가 열려 있는 동안 눌린 색(진한 회색)으로 둔다. */
      active?: boolean;
    }
  | {
      /** 내가 단 반응. 다시 누르면 취소한다. */
      type: "mine";
      reaction: ReactionType;
      onPress: () => void;
    }
  | {
      /** 보낸 응원에 달린 반응과 개수. 보기만 한다. */
      type: "count";
      reaction: ReactionType;
      count: number;
    }
);

/**
 * 반응 칩 (Figma: chip/reaction)
 * 높이 32, 테두리 없음. add는 연한 회색, mine·count는 연한 민트 바탕이다.
 */
export default function ReactionChip(props: ReactionChipProps) {
  const { className = "" } = props;
  const addRef = useRef<ComponentRef<typeof Pressable>>(null);

  if (props.type === "add") {
    const handlePress = () => {
      addRef.current?.measureInWindow((x, y, width, height) => {
        props.onPress({ x, y, width, height });
      });
    };

    return (
      <Pressable
        ref={addRef}
        onPress={handlePress}
        hitSlop={HIT_SLOP}
        accessibilityRole="button"
        accessibilityLabel="반응 달기"
        accessibilityState={{ expanded: props.active ?? false }}
        className={`${CHIP_CLASS} ${props.active ? "bg-action-disabled" : "bg-muted"} active:bg-action-disabled ${className}`}
      >
        <PlusIcon size={16} color={colors.icon.default} />
      </Pressable>
    );
  }

  const { Icon, label } = REACTIONS[props.reaction];

  if (props.type === "mine") {
    return (
      <Pressable
        onPress={props.onPress}
        hitSlop={HIT_SLOP}
        accessibilityRole="button"
        accessibilityLabel={`${label} 반응 취소`}
        className={`${CHIP_CLASS} bg-reaction-bg ${className}`}
      >
        <Icon width={20} height={20} />
      </Pressable>
    );
  }

  return (
    <View
      accessible
      accessibilityLabel={`${label} ${props.count}개`}
      className={`${CHIP_CLASS} bg-reaction-bg ${className}`}
    >
      <Icon width={20} height={20} />
      <Text className="text-captionStrong text-reaction">{props.count}</Text>
    </View>
  );
}
