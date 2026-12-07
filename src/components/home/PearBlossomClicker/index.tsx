import * as Haptics from "expo-haptics";
import { memo, useEffect, useId } from "react";
import { Platform, Pressable, View } from "react-native";
import Svg, { Defs, FeDropShadow, Filter, G } from "react-native-svg";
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
  SHADOW_PAD,
  VIEWBOX,
  clamp01,
  petalFill,
} from "./geometry";
import PetalLayer from "./Petal";
import PetalShadow from "./PetalShadow";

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
  const shadowFilterId = `${idPrefix}-center-shadow`;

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
        쌓는 순서(아래 → 위): 꽃잎 그림자 5장 → 가운데 그림자 → 꽃잎 5장 → 가운데.
        그림자를 전부 먼저 깔아야 꽃잎끼리, 가운데가 꽃잎에 그림자를 드리우지 않는다(Figma처럼 꽃 전체에 그림자 하나).
        꽃잎·가운데 SVG는 처음 한 번만 그리고, 꽃잎이 차는 애니메이션은 View 위치만 바꾼다(Petal.tsx).
        꽃잎 그림자는 찬 만큼 잘린 모양에 씌워서 차오르는 끝에도 그림자가 진다(PetalShadow.tsx).
      */}
      <Animated.View
        pointerEvents="none"
        style={[{ width: size, height: size }, pressStyle]}
      >
        {PETAL_INDEXES.map((index) => (
          <PetalShadow
            key={`shadow${index}`}
            index={index}
            fill={petalFill(clamp01(progress), index)}
            size={size}
            idPrefix={idPrefix}
          />
        ))}
        <View style={centerPosition}>
          <Svg {...centerSvg}>
            <Defs>
              <Filter
                id={shadowFilterId}
                filterUnits="userSpaceOnUse"
                x={-SHADOW_PAD}
                y={-SHADOW_PAD}
                width={VIEWBOX + SHADOW_PAD * 2}
                height={VIEWBOX + SHADOW_PAD * 2}
              >
                <FeDropShadow
                  dx={0}
                  dy={SHADOW.dy}
                  stdDeviation={SHADOW.stdDeviation}
                  floodColor={SHADOW.color}
                  floodOpacity={SHADOW.opacity}
                />
              </Filter>
            </Defs>
            <G filter={`url(#${shadowFilterId})`}>
              <Center idPrefix={`${idPrefix}s`} />
            </G>
          </Svg>
        </View>
        {PETAL_INDEXES.map((index) => (
          <PetalLayer
            key={`fill${index}`}
            index={index}
            progress={animatedProgress}
            size={size}
            idPrefix={idPrefix}
          />
        ))}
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
