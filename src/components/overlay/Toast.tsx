import { Text, View } from "react-native";
import Animated, { FadeIn, FadeOut } from "react-native-reanimated";

import { duration } from "@/styles/theme";

// 모든 에러(클리커 전송, 목록 조회, 메시지 보내기)에 같은 문구 하나를 쓴다.
export const NETWORK_ERROR_MESSAGE =
  "연결이 불안정해요. 잠시 후 다시 시도해 주세요.";

type ToastProps = {
  message: string;
  /** 화면 아래에서 토스트 아래 끝까지 거리 */
  bottomOffset: number;
};

/**
 * 토스트 (Figma: toast)
 * 어두운 바탕, 그림자 없음. 너비는 글자에 맞추고 최대 350(화면 좌우 20)까지 늘어난다.
 * 3초 뒤 닫는 타이머는 OverlayHost가 맡는다.
 * 뒤 화면을 막지 않도록 터치를 받지 않는다(pointerEvents none).
 */
export default function Toast({ message, bottomOffset }: ToastProps) {
  return (
    <Animated.View
      entering={FadeIn.duration(duration.normal)}
      exiting={FadeOut.duration(duration.normal)}
      pointerEvents="none"
      style={{
        position: "absolute",
        left: 20,
        right: 20,
        bottom: bottomOffset,
        alignItems: "center",
      }}
    >
      <View
        accessibilityRole="alert"
        accessibilityLiveRegion="polite"
        className="rounded-md bg-inverse px-4 py-3"
      >
        <Text className="text-center text-body2 text-inverse">{message}</Text>
      </View>
    </Animated.View>
  );
}
