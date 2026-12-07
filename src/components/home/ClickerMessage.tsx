import { Text } from "react-native";
import Animated, { FadeIn, FadeOut } from "react-native-reanimated";

import type { ClickerToday } from "@/apis/types";
import { duration } from "@/styles/theme";

type ClickerMessageProps = {
  /** useGetClickerToday의 data. 불러오는 중이면 undefined(아무것도 안 보임). */
  today: ClickerToday | undefined;
  /** 꽃이 다 피었는지 (오늘 지수 ≥ 꽃잎 1886 × 5장) */
  bloomed: boolean;
};

const fade = {
  entering: FadeIn.duration(duration.normal),
  exiting: FadeOut.duration(duration.normal),
};

/**
 * 클리커 위 문구 한 줄. 높이 44 자리 안 가운데에 놓인다(자리는 홈이 잡아 둔다).
 * - 기본: "지금 8명의 벗이 이화를 응원하고 있어요!"
 * - 다 핀 순간: "오늘 213명의 벗이 함께 피웠어요" + "내가 보탠 배꽃 132회" (크로스페이드)
 * - 지금 누르는 벗 0명: 숨김
 */
export default function ClickerMessage({
  today,
  bloomed,
}: ClickerMessageProps) {
  if (!today) return null;

  if (bloomed) {
    return (
      <Animated.View
        key="bloomed"
        {...fade}
        // Animated.View에는 className이 안 먹어서 style로 쓴다.
        style={{ alignItems: "center", gap: 4 }}
      >
        <Text className="text-body1Strong text-primary">
          오늘 {today.participants}명의 벗이 함께 피웠어요
        </Text>
        <Text className="text-caption text-secondary">
          내가 보탠 배꽃 {today.myClicks}회
        </Text>
      </Animated.View>
    );
  }

  if (today.activeClickers <= 0) return null;

  return (
    <Animated.View key="live" {...fade}>
      <Text className="text-body2 text-secondary">
        지금 {today.activeClickers}명의 벗이 이화를 응원하고 있어요!
      </Text>
    </Animated.View>
  );
}
