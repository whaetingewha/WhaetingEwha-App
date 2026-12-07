import { Pressable, StyleSheet } from "react-native";
import Animated, { FadeIn, FadeOut } from "react-native-reanimated";

import { duration } from "@/styles/theme";

type DimProps = {
  /** 딤을 탭했을 때. 안 넘기면 탭해도 아무 일도 없다(뒤 화면도 눌리지 않음). */
  onPress?: () => void;
};

/**
 * 딤 (Figma: overlay/dim)
 * 다이얼로그 뒤에 까는 검정 40% 막. 나타나고 사라질 때 투명도만 바뀐다.
 * 바텀시트는 시트 움직임에 맞춰 딤 농도가 바뀌어야 해서 gorhom의 BottomSheetBackdrop을 쓴다.
 */
export default function Dim({ onPress }: DimProps) {
  return (
    <Animated.View
      entering={FadeIn.duration(duration.normal)}
      exiting={FadeOut.duration(duration.normal)}
      style={StyleSheet.absoluteFill}
    >
      <Pressable
        onPress={onPress}
        disabled={!onPress}
        accessibilityLabel="닫기"
        className="flex-1 bg-overlay"
      />
    </Animated.View>
  );
}
