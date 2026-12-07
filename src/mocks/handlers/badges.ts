import dayjs from "dayjs";

import type { Badges } from "@/apis/types";

import { getDb } from "../db";
import type { Route } from "../http";
import { deliverDailyMessages, syncWeek } from "../rules";
import { toIso } from "../time";

export const badgeRoutes: Route[] = [
  {
    method: "get",
    path: "/badges",
    handler: () => {
      const db = getDb();
      syncWeek(db);
      // 받은 응원 수(사랑단)가 맞도록 오늘 도착할 응원도 먼저 넣는다.
      deliverDailyMessages(db);
      const { weekStart, weekly, earnedThisWeek, counts } = db.badges;
      const badges: Badges = {
        weekStart,
        weekEnd: toIso(dayjs(weekStart).add(7, "day")),
        weekly: { ...weekly },
        earnedThisWeek: earnedThisWeek.map((e) => ({ ...e })),
        counts: { ...counts },
      };
      return [200, badges];
    },
  },
];
