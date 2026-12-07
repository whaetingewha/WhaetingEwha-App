import { useEffect } from "react";
import { View } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";

import { BADGES, type BadgeType } from "@/constants/badges";
import { duration, easing } from "@/styles/theme";

type BadgeProgressProps = {
  badge: BadgeType;
  /** 이번 주 진행도 0~1. 1 이상이면 원래 색으로 꽉 찬다. */
  progress: number;
  /** 한 변 크기. 홈 뱃지 칸은 56. */
  size?: number;
};

/**
 * 홈 뱃지 칸 (Figma: badge/progress)
 * 회색(locked) 그림 위에 원래 색(earned) 그림을 아래에서부터 진행도만큼만 보여준다.
 *
 * 만드는 법: 바닥에 붙은 상자(overflow: hidden)의 높이를 size × progress로 바꾸고,
 * 상자 안의 earned 그림도 바닥에 붙여 두면 아래쪽부터 잘려 보인다.
 * 높이는 Reanimated로 400ms 동안 부드럽게 바꾼다.
 */
export default function BadgeProgress({
  badge,
  progress,
  size = 56,
}: BadgeProgressProps) {
  const { Earned, Locked, shortName } = BADGES[badge];
  const clamped = Math.min(Math.max(progress, 0), 1);

  const fill = useSharedValue(clamped);

  useEffect(() => {
    fill.set(
      withTiming(clamped, {
        duration: duration.slow,
        easing: Easing.bezier(...easing.standard),
      }),
    );
  }, [clamped, fill]);

  const clipStyle = useAnimatedStyle(() => ({ height: size * fill.get() }));

  return (
    <View
      accessible
      accessibilityLabel={`${shortName} 이번 주 ${Math.round(clamped * 100)}%`}
      style={{ width: size, height: size }}
    >
      <Locked width={size} height={size} />
      <Animated.View
        style={[
          {
            position: "absolute",
            left: 0,
            right: 0,
            bottom: 0,
            overflow: "hidden",
          },
          clipStyle,
        ]}
      >
        <View style={{ position: "absolute", left: 0, bottom: 0 }}>
          <Earned width={size} height={size} />
        </View>
      </Animated.View>
    </View>
  );
}
