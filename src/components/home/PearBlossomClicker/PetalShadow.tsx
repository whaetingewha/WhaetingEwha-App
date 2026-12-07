import { memo } from "react";
import { View } from "react-native";
import Svg, {
  ClipPath,
  Defs,
  FeComposite,
  FeFlood,
  FeGaussianBlur,
  FeOffset,
  Filter,
  G,
  Path,
  Rect,
} from "react-native-svg";

import {
  CENTER,
  PETAL,
  PETAL_ANGLE,
  SHADOW,
  SHADOW_PAD,
  maskHeight,
} from "./geometry";
import { BOX, PETAL_OUTER } from "./Petal";

type PetalShadowProps = {
  /** 0 = 맨 위 꽃잎, 시계방향으로 1~4 */
  index: number;
  /** 이 꽃잎이 찬 정도(0~1). 애니메이션 값이 아니라 목표값이다. */
  fill: number;
  /** 클리커 한 변(px) */
  size: number;
  idPrefix: string;
};

/**
 * 꽃잎 1장의 그림자. 꽃잎(Petal.tsx)보다 아래에 깐다.
 *
 * 꽃잎이 찬 만큼 잘라 낸 모양에 그림자를 씌워서, 차오르는 끝(잘린 선)에도 그림자가 진다.
 * (꽃잎처럼 View 창문으로 자르면 그림자까지 잘려서 끝에서 그림자가 끊긴다.)
 *
 * Android에서는 ClipPath 값을 애니메이션으로 바꾸면 다시 그리지 않으므로,
 * 애니메이션 없이 찬 정도가 바뀔 때마다 key를 바꿔 SVG를 새로 그린다.
 * 진행도는 서버 값이 올 때만 바뀌어서 자주 다시 그리지 않는다.
 * 꽃잎이 400ms 동안 통통하게 차는 동안 그림자는 먼저 목표 높이에 가 있지만, 차이가 작아 눈에 띄지 않는다.
 */
function PetalShadow({ index, fill, size, idPrefix }: PetalShadowProps) {
  if (fill <= 0) return null;

  const scale = size / 200;
  const width = BOX.width * scale;
  const height = BOX.height * scale;
  const id = (name: string) => `${idPrefix}-shadow${index}-${name}`;

  // 보일 높이(꽃잎 상자 좌표). 상자 아래 끝(y = PETAL.height)이 꽃 중심.
  const visible = fill >= 1 ? PETAL.height + SHADOW_PAD : maskHeight(fill);
  const clipKey = visible.toFixed(2);

  // 그림자는 꽃잎과 함께 돌아가므로, 화면에서 늘 아래로 지도록 방향을 반대로 돌려 둔다.
  const angle = (PETAL_ANGLE * index * Math.PI) / 180;
  const dx = SHADOW.dy * Math.sin(angle);
  const dy = SHADOW.dy * Math.cos(angle);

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
      <Svg
        key={clipKey}
        width={width}
        height={height}
        viewBox={`${-SHADOW_PAD} ${-SHADOW_PAD} ${BOX.width} ${BOX.height}`}
      >
        <Defs>
          <ClipPath id={id("clip")}>
            <Rect
              x={-SHADOW_PAD}
              y={PETAL.height - visible}
              width={BOX.width}
              height={visible}
            />
          </ClipPath>
          {/*
            그림자만 그리는 필터(FeDropShadow에서 원본을 겹치는 단계만 뺐다). 꽃잎 자체는 Petal이 그린다.
            영역은 상자 전체로 못 박는다(기본값은 그림 크기 기준이라 잘릴 수 있음).
          */}
          <Filter
            id={id("filter")}
            filterUnits="userSpaceOnUse"
            x={-SHADOW_PAD}
            y={-SHADOW_PAD}
            width={BOX.width}
            height={BOX.height}
          >
            <FeGaussianBlur
              in="SourceAlpha"
              stdDeviation={SHADOW.stdDeviation}
            />
            <FeOffset dx={dx} dy={dy} result="offsetblur" />
            <FeFlood floodColor={SHADOW.color} floodOpacity={SHADOW.opacity} />
            <FeComposite in2="offsetblur" operator="in" />
          </Filter>
        </Defs>
        <G filter={`url(#${id("filter")})`}>
          <G clipPath={`url(#${id("clip")})`}>
            <Path d={PETAL_OUTER} fill="#000000" />
          </G>
        </G>
      </Svg>
    </View>
  );
}

export default memo(PetalShadow);
