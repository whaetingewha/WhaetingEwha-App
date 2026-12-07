import * as Haptics from "expo-haptics";
import { useEffect, useId } from "react";
import { Platform, Pressable, View } from "react-native";
import Svg, {
  Defs,
  FeDropShadow,
  Filter,
  G,
  LinearGradient,
  RadialGradient,
  Stop,
} from "react-native-svg";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from "react-native-reanimated";

import { duration, easing, spring } from "@/styles/theme";

import Center from "./Center";
import { PETAL_COUNT, VIEWBOX, clamp01 } from "./geometry";
import Petal from "./Petal";

// 그림자가 잘리지 않게 SVG를 꽃 바깥으로 이만큼(200 기준) 넓혀 그린다.
const SHADOW_PAD = 24;
const PRESSED_SCALE = 0.94;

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
export default function PearBlossomClicker({
  progress,
  onTap,
  size = 200,
  haptics = true,
}: PearBlossomClickerProps) {
  // SVG id는 화면 전체에서 겹치면 안 돼서 컴포넌트마다 다른 접두어를 붙인다.
  const idPrefix = `clicker${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  const ids = {
    outer: `${idPrefix}-petal-outer`,
    inner: `${idPrefix}-petal-inner`,
    shadow: `${idPrefix}-shadow`,
  };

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
      <Animated.View style={[{ width: size, height: size }, pressStyle]}>
        <View
          pointerEvents="none"
          style={{ position: "absolute", left: -padPx, top: -padPx }}
        >
          <Svg
            width={size + padPx * 2}
            height={size + padPx * 2}
            viewBox={`${-SHADOW_PAD} ${-SHADOW_PAD} ${VIEWBOX + SHADOW_PAD * 2} ${VIEWBOX + SHADOW_PAD * 2}`}
          >
            <Defs>
              {/* 꽃잎 색: 끝은 연분홍, 가운데는 크림, 뿌리는 베이지 */}
              <LinearGradient
                id={ids.outer}
                x1={37.1897}
                y1={0.952381}
                x2={37.1897}
                y2={83.0952}
                gradientUnits="userSpaceOnUse"
              >
                <Stop offset={0} stopColor="#FFE4E0" />
                <Stop offset={0.19} stopColor="#FFFDF1" />
                <Stop offset={0.62} stopColor="#FFFDF1" />
                <Stop offset={1} stopColor="#F4E9C8" />
              </LinearGradient>
              {/* 꽃잎 안쪽 광택 */}
              <RadialGradient
                id={ids.inner}
                cx={0}
                cy={0}
                r={1}
                gradientUnits="userSpaceOnUse"
                gradientTransform="translate(32.2397 27.9323) scale(48.7301 57.5614)"
              >
                <Stop offset={0} stopColor="#FFFFFF" stopOpacity={0.68} />
                <Stop offset={0.62} stopColor="#FFFDF1" stopOpacity={0.15} />
                <Stop offset={1} stopColor="#F4E9C8" stopOpacity={0.36} />
              </RadialGradient>
              {/*
                클리커 그림자(motion.ts shadows.clicker와 같은 값: #8C6B5C 18%, y 6, blur 18).
                View의 boxShadow는 네모 그림자가 생겨서, SVG 필터로 꽃 모양 그대로 그린다.
                stdDeviation = blur ÷ 2
              */}
              <Filter
                id={ids.shadow}
                x="-30%"
                y="-30%"
                width="160%"
                height="160%"
              >
                <FeDropShadow
                  dx={0}
                  dy={6}
                  stdDeviation={9}
                  floodColor="#8C6B5C"
                  floodOpacity={0.18}
                />
              </Filter>
            </Defs>

            <G filter={`url(#${ids.shadow})`}>
              {Array.from({ length: PETAL_COUNT }, (_, index) => (
                <Petal
                  key={index}
                  index={index}
                  progress={animatedProgress}
                  gradientIds={ids}
                  idPrefix={idPrefix}
                />
              ))}
              <Center idPrefix={idPrefix} />
            </G>
          </Svg>
        </View>
      </Animated.View>
    </Pressable>
  );
}

export { currentPetalIndex, getPetalPoint } from "./geometry";
