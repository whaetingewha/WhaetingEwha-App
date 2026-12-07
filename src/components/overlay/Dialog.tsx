import { StyleSheet, Text, View } from "react-native";
import Animated, {
  FadeOut,
  withTiming,
  type EntryAnimationsValues,
  type LayoutAnimation,
} from "react-native-reanimated";

import PrimaryButton from "@/components/button/PrimaryButton";
import TextButton from "@/components/button/TextButton";
import type { DialogOptions } from "@/stores/overlayStores";
import { duration } from "@/styles/theme";

type DialogProps = Omit<DialogOptions, "dismissOnBackdrop"> & {
  /** 버튼을 눌렀을 때 다이얼로그를 닫는 함수 */
  onClose: () => void;
};

// 나타날 때: 투명 → 불투명, 0.96 → 1 로 살짝 커진다.
const dialogEntering = (_values: EntryAnimationsValues): LayoutAnimation => {
  "worklet";
  const config = { duration: duration.normal };
  return {
    initialValues: { opacity: 0, transform: [{ scale: 0.96 }] },
    animations: {
      opacity: withTiming(1, config),
      transform: [{ scale: withTiming(1, config) }],
    },
  };
};

/**
 * 다이얼로그 (Figma: dialog)
 * 너비 320, 화면 가운데. 뒤의 딤은 OverlayHost가 따로 깐다(Dim과 나란히 둔다).
 * 그림·보조 버튼은 props를 넘겼는지로 켜고 끈다.
 * - 알림 권한: 그림 없음, "알림 받기" / "다음에"
 * - 뱃지 달성: 그림 있음, "확인"만
 * - 로그아웃 확인: "로그아웃" / "취소"
 * 버튼을 누르면 먼저 닫고 그 버튼의 onPress를 부른다.
 */
export default function Dialog({
  title,
  description,
  image,
  primary,
  secondary,
  onClose,
}: DialogProps) {
  const press = (onPress?: () => void) => () => {
    onClose();
    onPress?.();
  };

  return (
    // 화면 전체 틀에 애니메이션을 걸고 카드를 가운데에 둔다.
    // (Reanimated의 exiting은 사라지는 맨 바깥 뷰에서만 돌기 때문에, 안쪽에 두지 않는다)
    <Animated.View
      entering={dialogEntering}
      exiting={FadeOut.duration(duration.normal)}
      pointerEvents="box-none"
      style={[StyleSheet.absoluteFill, styles.center]}
    >
      <View
        accessibilityViewIsModal
        accessibilityRole="alert"
        className="w-80 items-center gap-6 rounded-dialog bg-surface px-6 pb-5 pt-6"
      >
        <View className="w-full items-center gap-4">
          {image && (
            <View className="size-24 items-center justify-center">{image}</View>
          )}
          <View className="w-full gap-2">
            <Text className="text-center text-title3 text-primary">
              {title}
            </Text>
            {description && (
              <Text className="text-center text-body2 text-secondary">
                {description}
              </Text>
            )}
          </View>
        </View>

        <View className="w-full items-center gap-1">
          <PrimaryButton
            label={primary.label}
            onPress={press(primary.onPress)}
          />
          {secondary && (
            // TextButton은 self-start라서 한 번 감싸 가운데에 둔다.
            <View>
              <TextButton
                label={secondary.label}
                tone="neutral"
                onPress={press(secondary.onPress)}
              />
            </View>
          )}
        </View>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  center: { alignItems: "center", justifyContent: "center" },
});
