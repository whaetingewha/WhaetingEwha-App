import { useEffect, useRef, useState } from "react";
import { View } from "react-native";
import Svg, { Path, Text as SvgText } from "react-native-svg";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
} from "react-native-reanimated";

import {
  colors,
  duration,
  easing,
  spring,
  svgFontFamily,
} from "@/styles/theme";

const WIDTH = 80;
const HEIGHT = 72;
// 도장 가운데 (Figma tapBurst의 burst 모양 가운데)
const STAMP_CENTER = { x: 40, y: 36 };
// 숫자는 도장 밖으로 넘쳐도 그대로 보이게 넉넉한 폭에 그린다.
const NUMBER_BOX = { width: 240, height: 40 };
const FONT_SIZE = 20;
const STAMP = colors.bg.highlight; // coral/400

// Figma tapBurst 모양 그대로 (기운 도장 1 + 반짝이 2)
const BURST =
  "M39.7273 12.2901C42.5044 10.2 46.4708 10.8994 48.3655 13.8133L48.4427 13.932C49.5692 15.6644 51.5079 16.6953 53.5741 16.6604L53.7157 16.658C57.1909 16.5994 59.9888 19.4966 59.8089 22.9677L59.8016 23.1091C59.6946 25.1728 60.6572 27.1463 62.3492 28.3326L62.4652 28.4139C65.3112 30.4091 65.8717 34.3976 63.6859 37.1L63.5969 37.2101C62.2973 38.8168 61.9161 40.9792 62.5877 42.9335L62.6337 43.0674C63.7634 46.3544 61.8725 49.9106 58.5158 50.8122L58.379 50.8489C56.3832 51.3849 54.8038 52.9102 54.1984 54.886L54.157 55.0214C53.1388 58.3447 49.5188 60.1103 46.2732 58.8666L46.1409 58.8159C44.2113 58.0765 42.0369 58.3821 40.3859 59.6247L40.2727 59.7099C37.4956 61.8 33.5292 61.1006 31.6345 58.1867L31.5573 58.068C30.4308 56.3356 28.4921 55.3047 26.4259 55.3396L26.2843 55.342C22.8091 55.4006 20.0112 52.5034 20.1911 49.0323L20.1984 48.8909C20.3054 46.8272 19.3429 44.8537 17.6508 43.6674L17.5348 43.5861C14.6888 41.5909 14.1283 37.6024 16.3141 34.9L16.4031 34.7899C17.7027 33.1832 18.084 31.0208 17.4123 29.0665L17.3663 28.9326C16.2366 25.6456 18.1275 22.0894 21.4843 21.1878L21.621 21.1511C23.6168 20.6151 25.1962 19.0898 25.8016 17.114L25.8431 16.9786C26.8612 13.6553 30.4812 11.8897 33.7268 13.1334L33.8591 13.1841C35.7887 13.9235 37.9631 13.6179 39.6141 12.3753L39.7273 12.2901Z";
/** 네 갈래 반짝이 모양. 로그인 화면 장식(LoginDecoration)도 같이 쓴다. */
export const SPARKLE_BIG =
  "M68.0614 4.55463C68.3823 3.68114 69.6177 3.68114 69.9386 4.55463L70.7214 6.68488C70.8226 6.96033 71.0397 7.17743 71.3151 7.27864L73.4454 8.06136C74.3189 8.3823 74.3189 9.6177 73.4454 9.93864L71.3151 10.7214C71.0397 10.8226 70.8226 11.0397 70.7214 11.3151L69.9386 13.4454C69.6177 14.3189 68.3823 14.3189 68.0614 13.4454L67.2786 11.3151C67.1774 11.0397 66.9603 10.8226 66.6849 10.7214L64.5546 9.93864C63.6811 9.6177 63.6811 8.3823 64.5546 8.06136L66.6849 7.27864C66.9603 7.17743 67.1774 6.96033 67.2786 6.68488L68.0614 4.55463Z";
const SPARKLE_SMALL =
  "M9.56136 56.5546C9.8823 55.6811 11.1177 55.6811 11.4386 56.5546L11.5496 56.8566C11.6508 57.1321 11.8679 57.3492 12.1434 57.4504L12.4454 57.5614C13.3189 57.8823 13.3189 59.1177 12.4454 59.4386L12.1434 59.5496C11.8679 59.6508 11.6508 59.8679 11.5496 60.1434L11.4386 60.4454C11.1177 61.3189 9.8823 61.3189 9.56136 60.4454L9.45039 60.1434C9.34918 59.8679 9.13209 59.6508 8.85663 59.5496L8.55463 59.4386C7.68114 59.1177 7.68114 57.8823 8.55463 57.5614L8.85663 57.4504C9.13209 57.3492 9.34918 57.1321 9.45039 56.8566L9.56136 56.5546Z";

type TapBurstProps = {
  /**
   * 콤보 숫자(연속으로 누른 횟수). 0이면 숨긴다.
   * 0 → 1: 나타남, 숫자가 오름: 도장이 통 튐, 다시 0: 위로 뜨며 사라짐.
   * "2초 동안 안 누르면 0으로" 같은 타이머는 쓰는 쪽(홈)이 맡는다.
   */
  count: number;
};

/**
 * 탭 콤보 숫자 (Figma: tapBurst, 80×72)
 * 기운 coral 도장 위에 흰 숫자. 숫자가 커져 도장 밖으로 넘쳐도 자르지 않고,
 * 흰 바탕에서도 보이도록 숫자에 같은 coral 테두리를 두른다.
 * 위치(꽃 오른쪽 위)는 쓰는 쪽이 정한다. 터치는 받지 않는다.
 */
export default function TapBurst({ count }: TapBurstProps) {
  // 사라지는 동안에도 마지막 숫자를 보여주려고 따로 들고 있는다(0이 보이지 않게).
  const [shownCount, setShownCount] = useState(count);
  if (count > 0 && count !== shownCount) setShownCount(count);
  const previous = useRef(count);

  const opacity = useSharedValue(count > 0 ? 1 : 0);
  const scale = useSharedValue(1);
  const lift = useSharedValue(0);

  useEffect(() => {
    const before = previous.current;
    previous.current = count;
    if (count === before) return;

    if (count > 0) {
      if (before <= 0) {
        // 나타남: 0.6 → 1배
        lift.set(0);
        opacity.set(withTiming(1, { duration: duration.fast }));
        scale.set(0.6);
        scale.set(withSpring(1, spring));
      } else {
        // 숫자가 오를 때마다 1 → 1.15 → 1
        scale.set(
          withSequence(
            withTiming(1.15, { duration: duration.fast / 2 }),
            withSpring(1, spring),
          ),
        );
      }
      return;
    }

    // 사라짐: 위로 8px 뜨며 흐려짐
    const timing = {
      duration: duration.normal,
      easing: Easing.bezier(...easing.standard),
    };
    lift.set(withTiming(-8, timing));
    opacity.set(withTiming(0, timing));
  }, [count, lift, opacity, scale]);

  const style = useAnimatedStyle(() => ({
    opacity: opacity.get(),
    transform: [{ translateY: lift.get() }, { scale: scale.get() }],
  }));

  return (
    <Animated.View
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[{ width: WIDTH, height: HEIGHT, overflow: "visible" }, style]}
    >
      <Svg width={WIDTH} height={HEIGHT} viewBox={`0 0 ${WIDTH} ${HEIGHT}`}>
        <Path d={BURST} fill={STAMP} />
        <Path d={SPARKLE_BIG} fill={STAMP} />
        <Path d={SPARKLE_SMALL} fill={STAMP} />
      </Svg>

      {/* 숫자: 도장 가운데에 맞추고 시계방향으로 10° 기울인다. */}
      <View
        style={{
          position: "absolute",
          left: STAMP_CENTER.x - NUMBER_BOX.width / 2,
          top: STAMP_CENTER.y - NUMBER_BOX.height / 2,
          width: NUMBER_BOX.width,
          height: NUMBER_BOX.height,
          transform: [{ rotate: "10deg" }],
        }}
      >
        <Svg width={NUMBER_BOX.width} height={NUMBER_BOX.height}>
          {/* 1) coral 테두리를 먼저 굵게 그리고 */}
          <SvgText
            x={NUMBER_BOX.width / 2}
            y={NUMBER_BOX.height / 2 + FONT_SIZE * 0.36}
            textAnchor="middle"
            fontFamily={svgFontFamily.bold}
            fontSize={FONT_SIZE}
            letterSpacing={-0.2}
            fill={STAMP}
            stroke={STAMP}
            strokeWidth={5}
            strokeLinejoin="round"
          >
            {shownCount}
          </SvgText>
          {/* 2) 그 위에 흰 숫자를 얹는다. */}
          <SvgText
            x={NUMBER_BOX.width / 2}
            y={NUMBER_BOX.height / 2 + FONT_SIZE * 0.36}
            textAnchor="middle"
            fontFamily={svgFontFamily.bold}
            fontSize={FONT_SIZE}
            letterSpacing={-0.2}
            fill={colors.text.inverse}
          >
            {shownCount}
          </SvgText>
        </Svg>
      </View>
    </Animated.View>
  );
}
