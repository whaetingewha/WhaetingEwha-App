import { useEffect } from "react";
import { Pressable, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";

import { duration, easing } from "@/styles/theme";

// 52×32 트랙 안에서 손잡이(28)가 여백 2를 두고 왼쪽 끝 ↔ 오른쪽 끝으로 움직인다.
const TRACK_WIDTH = 52;
const THUMB_SIZE = 28;
const PADDING = 2;
const TRAVEL = TRACK_WIDTH - THUMB_SIZE - PADDING * 2;

// 높이가 32라서 위아래로 6씩 넓혀 터치 최소 크기 44를 맞춘다.
const HIT_SLOP = { top: 6, bottom: 6, left: 4, right: 4 };

type ToggleProps = {
  value: boolean;
  onValueChange: (next: boolean) => void;
  disabled?: boolean;
  /** 스크린리더가 읽을 이름. 예: "응원 메시지 알림" */
  accessibilityLabel?: string;
  className?: string;
};

/**
 * 켜기/끄기 스위치 (Figma: toggle)
 *
 * RN 기본 Switch를 쓰지 않고 직접 만든다.
 * iOS Switch는 크기가 51×31로 고정이고 Android는 Material 모양이라 Figma 크기·색을 맞출 수 없어서다.
 * 켜짐 = bg-action-primary(초록), 꺼짐 = bg-action-disabled(회색).
 * 손잡이는 reanimated로 150ms 동안 미끄러진다.
 */
export default function Toggle({
  value,
  onValueChange,
  disabled = false,
  accessibilityLabel,
  className = "",
}: ToggleProps) {
  const offset = useSharedValue(value ? TRAVEL : 0);

  useEffect(() => {
    offset.value = withTiming(value ? TRAVEL : 0, {
      duration: duration.fast,
      easing: Easing.bezier(...easing.standard),
    });
  }, [value, offset]);

  const thumbStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: offset.value }],
  }));

  return (
    <Pressable
      onPress={() => onValueChange(!value)}
      disabled={disabled}
      hitSlop={HIT_SLOP}
      accessibilityRole="switch"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ checked: value, disabled }}
      className={`h-8 w-[52px] justify-center rounded-full px-[2px] ${
        value ? "bg-action-primary" : "bg-action-disabled"
      } ${className}`}
    >
      <Animated.View style={thumbStyle}>
        <View className="h-7 w-7 rounded-full bg-surface" />
      </Animated.View>
    </Pressable>
  );
}
