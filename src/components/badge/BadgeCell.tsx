import { Text, View } from "react-native";

import { BADGES, type BadgeType } from "@/constants/badges";

import Laurel from "../../../assets/svgs/badges/laurel.svg";
import BadgeCount from "./BadgeCount";

const IMAGE_SIZE = 80;

type BadgeCellProps =
  | {
      /** 이번 주까지 한 번이라도 받은 뱃지 */
      type: "earned";
      badge: BadgeType;
      /** 받은 횟수. 2번부터 "×N" 칩이 붙는다. */
      count: number;
    }
  | {
      /** 아직 못 받은 뱃지 */
      type: "locked";
      badge: BadgeType;
    }
  | {
      /** 지금까지 모은 뱃지 수 (월계수) */
      type: "total";
      total: number;
    };

/**
 * 뱃지 바텀시트의 한 칸 (Figma: badge/cell)
 * 너비 106. 위에 80px 그림, 아래에 이름(body2Strong)과 달성 기준(caption 두 줄).
 */
export default function BadgeCell(props: BadgeCellProps) {
  return (
    <View className="w-[106px] items-center gap-2">
      <View style={{ width: IMAGE_SIZE, height: IMAGE_SIZE }}>
        <CellImage {...props} />
      </View>
      <View className="w-full items-center gap-0.5">
        {/* total 칸은 이름이 없지만, 다른 칸과 기준 문구 높이를 맞추려고 한 줄을 비워 둔다. */}
        <Text className="text-center text-body2Strong text-primary">
          {props.type === "total" ? " " : BADGES[props.badge].name}
        </Text>
        <Text className="text-center text-caption text-secondary">
          {props.type === "total"
            ? "달성 기준은\n1주일이에요"
            : BADGES[props.badge].criteria}
        </Text>
      </View>
    </View>
  );
}

function CellImage(props: BadgeCellProps) {
  if (props.type === "total") {
    return (
      <View
        accessible
        accessibilityLabel={`모은 뱃지 ${props.total}개`}
        className="items-center"
        style={{ width: IMAGE_SIZE, height: IMAGE_SIZE }}
      >
        {/* 월계수는 글자 뒤에 깔고 16 아래로 내린다 (Figma 위치 그대로). */}
        <View style={{ position: "absolute", top: 16, left: 0 }}>
          <Laurel width={IMAGE_SIZE} height={IMAGE_SIZE} />
        </View>
        <Text className="mt-3 text-caption text-secondary">모은 뱃지</Text>
        <View className="flex-row items-end gap-0.5">
          <Text className="text-display text-brand">{props.total}</Text>
          <Text className="mb-[3px] text-body1Strong text-brand">개</Text>
        </View>
      </View>
    );
  }

  const { Earned, Locked } = BADGES[props.badge];

  if (props.type === "locked") {
    return <Locked width={IMAGE_SIZE} height={IMAGE_SIZE} />;
  }

  return (
    <>
      <Earned width={IMAGE_SIZE} height={IMAGE_SIZE} />
      {/* 칩은 그림 오른쪽 아래에 걸친다 (Figma: x56, y60). */}
      <BadgeCount count={props.count} className="absolute left-14 top-[60px]" />
    </>
  );
}
