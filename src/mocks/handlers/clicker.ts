import dayjs from "dayjs";

import type { ClickerToday } from "@/apis/types";

import clickerJson from "../data/clicker.json";
import { getDb } from "../db";
import { badRequest, type Route } from "../http";
import {
  BLOOM_GOAL,
  activeClickers,
  addWeekly,
  participants,
  syncClicker,
} from "../rules";
import { dayStart, toIso } from "../time";

/** 한 번에 보낼 수 있는 최대 클릭 수 (2초 동안 사람이 누를 수 있는 양보다 넉넉하게) */
const MAX_CLICKS_PER_REQUEST = 200;

function today(): ClickerToday {
  const db = getDb();
  return {
    score: db.clicker.score,
    petalGoal: clickerJson.petalGoal,
    resetAt: toIso(dayStart(dayjs()).add(1, "day")),
    activeClickers: activeClickers(db),
    participants: participants(db),
    myClicks: db.clicker.myClicks,
  };
}

export const clickerRoutes: Route[] = [
  {
    method: "get",
    path: "/clicker/today",
    handler: () => {
      syncClicker(getDb());
      return [200, today()];
    },
  },
  {
    method: "post",
    path: "/clicker/clicks",
    handler: ({ body }) => {
      const count = body.count;
      if (
        typeof count !== "number" ||
        !Number.isInteger(count) ||
        count < 1 ||
        count > MAX_CLICKS_PER_REQUEST
      ) {
        throw badRequest(
          `count는 1~${MAX_CLICKS_PER_REQUEST} 사이 정수여야 해요`,
        );
      }
      const db = getDb();
      syncClicker(db);
      // 꽃이 다 피면 오늘 지수·내 클릭은 더 오르지 않는다(다 피기까지 남은 만큼만 더한다).
      // 뱃지(이번 주 배꽃 클릭)에는 누른 수를 전부 더한다.
      const accepted = Math.min(count, BLOOM_GOAL - db.clicker.score);
      if (accepted > 0) {
        db.clicker.score += accepted;
        db.clicker.myClicks += accepted;
      }
      addWeekly(db, "clicks", count);
      return [200, today()];
    },
  },
];
