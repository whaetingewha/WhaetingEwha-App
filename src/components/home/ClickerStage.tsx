import { memo, useEffect } from "react";
import { Text, View } from "react-native";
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
import { duration, easing } from "@/styles/theme";

// Figma 홈 시안의 클리커 한 변. 안에 겹치는 것들의 위치를 이 크기 기준으로 잡고 size / 280 배로 줄이거나 키운다.
const DESIGN_SIZE = 280;
// 콤보 숫자 자리: 꽃 오른쪽 위 (Figma: 클리커 왼쪽 위에서 170, 44)
const BURST_POSITION = { x: 170, y: 44 };
// 꽃잎 숫자는 지금 차는 꽃잎 중심선의 이 지점(0 = 꽃 중심, 1 = 꽃잎 끝)에 둔다.
const COUNT_T = 0.65;
const COUNT_BOX = { width: 100, height: 16 };
// 쪼꼬미 벗
const MAX_MASCOTS = 10;
const MASCOT_SIZE = 24;
const MASCOT_HEIGHT = 26;
// 꽃잎 끝 둘레에서 돌아다니는 폭(좌우)과 두 줄 사이 높이 (Figma 기준)
const WANDER_HALF_WIDTH = 54;
const WANDER_ROW_OFFSET = 12;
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
 * - 꽃잎 숫자 "1028 / 1886": 지금 차는 꽃잎 위. 꽃잎이 넘어가면 다음 꽃잎으로 250ms 동안 옮겨 간다.
 * - 콤보 숫자(TapBurst): 꽃 오른쪽 위
 * - 쪼꼬미 벗: 지금 누르는 벗 수만큼(최대 10), 지금 차는 꽃잎 끝 둘레를 돌아다닌다.
 *   다 피면 꽃 아래 한 줄로 서고, 0명이면 숨긴다.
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

      {today && (
        <Mascots
          count={Math.min(today.activeClickers, MAX_MASCOTS)}
          petal={petal}
          bloomed={bloomed}
          size={size}
        />
      )}
    </View>
  );
}

type PetalCountProps = {
  score: number;
  goal: number;
  petal: number;
  size: number;
};

/** 꽃잎 숫자. 지금 숫자만 굵게(captionStrong), " / 1886"은 보통 굵기. 쉼표 없이 쓴다. */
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
      entering={FadeIn.duration(duration.normal)}
      exiting={FadeOut.duration(duration.normal)}
      style={[
        {
          position: "absolute",
          left: 0,
          top: 0,
          width: COUNT_BOX.width,
          height: COUNT_BOX.height,
          alignItems: "center",
        },
        style,
      ]}
    >
      <Text
        className="text-captionStrong text-primary"
        accessibilityLabel={`오늘 ${goal}번 중 ${score}번 피웠어요`}
      >
        {score}
        <Text className="text-caption text-primary"> / {goal}</Text>
      </Text>
    </Animated.View>
  );
});

type MascotsProps = {
  count: number;
  petal: number;
  bloomed: boolean;
  size: number;
};

const Mascots = memo(function Mascots({
  count,
  petal,
  bloomed,
  size,
}: MascotsProps) {
  const scale = size / DESIGN_SIZE;
  const tip = getPetalPoint(petal, 1, size);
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
        let y: number;
        if (bloomed) {
          // 꽃 아래 한 줄, 가운데 정렬. 제자리에서 조금씩만 움직인다.
          const x =
            size / 2 -
            ((count - 1) * lineGap) / 2 +
            index * lineGap -
            MASCOT_SIZE / 2;
          minX = x - 4;
          maxX = x + 4;
          y = LINE_TOP * scale + (index % 2 === 1 ? LINE_ZIGZAG : 0);
        } else {
          // 지금 차는 꽃잎 끝 둘레, 두 줄로 엇갈려 돌아다닌다.
          const half = WANDER_HALF_WIDTH * scale;
          minX = Math.max(tip.x - half - MASCOT_SIZE / 2, -MASCOT_SIZE);
          maxX = Math.min(tip.x + half - MASCOT_SIZE / 2, size);
          const row = index % 2 === 0 ? -WANDER_ROW_OFFSET : WANDER_ROW_OFFSET;
          y = tip.y - MASCOT_HEIGHT / 2 + row * scale;
        }

        return (
          <WanderingMascot
            key={index}
            color={color}
            expression={expression}
            minX={minX}
            maxX={maxX}
            y={y}
          />
        );
      })}
    </>
  );
});
