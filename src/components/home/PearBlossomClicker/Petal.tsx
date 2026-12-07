import { memo } from "react";
import { View } from "react-native";
import Svg, {
  Defs,
  G,
  LinearGradient,
  Path,
  RadialGradient,
  Stop,
} from "react-native-svg";
import Animated, {
  useAnimatedStyle,
  useDerivedValue,
  type SharedValue,
} from "react-native-reanimated";

import {
  CENTER,
  PETAL,
  PETAL_ANGLE,
  SHADOW_PAD,
  maskHeight,
  petalFill,
} from "./geometry";

// Figma clicker/petal의 꽃잎 path (74.1×85.24, 아래 끝이 뿌리)
export const PETAL_OUTER =
  "M37.1897 85.2381C25.7612 78.0952 7.90402 60.9524 2.18973 42.381C-3.52455 25.2381 2.18973 9.52381 16.4754 3.80952C29.3326 -1.90476 49.3326 -1.19048 61.4754 5.95238C75.7612 14.5238 76.4754 30.2381 70.7612 44.5238C65.0469 60.2381 48.6183 77.381 37.1897 85.2381Z";
// 위에 한 겹 더 얹는 안쪽 광택
const PETAL_INNER =
  "M37.1897 83.0953C26.4754 75.9524 10.0469 59.5238 5.04687 41.6667C0.0468671 25.9524 5.04687 11.6667 17.904 6.66668C30.7612 1.66668 47.904 1.66668 60.0469 8.80953C72.1897 16.6667 72.904 30.9524 67.904 43.8095C62.1897 59.5238 47.904 75.9524 37.1897 83.0953Z";

// 꽃잎 한 장을 그리는 상자(200 기준): 꽃잎 상자 + 그림자 여백(좌·우·위). 아래 끝 = 꽃 중심.
// 꽃잎(Petal)과 그림자(PetalShadow)가 같은 상자를 써서 정확히 겹친다.
export const BOX = {
  width: PETAL.width + SHADOW_PAD * 2,
  height: PETAL.height + SHADOW_PAD,
};

type PetalLayerProps = {
  /** 0 = 맨 위 꽃잎, 시계방향으로 1~4 */
  index: number;
  /** 전체 진행도(0~1). 모든 꽃잎이 같은 값을 보고 자기 몫만 계산한다. */
  progress: SharedValue<number>;
  /** 클리커 한 변(px) */
  size: number;
  idPrefix: string;
};

/**
 * 꽃잎 1장.
 *
 * 왜 SVG 마스크(ClipPath)가 아니라 View로 자르나:
 * Android의 react-native-svg는 ClipPath 안의 값을 애니메이션으로 바꿔도 화면을 다시 그리지 않는다.
 * (그래서 첫 진입 때 꽃잎이 안 보이다가, 다른 이유로 다시 그려질 때야 나타났다.)
 * 대신 꽃잎 그림(SVG)은 한 번만 그려 두고, 그 위에 덮은 "창문" View를 움직여 보이는 부분만 바꾼다.
 *
 * 창문 만드는 법 (transform만 써서 레이아웃 계산 없이 UI 스레드에서 끝난다):
 * - 창문(overflow: hidden)을 아래로 (전체 − 보일 높이)만큼 내리고
 * - 안의 그림은 같은 만큼 위로 올려 제자리에 둔다.
 * → 그림은 가만히 있고, 꽃잎 뿌리(아래)부터 보일 높이만큼만 드러난다.
 *
 * 꽃잎 상자를 72° × index만큼 꽃 중심(상자 아래 가운데) 기준으로 돌려서, 화면에서는 늘 "뿌리 → 끝"으로 찬다.
 */
function PetalLayer({ index, progress, size, idPrefix }: PetalLayerProps) {
  const scale = size / 200;
  const width = BOX.width * scale;
  const height = BOX.height * scale;
  const id = (name: string) => `${idPrefix}-fill${index}-${name}`;

  // 가려 둘 높이(px) = 상자 높이 − 보일 높이
  const hidden = useDerivedValue(() => {
    const fill = petalFill(progress.get(), index);
    return Math.max(height - maskHeight(fill) * scale, 0);
  });
  const windowStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: hidden.get() }],
  }));
  const contentStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: -hidden.get() }],
  }));

  return (
    <View
      pointerEvents="none"
      style={{
        position: "absolute",
        left: (CENTER.x - BOX.width / 2) * scale,
        top: (CENTER.y - BOX.height) * scale,
        width,
        height,
        transformOrigin: ["50%", "100%", 0],
        transform: [{ rotate: `${PETAL_ANGLE * index}deg` }],
      }}
    >
      <Animated.View
        style={[{ width, height, overflow: "hidden" }, windowStyle]}
      >
        <Animated.View style={contentStyle}>
          <Svg
            width={width}
            height={height}
            viewBox={`${-SHADOW_PAD} ${-SHADOW_PAD} ${BOX.width} ${BOX.height}`}
          >
            <Defs>
              {/* 꽃잎 색: 끝은 연분홍, 가운데는 크림, 뿌리는 베이지 */}
              <LinearGradient
                id={id("outer")}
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
                id={id("inner")}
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
            </Defs>

            <G>
              <Path d={PETAL_OUTER} fill={`url(#${id("outer")})`} />
              <Path d={PETAL_INNER} fill={`url(#${id("inner")})`} />
            </G>
          </Svg>
        </Animated.View>
      </Animated.View>
    </View>
  );
}

// 진행도는 SharedValue로 받으니, 탭할 때 부모가 다시 그려져도 꽃잎 SVG는 다시 그리지 않는다.
export default memo(PetalLayer);
