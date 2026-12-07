import { useState, type ReactNode } from "react";
import {
  Pressable,
  StyleSheet,
  useWindowDimensions,
  View,
  type LayoutRectangle,
} from "react-native";
import Animated, { FadeIn, FadeOut } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { duration, layout } from "@/styles/theme";

type PopoverProps = {
  /** 누른 요소의 화면 위치(measureInWindow 결과) */
  anchor: LayoutRectangle;
  onClose: () => void;
  children: ReactNode;
};

type Size = { width: number; height: number };

/**
 * 팝오버 (Figma: popover)
 * 흰 바탕 + 1px 선, 그림자 없음. 딤 없이 바깥을 탭하면 닫힌다.
 *
 * 위치:
 * - 누른 요소 바로 아래에 간격 없이 붙인다.
 * - 아래 공간이 모자라면 바로 위에 붙인다.
 * - 가로는 누른 요소 왼쪽에 맞추고, 화면 좌우 20 안으로 들어오게 자른다.
 * 팝오버 크기는 그려 봐야 알 수 있어서, 처음엔 투명하게 그려 onLayout으로 잰 뒤 보여 준다.
 */
export default function Popover({ anchor, onClose, children }: PopoverProps) {
  const window = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const [size, setSize] = useState<Size | null>(null);

  let top = anchor.y + anchor.height;
  let left = anchor.x;
  if (size) {
    const bottomLimit = window.height - insets.bottom;
    if (top + size.height > bottomLimit) {
      top = anchor.y - size.height;
    }
    const maxLeft = window.width - layout.screenX - size.width;
    left = Math.max(layout.screenX, Math.min(left, maxLeft));
  }

  return (
    // exiting은 사라지는 맨 바깥 뷰에서만 돌아서 바깥 틀에 애니메이션을 건다.
    <Animated.View
      entering={FadeIn.duration(duration.fast)}
      exiting={FadeOut.duration(duration.fast)}
      style={StyleSheet.absoluteFill}
    >
      <Pressable
        onPress={onClose}
        accessibilityLabel="닫기"
        style={StyleSheet.absoluteFill}
      />
      <View
        onLayout={(e) => {
          const { width, height } = e.nativeEvent.layout;
          if (!size || size.width !== width || size.height !== height) {
            setSize({ width, height });
          }
        }}
        style={{ position: "absolute", top, left, opacity: size ? 1 : 0 }}
      >
        <View className="rounded-lg border border-default bg-surface p-2">
          {children}
        </View>
      </View>
    </Animated.View>
  );
}
