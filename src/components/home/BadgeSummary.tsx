import { memo } from "react";
import { Pressable, Text, View } from "react-native";

import type { Badges } from "@/apis/types";
import BadgeProgress from "@/components/badge/BadgeProgress";
import TextButton from "@/components/button/TextButton";
import { BADGE_TYPES } from "@/constants/badges";
import { getWeeklyProgress } from "@/utils/badges";
import { formatRemaining } from "@/utils/date";

type BadgeSummaryProps = {
  /** useGetBadges의 data. 불러오는 중이면 undefined(칸은 회색, 남은 시간은 비움). */
  badges: Badges | undefined;
  /** 뱃지 칸 한 변(px). 화면 너비에 맞춰 홈이 정한다(390 기준 56). */
  badgeSize: number;
  /** 지금 시각(ms). 남은 시간 계산용 */
  now: number;
  /** "전체 보기"나 뱃지 줄을 누르면 (바텀시트 열기) */
  onOpenAll: () => void;
};

/**
 * 홈 위쪽 "나의 뱃지" 영역 (Figma badgeHeader + badgeRow)
 * 화면 너비의 87%(390 기준 340)를 쓰고, 뱃지 5칸은 양 끝에 맞춰 고르게 띄운다.
 */
function BadgeSummary({
  badges,
  badgeSize,
  now,
  onOpenAll,
}: BadgeSummaryProps) {
  const progress = badges ? getWeeklyProgress(badges) : undefined;

  return (
    <View className="w-[87%] self-center">
      <View className="h-11 flex-row items-center gap-1">
        <Text className="text-body1Strong text-primary">나의 뱃지</Text>
        <TextButton
          label="전체 보기"
          tone="neutral"
          chevron
          onPress={onOpenAll}
        />
        <View className="flex-1" />
        {badges && (
          <Text className="text-caption text-secondary">
            {formatRemaining(badges.weekEnd, now)}
          </Text>
        )}
      </View>

      <Pressable
        onPress={onOpenAll}
        accessibilityRole="button"
        accessibilityHint="뱃지 전체 보기를 열어요"
        className="mt-2 flex-row justify-between"
      >
        {BADGE_TYPES.map((badge) => (
          <BadgeProgress
            key={badge}
            badge={badge}
            progress={progress?.[badge] ?? 0}
            size={badgeSize}
          />
        ))}
      </Pressable>
    </View>
  );
}

// 탭할 때마다 홈이 다시 그려져도 뱃지 SVG 10장은 다시 그리지 않는다.
export default memo(BadgeSummary);
