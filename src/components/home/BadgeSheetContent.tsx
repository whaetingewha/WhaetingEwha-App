import { View } from "react-native";

import { useGetBadges } from "@/apis/badges";
import BadgeCell from "@/components/badge/BadgeCell";
import { BADGE_TYPES } from "@/constants/badges";
import { getTotalBadgeCount } from "@/utils/badges";

/**
 * 뱃지 바텀시트 내용 (Figma badgeSheet/content)
 * 3열 2줄: 모은 뱃지 수(월계수) → 수호·응원·사랑·지지·수집.
 * 한 번이라도 받은 뱃지는 컬러 + 받은 횟수, 못 받은 뱃지는 회색.
 * 칸 너비는 106 고정이고, 칸 사이는 시트 너비에 맞춰 벌어진다(390 기준 16).
 *
 * 시트가 열려 있는 동안 뱃지가 바뀌어도 맞게 보이도록, 열 때 값을 넘기지 않고 여기서 직접 쿼리를 읽는다.
 */
export default function BadgeSheetContent() {
  const { data: badges } = useGetBadges();
  if (!badges) return null;

  const cells = [
    <BadgeCell key="total" type="total" total={getTotalBadgeCount(badges)} />,
    ...BADGE_TYPES.map((badge) =>
      badges.counts[badge] > 0 ? (
        <BadgeCell
          key={badge}
          type="earned"
          badge={badge}
          count={badges.counts[badge]}
        />
      ) : (
        <BadgeCell key={badge} type="locked" badge={badge} />
      ),
    ),
  ];

  return (
    <View className="gap-6">
      {[cells.slice(0, 3), cells.slice(3)].map((row, index) => (
        <View key={index} className="flex-row justify-between">
          {row}
        </View>
      ))}
    </View>
  );
}
