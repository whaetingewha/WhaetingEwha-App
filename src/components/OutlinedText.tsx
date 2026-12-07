import type { ReactNode } from "react";
import {
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type TextStyle,
} from "react-native";

// 밑판 글자를 비켜 까는 네 방향(대각선)
const DIRECTIONS = [
  [-1, -1],
  [1, -1],
  [-1, 1],
  [1, 1],
] as const;

type OutlinedTextProps = {
  /** 글자. 굵기를 나누려면 안에 Text를 중첩해도 된다(밑판에도 그대로 들어간다). */
  children: ReactNode;
  /** 글자 색 */
  color: string;
  /** 테두리 색 */
  outlineColor: string;
  /** 밑판을 대각선으로 비켜 까는 거리(px). 클수록 테두리가 두껍다. */
  outlineOffset?: number;
  /** 밑판 그림자 번짐(textShadowRadius) */
  outlineBlur?: number;
  /** NativeWind 글자 스타일(text-caption 등). 밑판과 본 글자에 똑같이 들어간다. */
  className?: string;
  /** 글꼴·폭·정렬 등. 밑판과 본 글자에 똑같이 들어간다. color는 color prop으로. */
  style?: StyleProp<TextStyle>;
};

/**
 * 테두리 두른 글자 (SVG 없이 RN Text만 쓴다)
 * 테두리 색 글자 + 같은 색 textShadow를 대각선 네 방향으로 조금씩 비켜 깔고, 그 위에 본 글자를 얹는다.
 * textShadow는 글자당 그림자 하나라 한 겹이면 옅어서, 겹쳐 깔아 테두리처럼 진하게 만든다.
 * - SVG 글자(stroke)는 Android react-native-svg에서 글자 폭·간격을 잘못 재서 쓰지 않는다.
 * - Android가 글자 폭을 좁게 재서 뒷부분이 잘리지 않도록 한 줄로 그린다.
 *   길이가 바뀌는 글자는 style에 폭을 넉넉히 고정하고 textAlign: "center"로 두는 것을 권한다.
 * - 밑판은 화면 읽기에서 숨기고 본 글자만 읽힌다.
 */
export default function OutlinedText({
  children,
  color,
  outlineColor,
  outlineOffset = 1,
  outlineBlur = 2,
  className,
  style,
}: OutlinedTextProps) {
  const outline: TextStyle = {
    color: outlineColor,
    textShadowColor: outlineColor,
    textShadowRadius: outlineBlur,
    textShadowOffset: { width: 0, height: 0 },
  };

  return (
    <View pointerEvents="none">
      {/* 1) 테두리 밑판 네 장을 먼저 깔고 */}
      {DIRECTIONS.map(([x, y]) => (
        <Text
          key={`${x},${y}`}
          numberOfLines={1}
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
          className={className}
          style={[
            style,
            StyleSheet.absoluteFill,
            outline,
            {
              transform: [
                { translateX: x * outlineOffset },
                { translateY: y * outlineOffset },
              ],
            },
          ]}
        >
          {children}
        </Text>
      ))}
      {/* 2) 그 위에 본 글자를 얹는다. */}
      <Text numberOfLines={1} className={className} style={[style, { color }]}>
        {children}
      </Text>
    </View>
  );
}
