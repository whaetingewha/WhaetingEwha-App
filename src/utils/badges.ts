import type { Badges } from "@/apis/types";
import { BADGES, BADGE_TYPES, type BadgeType } from "@/constants/badges";

/**
 * 이번 주 값 → 뱃지별 진행도(0~1). 홈 뱃지 칸이 아래에서부터 이만큼 찬다.
 * - 수호단: 클릭 + 보낸 응원 + 받은 응원
 * - 응원단: 보낸 응원 / 사랑단: 받은 응원 / 지지단: 클릭
 * - 수집단: 이번 주 받은 뱃지 중 수집단을 뺀 개수(4개면 다 참)
 * 뱃지를 주는 판단은 서버(목 어댑터)가 한다. 여기서는 보여주기만 한다.
 */
export function getWeeklyProgress(badges: Badges): Record<BadgeType, number> {
  const { clicks, sent, received } = badges.weekly;
  const otherEarned = new Set(
    badges.earnedThisWeek
      .map((item) => item.badge)
      .filter((badge) => badge !== "collector"),
  ).size;

  const values: Record<BadgeType, number> = {
    guardian: clicks + sent + received,
    cheer: sent,
    love: received,
    support: clicks,
    collector: otherEarned,
  };

  return Object.fromEntries(
    BADGE_TYPES.map((badge) => [
      badge,
      Math.min(values[badge] / BADGES[badge].goal, 1),
    ]),
  ) as Record<BadgeType, number>;
}

/** 지금까지 모은 뱃지 수 (바텀시트 월계수 칸). 같은 뱃지를 여러 번 받으면 그만큼 센다. */
export function getTotalBadgeCount(badges: Badges): number {
  return BADGE_TYPES.reduce((sum, badge) => sum + badges.counts[badge], 0);
}
