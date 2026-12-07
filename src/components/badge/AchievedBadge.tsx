import { useEffect } from "react";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSequence,
  withSpring,
  withTiming,
} from "react-native-reanimated";

import { BADGES, type BadgeType } from "@/constants/badges";
import { duration, spring } from "@/styles/theme";

type AchievedBadgeProps = {
  badge: BadgeType;
  /** 한 변 크기. 다이얼로그 그림 자리는 96. */
  size?: number;
};

/**
 * 뱃지 달성 다이얼로그의 그림.
 * 다이얼로그가 뜨고 나서 뱃지가 1 → 1.1 → 1로 한 번 통 튄다(애니메이션 명세 "뱃지 달성 다이얼로그").
 */
export default function AchievedBadge({
  badge,
  size = 96,
}: AchievedBadgeProps) {
  const { Earned, name } = BADGES[badge];
  const scale = useSharedValue(1);

  useEffect(() => {
    // 다이얼로그가 커지며 나타나는 동안(250ms)은 기다렸다가 튄다.
    scale.set(
      withDelay(
        duration.normal,
        withSequence(
          withTiming(1.1, { duration: duration.fast }),
          withSpring(1, spring),
        ),
      ),
    );
  }, [scale]);

  const style = useAnimatedStyle(() => ({
    transform: [{ scale: scale.get() }],
  }));

  return (
    <Animated.View
      accessible
      accessibilityLabel={`${name} 뱃지`}
      style={[{ width: size, height: size }, style]}
    >
      <Earned width={size} height={size} />
    </Animated.View>
  );
}
