// 배꽃 클리커의 좌표 (Figma clicker/pear-blossom 200×200 기준)
// 화면에 그릴 때는 size / 200 배로 키운다(홈은 280).

/** Figma 기준 꽃 한 변 */
export const VIEWBOX = 200;
/** 꽃 중심 = 꽃잎 5장이 도는 기준점 */
export const CENTER = { x: 100, y: 100 };
export const PETAL_COUNT = 5;
/** 꽃잎 하나가 차지하는 각도 */
export const PETAL_ANGLE = 360 / PETAL_COUNT;

/**
 * 꽃잎 1장 (Figma clicker/petal 74.1×92.38). 맨 위 꽃잎(1번)의 위치를 기준으로 하고,
 * 나머지는 CENTER를 기준으로 72°씩 시계방향으로 돌린다.
 * - offset: 꽃잎 상자의 왼쪽 위 = (62.95, 7.62). 상자 아래 끝이 꽃 중심(100,100)이다.
 * - height: 꽃잎 상자 높이 = 꽃잎 끝에서 꽃 중심까지 거리
 * - root: 가운데(별·꽃술)에 가려지는 꽃잎 뿌리 길이. 원본 280px에서 25px → 200 기준 17.86.
 *         가려서 안 보이는 부분이라 진행도 계산에서 뺀다.
 */
export const PETAL = {
  offset: { x: 62.949, y: 7.619 },
  width: 74.102,
  height: 92.381,
  root: (25 * VIEWBOX) / 280,
};

/**
 * 클리커 그림자 (motion.ts shadows.clicker와 같은 값: #8C6B5C 32%, y 6, blur 18).
 * View의 boxShadow는 네모 그림자가 생겨서, 꽃 모양을 따라가는 drop-shadow 필터로 그린다(index.tsx). stdDeviation = blur ÷ 2
 */
export const SHADOW = {
  dy: 6,
  stdDeviation: 9,
  color: "#8C6B5C",
  opacity: 0.32,
};
/**
 * 꽃잎 둘레에 바짝 붙는 가장자리 그림자. 방향이 없어서(dy 0) 위로 자라는 꽃잎 끝에도 보인다.
 * 흰 배경 위 크림색 꽃잎의 윤곽을 살리는 용도.
 */
export const SHADOW_EDGE = {
  dy: 0,
  stdDeviation: 3,
  opacity: 0.3,
};
/** 그림자가 잘리지 않게 그림 바깥으로 남겨 두는 여백(200 기준). 흐림 3σ(27) + 거리(6)보다 넉넉하게 */
export const SHADOW_PAD = 36;

/** 가운데(별·꽃술) 상자의 왼쪽 위 */
export const CENTER_OFFSET = { x: 66.4286, y: 70.7311 };

/** 0~1 사이로 자른다. 애니메이션 중(UI 스레드)에도 쓰므로 worklet으로 둔다. */
export function clamp01(value: number) {
  "worklet";
  return Math.min(Math.max(value, 0), 1);
}

/**
 * 전체 진행도(0~1) → index번째 꽃잎이 찬 정도(0~1).
 * 예) 진행도 0.5 = 꽃잎 2.5장 → 0번·1번은 1, 2번은 0.5, 3번·4번은 0
 */
export function petalFill(progress: number, index: number) {
  "worklet";
  return clamp01(progress * PETAL_COUNT - index);
}

/**
 * 꽃잎이 찬 정도(0~1) → 마스크 사각형 높이(꽃잎 상자 좌표).
 * 뿌리(root)는 가운데에 가려지므로, 조금이라도 찼으면 뿌리 + 나머지 × 찬 정도.
 * (Figma fill=50의 마스크 높이 55.12와 같은 값이 나온다.)
 */
export function maskHeight(fill: number) {
  "worklet";
  if (fill <= 0) return 0;
  return PETAL.root + fill * (PETAL.height - PETAL.root);
}

/** 지금 차고 있는 꽃잎 번호(0~4). 다 피었으면 마지막 꽃잎(4). */
export function currentPetalIndex(progress: number) {
  return Math.min(Math.floor(clamp01(progress) * PETAL_COUNT), PETAL_COUNT - 1);
}

/**
 * 오늘 지수 → 꽃 상태. 꽃잎 1장을 채우려면 petalGoal(1886)번, 꽃 전체는 petalGoal × 5(9430)번 눌러야 한다.
 * 홈은 꽃잎·꽃잎 숫자·다 핌 여부를 모두 이 값으로 그려서 서로 어긋나지 않게 한다.
 * 예) petalGoal 1886, score 2000 → petal 1(두 번째 꽃잎), petalScore 114, progress 2000 / 9430
 */
export function getBloomState(score: number, petalGoal: number) {
  const bloomGoal = petalGoal * PETAL_COUNT;
  const progress = clamp01(score / bloomGoal);
  const petal = currentPetalIndex(progress);
  return {
    /** 꽃 전체 진행도 0~1. 꽃잎 5장이 고르게 나눠 가진다. */
    progress,
    /** 지금 차는 꽃잎 번호(0~4) */
    petal,
    /** 지금 꽃잎에 쌓인 수. 꽃잎마다 0부터 다시 센다. */
    petalScore: Math.min(Math.max(score - petal * petalGoal, 0), petalGoal),
    /** 꽃이 다 피었는지 */
    bloomed: score >= bloomGoal,
  };
}

/**
 * index번째 꽃잎의 중심선 위 한 점을 화면 좌표(px, 클리커 왼쪽 위 기준)로 돌려준다.
 * t = 0이면 꽃 중심, 1이면 꽃잎 끝. 홈 화면이 꽃잎 숫자·쪼꼬미 자리를 잡을 때 쓴다.
 */
export function getPetalPoint(index: number, t: number, size: number) {
  const angle = (PETAL_ANGLE * index * Math.PI) / 180;
  const distance = t * PETAL.height;
  // 맨 위(12시 방향)에서 시계방향으로 angle만큼 돈 방향
  const x = CENTER.x + distance * Math.sin(angle);
  const y = CENTER.y - distance * Math.cos(angle);
  const scale = size / VIEWBOX;
  return { x: x * scale, y: y * scale };
}
