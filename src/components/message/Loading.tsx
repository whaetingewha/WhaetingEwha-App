import { View } from "react-native";
import Animated from "react-native-reanimated";

import PearBlossomIcon from "../../../assets/svgs/icons/pear-blossom.svg";
import { duration } from "@/styles/theme";

type LoadingProps = {
  /** 바깥 여백 등 위치 조정용 클래스 */
  className?: string;
};

/**
 * 로딩 배꽃 (Figma: loading)
 * 목록을 불러올 때, 메시지를 보내는 중일 때 쓴다. 문구 없이 배꽃만 계속 돈다.
 * 회전은 Reanimated의 CSS 애니메이션으로 만든다(웹 CSS의 @keyframes와 같은 방식).
 */
export default function Loading({ className = "" }: LoadingProps) {
  return (
    <View
      accessibilityRole="progressbar"
      accessibilityLabel="불러오는 중"
      className={`size-12 items-center justify-center ${className}`}
    >
      <Animated.View
        style={{
          animationName: { to: { transform: [{ rotate: "360deg" }] } },
          animationDuration: duration.spin,
          animationIterationCount: "infinite",
          animationTimingFunction: "linear",
        }}
      >
        <PearBlossomIcon width={40} height={40} />
      </Animated.View>
    </View>
  );
}
