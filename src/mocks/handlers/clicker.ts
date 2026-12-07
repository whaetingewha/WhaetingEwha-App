import dayjs from "dayjs";

import type { ClickerToday } from "@/apis/types";

import clickerJson from "../data/clicker.json";
import { getDb } from "../db";
import { badRequest, type Route } from "../http";
import { activeClickers, addWeekly, participants, syncClicker } from "../rules";
import { dayStart, toIso } from "../time";

/** 한 번에 보낼 수 있는 최대 클릭 수 (2초 동안 사람이 누를 수 있는 양보다 넉넉하게) */
const MAX_CLICKS_PER_REQUEST = 200;

function today(): ClickerToday {
  const db = getDb();
  return {
    score: db.clicker.score,
    goal: clickerJson.goal,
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
      db.clicker.score += count;
      db.clicker.myClicks += count;
      addWeekly(db, "clicks", count);
      return [200, today()];
    },
  },
];
