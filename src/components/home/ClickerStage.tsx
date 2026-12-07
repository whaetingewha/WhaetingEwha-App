import { memo, useEffect } from "react";
import { View } from "react-native";
import Svg, { Text as SvgText, TSpan } from "react-native-svg";
import Animated, {
  Easing,
  FadeIn,
  FadeOut,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";

import type { ClickerToday } from "@/apis/types";
import { MINI_COLORS, type MiniExpression } from "@/components/home/Mascot";
import PearBlossomClicker, {
  currentPetalIndex,
  getPetalPoint,
} from "@/components/home/PearBlossomClicker";
import TapBurst from "@/components/home/TapBurst";
import WanderingMascot from "@/components/home/WanderingMascot";
import {
  colors,
  duration,
  easing,
  fontFamily,
  textStyles,
} from "@/styles/theme";

// Figma 홈 시안의 클리커 한 변. 안에 겹치는 것들의 위치를 이 크기 기준으로 잡고 size / 280 배로 줄이거나 키운다.
const DESIGN_SIZE = 280;
// 콤보 숫자 자리: 꽃 오른쪽 위 (Figma: 클리커 왼쪽 위에서 170, 44)
const BURST_POSITION = { x: 170, y: 44 };
// 꽃잎 숫자는 지금 차는 꽃잎 중심선의 이 지점(0 = 꽃 중심, 1 = 꽃잎 끝)에 둔다.
const COUNT_T = 0.65;
// 흰 테두리가 잘리지 않게 글자(약 64×16)보다 넉넉한 상자에 그린다.
const COUNT_BOX = { width: 120, height: 24 };
// 숫자에 두르는 흰 테두리 굵기(px). 선의 절반은 글자 안쪽이라 실제로 보이는 두께는 절반이다.
const COUNT_OUTLINE = 4;
// 쪼꼬미 벗
const MAX_MASCOTS = 10;
const MASCOT_SIZE = 24;
const MASCOT_HEIGHT = 27;
// 꽃잎 끝을 가운데로 한 네모 영역 안을 돌아다닌다. 가운데에서 좌우·위아래로 갈 수 있는 거리 (Figma 기준)
const WANDER_HALF_WIDTH = 72;
const WANDER_HALF_HEIGHT = 26;
// 클리커 상자 밖으로 나갈 수 있는 거리. 화면 좌우 끝, 위 문구, 아래 탭 바에 닿지 않게 막는다.
const WANDER_OVERFLOW = { side: 40, top: 14, bottom: 20 };
// 다 핀 순간: 꽃 아래 한 줄로 선다 (Figma: 꽃 아래 20, 간격 30, 한 칸씩 6 엇갈림)
const LINE_TOP = 300;
const LINE_GAP = 30;
const LINE_ZIGZAG = 6;

type ClickerStageProps = {
  /** useGetClickerToday의 data. 불러오는 중이면 undefined. */
  today: ClickerToday | undefined;
  /** 오늘 진행도 0~1 (서버 지수 ÷ 목표). 아직 안 보낸 내 탭은 넣지 않는다. */
  progress: number;
  /** 꽃이 다 피었는지 */
  bloomed: boolean;
  /** 클리커 한 변(px). 화면 크기에 맞춰 홈이 정한다. */
  size: number;
  /** 아직 안 보낸 내 탭 수 = 콤보 숫자 */
  combo: number;
  onTap: () => void;
};

/**
 * 홈 가운데 클리커 영역. size×size 상자 안에 배꽃을 두고, 그 위에 겹친다.
 * - 쪼꼬미 벗: 지금 누르는 벗 수만큼(최대 10), 지금 차는 꽃잎 끝 둘레를 돌아다닌다.
 *   다 피면 꽃 아래 한 줄로 서고, 0명이면 숨긴다.
 * - 꽃잎 숫자 "1028 / 1886": 지금 차는 꽃잎 위. 꽃잎이 넘어가면 다음 꽃잎으로 250ms 동안 옮겨 간다.
 *   쪼꼬미와 겹쳐도 읽히도록 흰 테두리를 두르고 쪼꼬미보다 위에 그린다.
 * - 콤보 숫자(TapBurst): 꽃 오른쪽 위, 맨 위
 * 쪼꼬미 줄은 상자 아래로 넘쳐 그려지니 홈이 아래에 자리를 남겨 둔다.
 */
export default function ClickerStage({
  today,
  progress,
  bloomed,
  size,
  combo,
  onTap,
}: ClickerStageProps) {
  const scale = size / DESIGN_SIZE;
  const petal = currentPetalIndex(progress);

  return (
    <View style={{ width: size, height: size }}>
      <PearBlossomClicker progress={progress} onTap={onTap} size={size} />

      {/* 쌓는 순서(아래 → 위): 꽃 → 쪼꼬미 → 꽃잎 숫자 → 콤보 숫자 */}
      {today && (
        <Mascots
          count={Math.min(today.activeClickers, MAX_MASCOTS)}
          petal={petal}
          bloomed={bloomed}
          size={size}
        />
      )}

      {today && !bloomed && (
        <PetalCount
          score={today.score}
          goal={today.goal}
          petal={petal}
          size={size}
        />
      )}

      <View
        pointerEvents="none"
        style={{
          position: "absolute",
          left: BURST_POSITION.x * scale,
          top: BURST_POSITION.y * scale,
        }}
      >
        <TapBurst count={combo} />
      </View>
    </View>
  );
}

type PetalCountProps = {
  score: number;
  goal: number;
  petal: number;
  size: number;
};

/**
 * 꽃잎 숫자 글자 한 벌. 지금 숫자만 굵게(captionStrong), " / 1886"은 보통 굵기(caption). 쉼표 없이 쓴다.
 * RN Text에는 글자 테두리가 없어서 SVG 글자로 그린다(콤보 숫자 TapBurst와 같은 방법).
 * outline이면 같은 글자를 흰 선으로 굵게 그려 테두리로 쓴다.
 */
function CountText({
  score,
  goal,
  outline = false,
}: {
  score: number;
  goal: number;
  outline?: boolean;
}) {
  const { fontSize } = textStyles.caption;
  const color = outline ? colors.bg.default : colors.text.primary;
  return (
    <SvgText
      x={COUNT_BOX.width / 2}
      y={COUNT_BOX.height / 2 + fontSize * 0.36}
      textAnchor="middle"
      fontSize={fontSize}
      fill={color}
      stroke={outline ? color : undefined}
      strokeWidth={outline ? COUNT_OUTLINE : undefined}
      strokeLinejoin="round"
    >
      <TSpan fontFamily={fontFamily.semibold}>{score}</TSpan>
      <TSpan fontFamily={fontFamily.regular}> / {goal}</TSpan>
    </SvgText>
  );
}

/** 꽃잎 숫자. 지금 차는 꽃잎 위에 놓이고, 흰 테두리를 둘러 쪼꼬미와 겹쳐도 읽힌다. */
const PetalCount = memo(function PetalCount({
  score,
  goal,
  petal,
  size,
}: PetalCountProps) {
  const point = getPetalPoint(petal, COUNT_T, size);
  const left = useSharedValue(point.x - COUNT_BOX.width / 2);
  const top = useSharedValue(point.y - COUNT_BOX.height / 2);

  useEffect(() => {
    const timing = {
      duration: duration.normal,
      easing: Easing.bezier(...easing.standard),
    };
    left.set(withTiming(point.x - COUNT_BOX.width / 2, timing));
    top.set(withTiming(point.y - COUNT_BOX.height / 2, timing));
  }, [point.x, point.y, left, top]);

  // left·top 대신 transform으로 옮긴다(레이아웃을 다시 계산하지 않아 가볍다).
  const style = useAnimatedStyle(() => ({
    transform: [{ translateX: left.get() }, { translateY: top.get() }],
  }));

  return (
    <Animated.View
      pointerEvents="none"
      accessible
      accessibilityRole="text"
      accessibilityLabel={`오늘 ${goal}번 중 ${score}번 피웠어요`}
      entering={FadeIn.duration(duration.normal)}
      exiting={FadeOut.duration(duration.normal)}
      style={[
        {
          position: "absolute",
          left: 0,
          top: 0,
          width: COUNT_BOX.width,
          height: COUNT_BOX.height,
        },
        style,
      ]}
    >
      <Svg width={COUNT_BOX.width} height={COUNT_BOX.height}>
        {/* 1) 흰 테두리를 먼저 굵게 그리고 */}
        <CountText score={score} goal={goal} outline />
        {/* 2) 그 위에 글자를 얹는다. */}
        <CountText score={score} goal={goal} />
      </Svg>
    </Animated.View>
  );
});

type MascotsProps = {
  count: number;
  petal: number;
  bloomed: boolean;
  size: number;
};

/**
 * 쪼꼬미가 돌아다니는 영역(쪼꼬미 왼쪽 위 좌표의 범위).
 * 꽃잎 끝을 가운데로 좌우 ±72, 위아래 ±26(Figma 기준)이고 클리커 크기에 맞춰 줄어든다.
 * - 좌우: 화면 밖으로 나가게 되면 폭은 그대로 두고 안쪽으로 민다.
 * - 위아래: 위 문구·아래 여백을 넘는 만큼만 잘라 낸다(꽃잎 끝에서 멀어지지 않게).
 */
function getWanderArea(petal: number, size: number) {
  const scale = size / DESIGN_SIZE;
  const tip = getPetalPoint(petal, 1, size);
  const halfWidth = WANDER_HALF_WIDTH * scale;
  const halfHeight = WANDER_HALF_HEIGHT * scale;

  const left = -WANDER_OVERFLOW.side * scale;
  const right = size + WANDER_OVERFLOW.side * scale - MASCOT_SIZE;
  let minX = tip.x - halfWidth - MASCOT_SIZE / 2;
  let maxX = tip.x + halfWidth - MASCOT_SIZE / 2;
  const shift = Math.max(left - minX, 0) + Math.min(right - maxX, 0);
  minX += shift;
  maxX += shift;

  const top = -WANDER_OVERFLOW.top * scale;
  const bottom = size + WANDER_OVERFLOW.bottom * scale - MASCOT_HEIGHT;
  const minY = Math.max(tip.y - halfHeight - MASCOT_HEIGHT / 2, top);
  const maxY = Math.min(tip.y + halfHeight - MASCOT_HEIGHT / 2, bottom);

  return { minX, maxX, minY, maxY };
}

const Mascots = memo(function Mascots({
  count,
  petal,
  bloomed,
  size,
}: MascotsProps) {
  const scale = size / DESIGN_SIZE;
  const wanderArea = getWanderArea(petal, size);
  const lineGap = Math.min(LINE_GAP * scale, (size + 40) / Math.max(count, 1));

  return (
    <>
      {Array.from({ length: count }, (_, index) => {
        // 색은 5가지를 돌려 쓰고, 세 마리 중 한 마리는 웃는 표정
        const color = MINI_COLORS[index % MINI_COLORS.length];
        const expression: MiniExpression =
          index % 3 === 1 ? "smile" : "default";

        let minX: number;
        let maxX: number;
        let minY: number;
        let maxY: number;
        if (bloomed) {
          // 꽃 아래 한 줄, 가운데 정렬. 제자리에서 좌우로 조금씩만 움직인다.
          const x =
            size / 2 -
            ((count - 1) * lineGap) / 2 +
            index * lineGap -
            MASCOT_SIZE / 2;
          minX = x - 4;
          maxX = x + 4;
          minY = LINE_TOP * scale + (index % 2 === 1 ? LINE_ZIGZAG : 0);
          maxY = minY;
        } else {
          // 지금 차는 꽃잎 끝을 가운데로 한 네모 영역. 모든 쪼꼬미가 같은 영역을 돌아다닌다.
          ({ minX, maxX, minY, maxY } = wanderArea);
        }

        return (
          <WanderingMascot
            key={index}
            color={color}
            expression={expression}
            minX={minX}
            maxX={maxX}
            minY={minY}
            maxY={maxY}
          />
        );
      })}
    </>
  );
});
