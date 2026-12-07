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
const STEP_MIN = 6;
const STEP_MAX = 20;
const PAUSE_MIN = 1000;
const PAUSE_MAX = 3000;
// 걸을 때 몸이 통 튀는 높이(px)
const HOP = 3;

const random = (min: number, max: number) => min + Math.random() * (max - min);
const clamp = (value: number, min: number, max: number) =>
  Math.min(Math.max(value, min), max);

type WanderingMascotProps = {
  color: MiniColor;
  expression?: MiniExpression;
  /**
   * 돌아다닐 수 있는 네모 영역(px, 부모 기준 쪼꼬미 왼쪽 위 좌표의 범위).
   * 지금 차는 꽃잎 근처로 홈이 정한다. minY와 maxY가 같으면 그 높이에서 좌우로만 움직인다.
   */
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
  size?: number;
};

/**
 * 홈 클리커 근처를 돌아다니는 쪼꼬미 벗 1마리.
 * - 영역 안에서 아무 방향으로 한 걸음(400ms) 걷고, 걸을 때 몸이 살짝 통 튄다.
 * - 1~3초(무작위) 멈췄다가 다시 걷는다. 마리마다 시작 시각과 방향이 달라 같이 움직이지 않는다.
 * - 나타날 때 4px 아래에서 올라오고, 사라질 때 제자리에서 흐려진다(250ms).
 * 부모는 position: relative 상자여야 한다. 여러 마리 배치(최대 10, 0명이면 숨김)는 홈 화면이 맡는다.
 */
export default function WanderingMascot({
  color,
  expression = "default",
  minX,
  maxX,
  minY,
  maxY,
  size = 24,
}: WanderingMascotProps) {
  const x = useSharedValue(random(minX, maxX));
  const y = useSharedValue(random(minY, maxY));
  const hop = useSharedValue(0);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;

    const step = () => {
      const currentX = x.get();
      const currentY = y.get();
      let targetX: number;
      let targetY: number;
      let walkDuration: number = duration.slow;

      const outside =
        currentX < minX ||
        currentX > maxX ||
        currentY < minY ||
        currentY > maxY;
      if (outside) {
        // 영역이 바뀌어(다음 꽃잎) 밖에 있으면 영역 안으로 조금 길게 걸어 들어간다.
        targetX = random(minX, maxX);
        targetY = random(minY, maxY);
        walkDuration = duration.slow * 2;
      } else {
        // 아무 방향으로 한 걸음. 영역 끝에 닿으면 그 방향만 반대로 돈다.
        const angle = random(0, Math.PI * 2);
        const distance = random(STEP_MIN, STEP_MAX);
        let stepX = Math.cos(angle) * distance;
        let stepY = Math.sin(angle) * distance;
        if (currentX + stepX > maxX || currentX + stepX < minX) stepX = -stepX;
        if (currentY + stepY > maxY || currentY + stepY < minY) stepY = -stepY;
        targetX = clamp(currentX + stepX, minX, maxX);
        targetY = clamp(currentY + stepY, minY, maxY);
      }

      const timing = {
        duration: walkDuration,
        easing: Easing.bezier(...easing.standard),
      };
      x.set(withTiming(targetX, timing));
      y.set(withTiming(targetY, timing));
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
      cancelAnimation(y);
      cancelAnimation(hop);
    };
  }, [minX, maxX, minY, maxY, x, y, hop]);

  const walkStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: x.get() }, { translateY: y.get() + hop.get() }],
  }));

  return (
    <Animated.View
      pointerEvents="none"
      entering={FadeInDown.duration(duration.normal).withInitialValues({
        transform: [{ translateY: 4 }],
      })}
      exiting={FadeOut.duration(duration.normal)}
      style={{ position: "absolute", left: 0, top: 0 }}
    >
      <Animated.View style={walkStyle}>
        <Mascot pose="mini" color={color} expression={expression} size={size} />
      </Animated.View>
    </Animated.View>
  );
}
