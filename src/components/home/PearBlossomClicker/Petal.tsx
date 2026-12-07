import { ClipPath, Defs, G, Path, Rect } from "react-native-svg";
import Animated, {
  useAnimatedProps,
  type SharedValue,
} from "react-native-reanimated";

import { CENTER, PETAL, PETAL_ANGLE, maskHeight, petalFill } from "./geometry";

const AnimatedRect = Animated.createAnimatedComponent(Rect);

// Figma clicker/petal의 꽃잎 path (74.1×85.24, 아래 끝이 뿌리)
const PETAL_OUTER =
  "M37.1897 85.2381C25.7612 78.0952 7.90402 60.9524 2.18973 42.381C-3.52455 25.2381 2.18973 9.52381 16.4754 3.80952C29.3326 -1.90476 49.3326 -1.19048 61.4754 5.95238C75.7612 14.5238 76.4754 30.2381 70.7612 44.5238C65.0469 60.2381 48.6183 77.381 37.1897 85.2381Z";
// 위에 한 겹 더 얹는 안쪽 광택
const PETAL_INNER =
  "M37.1897 83.0953C26.4754 75.9524 10.0469 59.5238 5.04687 41.6667C0.0468671 25.9524 5.04687 11.6667 17.904 6.66668C30.7612 1.66668 47.904 1.66668 60.0469 8.80953C72.1897 16.6667 72.904 30.9524 67.904 43.8095C62.1897 59.5238 47.904 75.9524 37.1897 83.0953Z";

type PetalProps = {
  /** 0 = 맨 위 꽃잎, 시계방향으로 1~4 */
  index: number;
  /** 전체 진행도(0~1). 모든 꽃잎이 같은 값을 보고 자기 몫만 계산한다. */
  progress: SharedValue<number>;
  /** 꽃잎 그라데이션 id (PearBlossomClicker의 Defs에 있음) */
  gradientIds: { outer: string; inner: string };
  idPrefix: string;
};

/**
 * 꽃잎 1장.
 * 꽃잎 상자 좌표에서 사각형 마스크(ClipPath)를 아래(뿌리)부터 위(끝)로 키워 꽃잎을 채운다.
 * 그룹을 통째로 72° × index만큼 돌리기 때문에, 화면에서는 늘 "뿌리 → 끝" 방향으로 찬다.
 */
export default function Petal({
  index,
  progress,
  gradientIds,
  idPrefix,
}: PetalProps) {
  const clipId = `${idPrefix}-petal-clip-${index}`;

  // 매 프레임 UI 스레드에서 마스크 높이를 다시 계산한다(리렌더 없음).
  const maskProps = useAnimatedProps(() => {
    const height = maskHeight(petalFill(progress.get(), index));
    return { y: PETAL.height - height, height };
  });

  return (
    <G
      transform={`rotate(${PETAL_ANGLE * index} ${CENTER.x} ${CENTER.y}) translate(${PETAL.offset.x} ${PETAL.offset.y})`}
    >
      <Defs>
        <ClipPath id={clipId}>
          <AnimatedRect x={0} width={PETAL.width} animatedProps={maskProps} />
        </ClipPath>
      </Defs>
      <G clipPath={`url(#${clipId})`}>
        <Path d={PETAL_OUTER} fill={`url(#${gradientIds.outer})`} />
        <Path d={PETAL_INNER} fill={`url(#${gradientIds.inner})`} />
      </G>
    </G>
  );
}
