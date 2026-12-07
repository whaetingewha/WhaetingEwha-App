import { useEffect } from "react";
import Animated, {
  Easing,
  FadeInDown,
  FadeOut,
  cancelAnimation,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
} from "react-native-reanimated";

import { duration, easing, spring } from "@/styles/theme";

import Mascot, { type MiniColor, type MiniExpression } from "./Mascot";

// 한 걸음에 움직이는 거리(px)와 걸음 사이 쉬는 시간(ms)
const STEP_MIN = 4;
const STEP_MAX = 16;
const PAUSE_MIN = 1000;
const PAUSE_MAX = 3000;
// 걸을 때 몸이 통 튀는 높이(px)
const HOP = 3;

const random = (min: number, max: number) => min + Math.random() * (max - min);

type WanderingMascotProps = {
  color: MiniColor;
  expression?: MiniExpression;
  /** 돌아다닐 수 있는 가로 범위(px, 부모 기준 왼쪽 끝 x). 지금 차는 꽃잎 근처로 홈이 정한다. */
  minX: number;
  maxX: number;
  /** 세로 위치(px, 부모 기준). */
  y: number;
  size?: number;
};

/**
 * 홈 클리커 근처를 돌아다니는 쪼꼬미 벗 1마리.
 * - 범위 안의 다음 자리로 한 걸음(400ms) 걷고, 걸을 때 몸이 살짝 통 튄다.
 * - 1~3초(무작위) 멈췄다가 다시 걷는다. 마리마다 시작 시각과 방향이 달라 같이 움직이지 않는다.
 * - 나타날 때 4px 아래에서 올라오고, 사라질 때 제자리에서 흐려진다(250ms).
 * 부모는 position: relative 상자여야 한다. 여러 마리 배치(최대 10, 0명이면 숨김)는 홈 화면이 맡는다.
 */
export default function WanderingMascot({
  color,
  expression = "default",
  minX,
  maxX,
  y,
  size = 24,
}: WanderingMascotProps) {
  const x = useSharedValue(random(minX, maxX));
  const hop = useSharedValue(0);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;

    const step = () => {
      const current = x.get();
      let target: number;
      let walkDuration: number = duration.slow;

      if (current < minX || current > maxX) {
        // 범위가 바뀌어(다음 꽃잎) 밖에 있으면 범위 안으로 조금 길게 걸어 들어간다.
        target = random(minX, maxX);
        walkDuration = duration.slow * 2;
      } else {
        // 왼쪽·오른쪽 중 무작위로 한 걸음. 범위 끝이면 반대로 돈다.
        let direction = Math.random() < 0.5 ? -1 : 1;
        const distance = random(STEP_MIN, STEP_MAX);
        if (current + direction * distance > maxX) direction = -1;
        if (current + direction * distance < minX) direction = 1;
        target = Math.min(Math.max(current + direction * distance, minX), maxX);
      }

      x.set(
        withTiming(target, {
          duration: walkDuration,
          easing: Easing.bezier(...easing.standard),
        }),
      );
      hop.set(
        withSequence(
          withTiming(-HOP, { duration: walkDuration / 2 }),
          withSpring(0, spring),
        ),
      );

      timer = setTimeout(step, walkDuration + random(PAUSE_MIN, PAUSE_MAX));
    };

    // 처음 걸음은 마리마다 다르게 시작한다.
    timer = setTimeout(step, random(0, PAUSE_MAX));

    return () => {
      clearTimeout(timer);
      cancelAnimation(x);
      cancelAnimation(hop);
    };
  }, [minX, maxX, x, hop]);

  const walkStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: x.get() }, { translateY: hop.get() }],
  }));

  return (
    <Animated.View
      pointerEvents="none"
      entering={FadeInDown.duration(duration.normal).withInitialValues({
        transform: [{ translateY: 4 }],
      })}
      exiting={FadeOut.duration(duration.normal)}
      style={{ position: "absolute", left: 0, top: y }}
    >
      <Animated.View style={walkStyle}>
        <Mascot pose="mini" color={color} expression={expression} size={size} />
      </Animated.View>
    </Animated.View>
  );
}
