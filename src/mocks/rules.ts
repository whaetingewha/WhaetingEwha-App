import dayjs, { type Dayjs } from "dayjs";

import { BADGES, BADGE_TYPES, type BadgeType } from "@/constants/badges";

import clickerJson from "./data/clicker.json";
import nicknames from "./data/nicknames.json";
import notificationMessages from "./data/notification-messages.json";
import type { MockDb } from "./db";
import { scenario } from "./scenario";
import { dayKey, dayStart, toIso, weekStart } from "./time";

/**
 * 진짜 서버가 할 일을 흉내 내는 규칙들.
 * 타이머를 돌리지 않고, 요청이 올 때마다 "지난번 이후 시간이 얼마나 흘렀는지"로 계산한다.
 * 그래서 앱을 껐다 켜도 그 사이 일이 자연스럽게 반영된다.
 */

export const randomInt = (min: number, max: number) =>
  min + Math.floor(Math.random() * (max - min + 1));

export const randomNickname = () =>
  nicknames[randomInt(0, nicknames.length - 1)];

/* ───────── 주간 뱃지 ───────── */

/** 주가 바뀌었으면(월요일 아침 6시) 주간 값과 이번 주 뱃지를 비운다. 평생 횟수는 그대로. */
function rollWeek(db: MockDb, now: Dayjs) {
  const start = toIso(weekStart(now));
  if (db.badges.weekStart === start) return;
  db.badges.weekStart = start;
  db.badges.weekly = { clicks: 0, sent: 0, received: 0 };
  db.badges.earnedThisWeek = [];
}

/** 뱃지별 이번 주 값 */
export function weeklyValue(db: MockDb, badge: BadgeType): number {
  const { clicks, sent, received } = db.badges.weekly;
  switch (badge) {
    case "guardian":
      return clicks + sent + received;
    case "cheer":
      return sent;
    case "love":
      return received;
    case "support":
      return clicks;
    case "collector":
      return db.badges.earnedThisWeek.filter((e) => e.badge !== "collector")
        .length;
  }
}

/** 기준을 넘은 뱃지를 이번 주 받은 뱃지와 평생 횟수에 넣는다. 수집단은 다른 4개를 본 뒤 마지막에. */
function awardBadges(db: MockDb, now: Dayjs) {
  const order: BadgeType[] = [
    ...BADGE_TYPES.filter((b) => b !== "collector"),
    "collector",
  ];
  for (const badge of order) {
    const already = db.badges.earnedThisWeek.some((e) => e.badge === badge);
    if (already || weeklyValue(db, badge) < BADGES[badge].goal) continue;
    db.badges.earnedThisWeek.push({ badge, earnedAt: toIso(now) });
    db.badges.counts[badge] += 1;
  }
}

/** 주간 값을 올리고 뱃지를 확인한다. */
export function addWeekly(
  db: MockDb,
  key: "clicks" | "sent" | "received",
  amount: number,
  now = dayjs(),
) {
  rollWeek(db, now);
  db.badges.weekly[key] += amount;
  awardBadges(db, now);
}

/** 읽기 전에 주가 바뀌었는지만 맞춰 둔다. */
export function syncWeek(db: MockDb, now = dayjs()) {
  rollWeek(db, now);
}

/* ───────── 오늘 지수 ───────── */

/**
 * 오늘 지수를 지금 시각에 맞춘다.
 * - 아침 6시가 지나 날이 바뀌었으면 0부터 다시 (내 클릭도 0)
 * - 지난번 이후 흐른 시간만큼 다른 벗 클릭을 더한다(꽃이 다 피면 BLOOM_GOAL에서 멈춤)
 * - 지금 누르는 벗 수는 조금씩 오르내린다
 */
/** 꽃이 다 피는 오늘 지수 = 꽃잎 1장(1886) × 5장. 지수는 여기서 멈춘다. */
export const BLOOM_GOAL = clickerJson.petalGoal * 5;

export function syncClicker(db: MockDb, now = dayjs()) {
  const c = db.clicker;
  const today = dayKey(now);
  if (c.dayKey !== today) {
    c.dayKey = today;
    c.score = 0;
    c.myClicks = 0;
    c.updatedAt = toIso(dayStart(now));
  }

  const seconds = now.diff(dayjs(c.updatedAt), "second", true);
  const added = Math.floor(seconds * clickerJson.othersClicksPerSecond);
  if (added > 0) {
    c.score = Math.min(c.score + added, BLOOM_GOAL);
    // 더한 만큼만 시각을 옮겨서 소수점 아래가 버려지지 않게 한다.
    c.updatedAt = toIso(
      dayjs(c.updatedAt).add(
        added / clickerJson.othersClicksPerSecond,
        "second",
      ),
    );
  }

  const { min, max, maxStep } = clickerJson.activeClickers;
  const step = randomInt(-maxStep, maxStep);
  c.activeClickers = Math.min(max, Math.max(min, c.activeClickers + step));
}

/** 시연 스위치(scenario.nearBloom): 오늘 지수를 거의 다 핀 값으로 맞춘다. 앱을 켤 때 한 번 부른다. */
export function startNearBloom(db: MockDb, now = dayjs()) {
  syncClicker(db, now);
  db.clicker.score = Math.min(scenario.nearBloomScore, BLOOM_GOAL);
  db.clicker.updatedAt = toIso(now);
}

/** 오늘 함께 누른 벗 수. 지수를 한 사람이 평균 몇 번 누르는지로 나눠 어림한다. */
export function participants(db: MockDb): number {
  const c = db.clicker;
  const others = Math.round(c.score / clickerJson.clicksPerParticipant);
  return Math.max(others, c.myClicks > 0 ? 1 : 0, activeClickers(db));
}

export function activeClickers(db: MockDb): number {
  return scenario.noActiveClickers ? 0 : db.clicker.activeClickers;
}

/* ───────── 매일 도착하는 응원 ───────── */

/**
 * 그날 도착하는 응원 문구. 날짜만 같으면 늘 같은 문구다.
 * 알림 모듈(src/notifications)도 이 함수를 써서 알림 본문과 받은 응원 목록이 같게 한다.
 */
export function dailyMessageFor(key: string): string {
  const dayNumber = Math.floor(dayjs(key).valueOf() / 86_400_000);
  return notificationMessages[dayNumber % notificationMessages.length];
}

/**
 * 알림 시각이 지난 날마다 그날의 응원을 받은 응원에 넣는다.
 * (진짜 서버라면 매일 알림 시각에 랜덤 이화인에게 메시지를 보내는 일)
 */
export function deliverDailyMessages(db: MockDb, now = dayjs()) {
  const [hour, minute] = db.settings.notificationTime.split(":").map(Number);
  let day = dayjs(db.dailyDeliveredUntil).add(1, "day");

  while (!day.isAfter(now, "day")) {
    const arriveAt = day.hour(hour).minute(minute).second(0);
    if (arriveAt.isAfter(now)) break;

    const key = day.format("YYYY-MM-DD");
    db.received.unshift({
      id: `daily-${key}`,
      nickname: randomNickname(),
      body: dailyMessageFor(key),
      createdAt: toIso(arriveAt),
      myReactions: [],
    });
    db.dailyDeliveredUntil = key;
    addWeekly(db, "received", 1, arriveAt);
    day = day.add(1, "day");
  }
}
