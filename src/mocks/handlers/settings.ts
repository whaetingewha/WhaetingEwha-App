import type { Settings } from "@/apis/types";

import { getDb } from "../db";
import { badRequest, type Route } from "../http";

const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/;

export const settingRoutes: Route[] = [
  {
    method: "get",
    path: "/settings",
    handler: () => [200, { ...getDb().settings }],
  },
  {
    method: "patch",
    path: "/settings",
    handler: ({ body }) => {
      const db = getDb();
      const next: Settings = { ...db.settings };

      if ("notificationEnabled" in body) {
        if (typeof body.notificationEnabled !== "boolean") {
          throw badRequest("notificationEnabled는 true/false여야 해요");
        }
        next.notificationEnabled = body.notificationEnabled;
      }
      if ("notificationTime" in body) {
        if (
          typeof body.notificationTime !== "string" ||
          !TIME_PATTERN.test(body.notificationTime)
        ) {
          throw badRequest('notificationTime은 "HH:mm" 모양이어야 해요');
        }
        next.notificationTime = body.notificationTime;
      }

      db.settings = next;
      return [200, { ...next }];
    },
  },
];
