import AsyncStorage from "@react-native-async-storage/async-storage";
import dayjs from "dayjs";

import type { Account, Settings } from "@/apis/types";
import type { BadgeType } from "@/constants/badges";
import type { ReactionType } from "@/constants/reactions";

import accountJson from "./data/account.json";
import badgesJson from "./data/badges.json";
import clickerJson from "./data/clicker.json";
import receivedJson from "./data/received-messages.json";
import sentJson from "./data/sent-messages.json";
import settingsJson from "./data/settings.json";
import { dayKey, toIso, weekStart } from "./time";

/**
 * 목 서버의 저장소. 진짜 서버라면 DB에 있을 값들이다.
 * JSON 파일은 "처음 값"으로만 쓰고, 바뀐 값은 AsyncStorage에 통째로 저장해서
 * 앱을 껐다 켜도 보낸 메시지·반응·클릭이 남아 있게 한다.
 */

const STORAGE_KEY = "mock:db:v1";

export type ReceivedRecord = {
  id: string;
  nickname: string;
  body: string;
  createdAt: string;
  myReactions: ReactionType[];
};

export type SentRecord = {
  id: string;
  body: string;
  createdAt: string;
  /** 이 시각이 지나면 "전달됨"이 된다 */
  deliverAt: string;
  /** 전달되면 몇 명에게 갔는지 */
  deliveredCount: number;
  /** 반응이 달리는 시각. 시각이 지난 것만 응답에 보인다. */
  reactionPlan: { type: ReactionType; at: string }[];
};

export type MockDb = {
  account: Account;
  /** 로그인 중인 토큰. 로그아웃하면 null */
  token: string | null;
  clicker: {
    /** 지금 값이 어느 날(아침 6시 기준) 것인지 */
    dayKey: string;
    /** 다른 벗 클릭 + 내 클릭을 합친 오늘 지수 */
    score: number;
    myClicks: number;
    /** 다른 벗 클릭을 마지막으로 더한 시각 */
    updatedAt: string;
    activeClickers: number;
  };
  received: ReceivedRecord[];
  /** 매일 알림 시각에 도착하는 응원을 어느 날까지 넣었는지 (dayKey) */
  dailyDeliveredUntil: string;
  sent: SentRecord[];
  badges: {
    /** 지금 값이 어느 주 것인지 (월요일 아침 6시 ISO) */
    weekStart: string;
    weekly: { clicks: number; sent: number; received: number };
    earnedThisWeek: { badge: BadgeType; earnedAt: string }[];
    counts: Record<BadgeType, number>;
  };
  settings: Settings;
  /** 새 id를 만들 때 쓰는 번호 */
  nextId: number;
};

/** JSON 파일로 처음 상태를 만든다. JSON의 "n분 전"을 지금 기준 실제 시각으로 바꾼다. */
function createSeed(): MockDb {
  const now = dayjs();
  const ago = (minutes: number) => now.subtract(minutes, "minute");

  return {
    account: accountJson,
    token: null,
    clicker: {
      dayKey: dayKey(now),
      score: clickerJson.initialScore,
      myClicks: clickerJson.initialMyClicks,
      updatedAt: toIso(now),
      activeClickers: clickerJson.activeClickers.initial,
    },
    received: receivedJson.map((m) => ({
      id: m.id,
      nickname: m.nickname,
      body: m.body,
      createdAt: toIso(ago(m.minutesAgo)),
      myReactions: m.myReactions as ReactionType[],
    })),
    dailyDeliveredUntil: dayKey(now),
    sent: sentJson.map((m) => {
      const createdAt = ago(m.minutesAgo);
      const deliverAt = createdAt.add(m.deliverAfterMinutes, "minute");
      return {
        id: m.id,
        body: m.body,
        createdAt: toIso(createdAt),
        deliverAt: toIso(deliverAt),
        deliveredCount: m.deliveredCount,
        // 처음부터 달려 있는 반응은 전달된 시각에 달린 것으로 친다.
        reactionPlan: m.reactions.flatMap((r) =>
          Array.from({ length: r.count }, () => ({
            type: r.type as ReactionType,
            at: toIso(deliverAt),
          })),
        ),
      };
    }),
    badges: {
      weekStart: toIso(weekStart(now)),
      weekly: { ...badgesJson.weekly },
      earnedThisWeek: (badgesJson.earnedThisWeek as BadgeType[]).map(
        (badge) => ({ badge, earnedAt: toIso(ago(60)) }),
      ),
      counts: { ...badgesJson.counts },
    },
    settings: { ...settingsJson },
    nextId: 1,
  };
}

let db: MockDb | null = null;

/** 저장된 DB를 읽는다. 없으면(첫 실행) JSON으로 만든다. */
export async function loadDb(): Promise<MockDb> {
  if (db) return db;
  const saved = await AsyncStorage.getItem(STORAGE_KEY);
  db = saved ? (JSON.parse(saved) as MockDb) : createSeed();
  return db;
}

/** 지금 DB를 저장한다. 값을 바꾼 요청 뒤에 부른다. */
export async function saveDb(): Promise<void> {
  if (db) await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(db));
}

/** 처음 상태로 되돌린다. (scenario.resetOnLaunch) */
export async function resetDb(): Promise<void> {
  db = createSeed();
  await saveDb();
}

/** 이미 읽어 둔 DB. 핸들러 안에서 쓴다(어댑터가 핸들러 전에 loadDb를 끝낸다). */
export function getDb(): MockDb {
  if (!db) throw new Error("loadDb()를 먼저 불러야 해요");
  return db;
}

/** 새 id */
export function newId(prefix: string): string {
  const d = getDb();
  return `${prefix}-new-${d.nextId++}`;
}
