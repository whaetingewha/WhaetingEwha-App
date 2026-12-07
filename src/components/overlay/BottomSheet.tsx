import { useEffect, useState, type ReactNode } from "react";
import {
  Pressable,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
  type LayoutChangeEvent,
} from "react-native";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import Animated, {
  Easing,
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { scheduleOnRN } from "react-native-worklets";

import {
  colors,
  duration,
  easing,
  radius,
  space,
  spring,
} from "@/styles/theme";

type BottomSheetProps = {
  isOpen: boolean;
  title: string;
  /** 쓸어내리기·바깥 탭으로 닫으려 할 때 (스토어의 close를 넘긴다) */
  onDismiss: () => void;
  children: ReactNode;
};

// 이만큼(시트 높이 대비) 넘게 끌어내리거나, 빠르게 튕기면 닫는다.
const CLOSE_RATIO = 0.3;
const CLOSE_VELOCITY = 800;

const timing = {
  duration: duration.normal,
  easing: Easing.bezier(...easing.standard),
};

/**
 * 바텀시트 (Figma: bottomSheet)
 * 그림자 없이 위 모서리 24. 핸들 + 제목(56) + 내용. 높이는 내용에 맞춘다.
 * 아래로 쓸어내리거나 바깥(딤)을 탭하면 닫힌다. Android 뒤로가기는 OverlayHost가 맡는다.
 *
 * 왜 @gorhom/bottom-sheet 대신 직접 만들었나:
 * Expo Go SDK 58(Reanimated 4 · Gesture Handler 3) Android 실기기에서 present()를 불러도 시트가 뜨지 않았다.
 * 우리 시트는 "내용 높이만큼 올라오고, 끌어내리면 닫힌다"가 전부라 Reanimated로 직접 그리는 편이 단순하고,
 * 다이얼로그·토스트와 같은 방식(OverlayHost가 화면 위에 그림)이라 동작도 같다.
 *
 * 움직임: offset = 시트를 아래로 내린 거리(px). 0이면 다 열림, 시트 높이면 다 닫힘.
 * 딤 농도도 offset에 맞춰 바뀐다(끌어내리는 만큼 옅어짐).
 * 끌기는 핸들·제목 줄에서만 받는다. 내용 안의 스피너·버튼과 손가락이 겹치지 않게 하려고.
 */
export default function BottomSheet({
  isOpen,
  title,
  onDismiss,
  children,
}: BottomSheetProps) {
  const { bottom } = useSafeAreaInsets();
  const { height: screenHeight } = useWindowDimensions();
  // 닫히는 애니메이션이 끝날 때까지는 그려 둔다.
  const [mounted, setMounted] = useState(isOpen);
  const sheetHeight = useSharedValue(0);
  // 처음에는 화면 밖에 두었다가, 높이를 재고 나서 올린다(onLayout).
  const offset = useSharedValue(screenHeight);

  // 열리면 바로 그린다(렌더 중에 맞추는 방식: effect에서 setState하면 한 번 더 그려진다).
  if (isOpen && !mounted) {
    setMounted(true);
  }

  useEffect(() => {
    if (isOpen) {
      // 닫히는 도중에 다시 열면(높이를 이미 앎) 그 자리에서 다시 올린다.
      // 처음 열 때는 높이를 잰 뒤 handleLayout이 올린다.
      if (sheetHeight.get() > 0) offset.set(withTiming(0, timing));
      return;
    }
    offset.set(
      withTiming(sheetHeight.get() || screenHeight, timing, (finished) => {
        if (finished) scheduleOnRN(setMounted, false);
      }),
    );
  }, [isOpen, offset, sheetHeight, screenHeight]);

  const handleLayout = (event: LayoutChangeEvent) => {
    const height = event.nativeEvent.layout.height;
    const firstLayout = sheetHeight.get() === 0;
    sheetHeight.set(height);
    // 열린 뒤 내용이 바뀌어 높이만 달라진 경우는 그대로 둔다.
    if (firstLayout && isOpen) {
      offset.set(height);
      offset.set(withTiming(0, timing));
    }
  };

  // 닫힌 뒤 다시 열 때 처음부터 재도록 높이를 지운다.
  useEffect(() => {
    if (!mounted) {
      sheetHeight.set(0);
      offset.set(screenHeight);
    }
  }, [mounted, sheetHeight, offset, screenHeight]);

  const start = useSharedValue(0);
  const pan = Gesture.Pan()
    .onBegin(() => {
      start.set(offset.get());
    })
    .onChange((event) => {
      // 위로는 끌어올리지 않는다(내용 높이가 최대).
      offset.set(Math.max(start.get() + event.translationY, 0));
    })
    .onEnd((event) => {
      const shouldClose =
        offset.get() > sheetHeight.get() * CLOSE_RATIO ||
        event.velocityY > CLOSE_VELOCITY;
      if (shouldClose) {
        scheduleOnRN(onDismiss);
      } else {
        offset.set(withSpring(0, spring));
      }
    });

  const sheetStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: offset.get() }],
  }));
  const dimStyle = useAnimatedStyle(() => ({
    opacity: interpolate(
      offset.get(),
      [0, Math.max(sheetHeight.get(), 1)],
      [1, 0],
      "clamp",
    ),
  }));

  if (!mounted) return null;

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="box-none">
      <Animated.View style={[StyleSheet.absoluteFill, dimStyle]}>
        <Pressable
          onPress={onDismiss}
          accessibilityLabel="닫기"
          className="flex-1 bg-overlay"
        />
      </Animated.View>

      <Animated.View
        accessibilityViewIsModal
        onLayout={handleLayout}
        style={[
          {
            position: "absolute",
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: colors.bg.surface,
            borderTopLeftRadius: radius.sheet,
            borderTopRightRadius: radius.sheet,
            paddingBottom: space[8] + bottom,
          },
          sheetStyle,
        ]}
      >
        <GestureDetector gesture={pan}>
          <View>
            {/* 핸들: 높이 20 안에 36×4 막대 */}
            <View className="h-5 items-center justify-center">
              <View
                className="h-1 w-9 rounded-full"
                style={{ backgroundColor: colors.border.default }}
              />
            </View>
            <View className="h-14 justify-center px-5">
              <Text className="text-title3 text-primary">{title}</Text>
            </View>
          </View>
        </GestureDetector>
        <View className="px-5">{children}</View>
      </Animated.View>
    </View>
  );
}
