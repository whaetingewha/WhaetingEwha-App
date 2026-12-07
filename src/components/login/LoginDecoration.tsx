import { StyleSheet, View } from "react-native";
import Svg, { Path } from "react-native-svg";

import Mascot, { type MiniColor } from "@/components/home/Mascot";
import { SPARKLE_BIG } from "@/components/home/TapBurst";
import { palette } from "@/styles/theme";

// Figma 시안(390×844) 기준 좌표. 화면 크기가 달라도 배치가 비슷하도록 %로 바꿔 쓴다.
const FRAME = { width: 390, height: 844 };
const at = (x: number, y: number) => ({
  left: `${(x / FRAME.width) * 100}%` as const,
  top: `${(y / FRAME.height) * 100}%` as const,
});

// 쪼꼬미 벗 6마리 (Figma: 벗/쪼꼬미). box = 기울인 뒤 차지하는 크기(Figma 값)
const MINIS: {
  x: number;
  y: number;
  size: number;
  box: { w: number; h: number };
  color: MiniColor;
  rotate: number;
}[] = [
  {
    x: 38,
    y: 88,
    size: 32,
    box: { w: 36.5, h: 38.8 },
    color: "mint",
    rotate: -8,
  },
  {
    x: 318,
    y: 120,
    size: 28,
    box: { w: 31.9, h: 33.9 },
    color: "coral",
    rotate: 8,
  },
  {
    x: 324,
    y: 309,
    size: 30,
    box: { w: 34.2, h: 36.4 },
    color: "yellowGreen",
    rotate: -8,
  },
  {
    x: 36,
    y: 301,
    size: 32,
    box: { w: 36.5, h: 38.8 },
    color: "blue",
    rotate: 8,
  },
  {
    x: 73,
    y: 502,
    size: 26,
    box: { w: 29.7, h: 31.5 },
    color: "cream",
    rotate: -8,
  },
  {
    x: 294,
    y: 543,
    size: 30,
    box: { w: 34.2, h: 36.4 },
    color: "coral",
    rotate: 8,
  },
];

// 반짝이 6개 (Figma: sparkle)
const SPARKLES = [
  { x: 92, y: 146, size: 18, color: palette.yellowGreen[300] },
  { x: 286, y: 98, size: 14, color: palette.coral[300] },
  { x: 344, y: 430, size: 12, color: palette.yellowGreen[300] },
  { x: 26, y: 438, size: 14, color: palette.coral[300] },
  { x: 334, y: 596, size: 16, color: palette.mint[300] },
  { x: 46, y: 592, size: 12, color: palette.mint[300] },
];

// 점 4개 (Figma: dot, 6px)
const DOTS = [
  { x: 124, y: 252, color: palette.mint[300] },
  { x: 268, y: 248, color: palette.coral[200] },
  { x: 96, y: 600, color: palette.yellowGreen[300] },
  { x: 258, y: 588, color: palette.blue[200] },
];

// SPARKLE_BIG 모양이 들어 있는 영역(TapBurst 좌표계 기준)
const SPARKLE_VIEWBOX = "63.9 3.9 10.2 10.2";

/**
 * 로그인 화면 뒤 장식 (Figma: Login - 기본 > decoration)
 * 쪼꼬미 벗·반짝이·점을 화면 전체에 흩어 둔다. 움직임은 없다(시안에 애니메이션 없음).
 * 그림 색이라 시맨틱 대신 palette 값을 그대로 쓴다(Figma 레이어 값).
 * 터치를 막지 않도록 pointerEvents="none".
 */
export default function LoginDecoration() {
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      {SPARKLES.map((s, i) => (
        <View key={`sparkle-${i}`} style={[styles.abs, at(s.x, s.y)]}>
          <Svg width={s.size} height={s.size} viewBox={SPARKLE_VIEWBOX}>
            <Path d={SPARKLE_BIG} fill={s.color} />
          </Svg>
        </View>
      ))}

      {DOTS.map((d, i) => (
        <View
          key={`dot-${i}`}
          style={[
            styles.abs,
            styles.dot,
            at(d.x, d.y),
            { backgroundColor: d.color },
          ]}
        />
      ))}

      {MINIS.map((m, i) => (
        <View
          key={`mini-${i}`}
          style={[
            styles.abs,
            styles.center,
            at(m.x, m.y),
            { width: m.box.w, height: m.box.h },
          ]}
        >
          <View style={{ transform: [{ rotate: `${m.rotate}deg` }] }}>
            <Mascot
              pose="mini"
              color={m.color}
              expression="smile"
              size={m.size}
            />
          </View>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  abs: { position: "absolute" },
  center: { alignItems: "center", justifyContent: "center" },
  dot: { width: 6, height: 6, borderRadius: 3 },
});
