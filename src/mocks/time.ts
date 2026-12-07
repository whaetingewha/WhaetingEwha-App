import type { Dayjs } from "dayjs";

/** 하루가 바뀌는 시각. 오늘 지수와 주간 뱃지 모두 아침 6시에 초기화된다. */
export const RESET_HOUR = 6;

/** ISO 문자열로 (+09:00 같은 시간대 포함) */
export const toIso = (d: Dayjs) => d.format();

/**
 * 오늘이 시작된 시각 (가장 최근의 아침 6시).
 * 새벽 3시면 어제 아침 6시가 "오늘"의 시작이다.
 */
export function dayStart(now: Dayjs): Dayjs {
  return now
    .subtract(RESET_HOUR, "hour")
    .startOf("day")
    .add(RESET_HOUR, "hour");
}

/** "오늘"을 나타내는 날짜 문자열 (아침 6시 기준). 예: "2026-12-07" */
export function dayKey(now: Dayjs): string {
  return dayStart(now).format("YYYY-MM-DD");
}

/** 이번 주가 시작된 시각 (가장 최근의 월요일 아침 6시) */
export function weekStart(now: Dayjs): Dayjs {
  const start = dayStart(now);
  // dayjs의 day()는 일요일 0 ~ 토요일 6. 월요일부터 며칠 지났는지로 바꾼다.
  const daysSinceMonday = (start.day() + 6) % 7;
  return start.subtract(daysSinceMonday, "day");
}
