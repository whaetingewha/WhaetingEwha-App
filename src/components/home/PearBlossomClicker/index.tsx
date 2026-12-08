import * as Haptics from "expo-haptics";
import { memo, useEffect, useId } from "react";
import { Platform, Pressable, View, type ViewStyle } from "react-native";
import Svg from "react-native-svg";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from "react-native-reanimated";

import { duration, easing, spring } from "@/styles/theme";

import Center from "./Center";
import {
  PETAL_COUNT,
  SHADOW,
  SHADOW_EDGE,
  SHADOW_PAD,
  VIEWBOX,
  clamp01,
} from "./geometry";
import PetalLayer from "./Petal";

const PRESSED_SCALE = 0.94;
const PETAL_INDEXES = Array.from({ length: PETAL_COUNT }, (_, index) => index);

type PearBlossomClickerProps = {
  /** 오늘 진행도 0~1 (오늘 지수 ÷ 목표). 0.5 = 꽃잎 2.5장 */
  progress: number;
  /** 배꽃을 누를 때마다 불린다. */
  onTap: () => void;
  /** 한 변 크기(px). 기본 200, 홈은 280. */
  size?: number;
  /** 누를 때 진동. 기본 켬. */
  haptics?: boolean;
};

/**
 * 홈 배꽃 클리커 (Figma: clicker/pear-blossom)
 * - 꽃잎 5장이 맨 위부터 시계방향으로, 각 꽃잎은 뿌리에서 끝으로 차오른다.
 * - 누르면 꽃 전체가 0.94배로 줄었다 돌아오고(150ms), 가볍게 진동한다.
 * - progress가 바뀌면 400ms 동안 통통하게(spring) 새 값까지 찬다.
 */
function PearBlossomClicker({
  progress,
  onTap,
  size = 200,
  haptics = true,
}: PearBlossomClickerProps) {
  // SVG id는 화면 전체에서 겹치면 안 돼서 컴포넌트마다 다른 접두어를 붙인다.
  const idPrefix = `clicker${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  // 진행도: 꽃잎 5장이 이 값 하나를 같이 본다.
  const animatedProgress = useSharedValue(clamp01(progress));
  useEffect(() => {
    animatedProgress.set(withSpring(clamp01(progress), spring));
  }, [progress, animatedProgress]);

  // 눌림 크기
  const scale = useSharedValue(1);
  const pressStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.get() }],
  }));
  const timing = {
    duration: duration.fast,
    easing: Easing.bezier(...easing.standard),
  };

  // 빠르게 연타해도 바로 반응하도록, 손을 뗄 때가 아니라 닿는 순간 센다.
  const handlePressIn = () => {
    scale.set(withTiming(PRESSED_SCALE, timing));
    onTap();
    if (haptics && Platform.OS !== "web") {
      // 진동은 부가 효과라 실패해도 무시한다(웹은 진동을 지원하지 않음).
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    }
  };
  const handlePressOut = () => {
    scale.set(withTiming(1, timing));
  };

  const padPx = (SHADOW_PAD * size) / VIEWBOX;
  // 가운데(별·꽃술)를 그리는 SVG. 그림자 여백만큼 꽃 바깥으로 넓혀 그린다.
  const centerSvg = {
    width: size + padPx * 2,
    height: size + padPx * 2,
    viewBox: `${-SHADOW_PAD} ${-SHADOW_PAD} ${VIEWBOX + SHADOW_PAD * 2} ${VIEWBOX + SHADOW_PAD * 2}`,
  };
  const centerPosition = {
    position: "absolute",
    left: -padPx,
    top: -padPx,
  } as const;

  /*
    그림자: 꽃잎 5장을 담은 View 하나에 drop-shadow를 건다.
    화면에 실제로 보이는 모양(차오른 만큼 잘린 꽃잎)을 따라 그림자가 생기고, 꽃잎이 차는 애니메이션도 그대로 따라간다.
    - 가장자리 그림자(SHADOW_EDGE): 방향 없이 꽃잎 둘레에 바짝 붙는다. 위로 자라는 꽃잎의 끝에도 그림자가 보이게 한다.
    - 바닥 그림자(SHADOW): 아래로 떨어지는 넓고 부드러운 그림자.
    가운데(별·꽃술)는 그림자를 걸지 않는다. 꽃잎이 덜 찼을 때 그림자가 가운데에만 몰려 보여서 뺐다.
    SVG 필터(FeDropShadow)는 쓰지 않는다: Android의 react-native-svg는 필터 영역을 viewBox 배율 없이 계산해서
    꽃잎 그림자가 잘려 나가고, 흐림도 훨씬 약하게 그린다.
    (Android는 12 이상에서만 그림자가 보인다. 그보다 낮으면 그림자 없이 그린다.)
  */
  const shadowScale = size / VIEWBOX;
  const shadowLayers = [SHADOW_EDGE, SHADOW].map((shadow) => ({
    offsetY: shadow.dy * shadowScale,
    standardDeviation: shadow.stdDeviation * shadowScale,
    color: `rgba(140, 107, 92, ${shadow.opacity})`,
  }));
  const shadowStyle: ViewStyle =
    Platform.OS === "web"
      ? ({
          filter: shadowLayers
            .map(
              (layer) =>
                `drop-shadow(0px ${layer.offsetY}px ${layer.standardDeviation}px ${layer.color})`,
            )
            .join(" "),
        } as ViewStyle)
      : {
          filter: shadowLayers.map((layer) => ({
            dropShadow: { offsetX: 0, ...layer },
          })),
        };

  return (
    <Pressable
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      accessibilityRole="button"
      accessibilityLabel="배꽃 누르기"
      accessibilityValue={{
        min: 0,
        max: 100,
        now: Math.round(clamp01(progress) * 100),
      }}
      style={{ width: size, height: size }}
    >
      {/*
        쌓는 순서(아래 → 위): 꽃잎 5장(그림자 있음) → 가운데(그림자 없음).
        꽃잎·가운데 SVG는 처음 한 번만 그리고, 꽃잎이 차는 애니메이션은 View 위치만 바꾼다(Petal.tsx).
      */}
      <Animated.View
        pointerEvents="none"
        style={[{ width: size, height: size }, pressStyle]}
      >
        {/* 그림자가 잘리지 않게, 그림자를 거는 View는 꽃보다 여백(padPx)만큼 크게 잡는다. */}
        <View
          style={[
            {
              position: "absolute",
              left: -padPx,
              top: -padPx,
              width: size + padPx * 2,
              height: size + padPx * 2,
            },
            shadowStyle,
          ]}
        >
          <View
            style={{
              position: "absolute",
              left: padPx,
              top: padPx,
              width: size,
              height: size,
            }}
          >
            {PETAL_INDEXES.map((index) => (
              <PetalLayer
                key={index}
                index={index}
                progress={animatedProgress}
                size={size}
                idPrefix={idPrefix}
              />
            ))}
          </View>
        </View>
        <View style={centerPosition}>
          <Svg {...centerSvg}>
            <Center idPrefix={idPrefix} />
          </Svg>
        </View>
      </Animated.View>
    </Pressable>
  );
}

// 탭할 때마다 홈이 다시 그려져도(콤보 숫자), progress·size·onTap이 같으면 꽃은 다시 그리지 않는다.
export default memo(PearBlossomClicker);

export { getBloomState, getPetalPoint } from "./geometry";
