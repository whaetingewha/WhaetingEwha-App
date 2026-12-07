import dayjs from "dayjs";

import type { ReceivedMessage, SentMessage } from "@/apis/types";
import { REACTION_TYPES, type ReactionType } from "@/constants/reactions";

import filterWords from "../data/filter-words.json";
import { getDb, newId, type SentRecord } from "../db";
import { HttpError, badRequest, notFound, type Route } from "../http";
import { addWeekly, deliverDailyMessages, randomInt } from "../rules";
import { scenario } from "../scenario";
import { toIso } from "../time";

const MAX_LENGTH = 240;

/** 보낸 뒤 "전달됨"이 되기까지 */
const DELIVER_AFTER_SECONDS = 60;
/** 전달된 뒤 반응이 하나씩 달리는 간격 */
const REACTION_INTERVAL_MINUTES = 2;

const REJECT_MESSAGES = {
  personalInfo: "개인정보가 들어 있어 보낼 수 없어요",
  profanity: "욕설이 들어 있어 보낼 수 없어요",
} as const;

/** 저장된 보낸 메시지를 지금 시각 기준 응답 모양으로 바꾼다. */
function toSentMessage(record: SentRecord): SentMessage {
  const now = dayjs();
  const delivered = !dayjs(record.deliverAt).isAfter(now);
  if (!delivered) {
    return {
      id: record.id,
      body: record.body,
      createdAt: record.createdAt,
      status: "pending",
      deliveredCount: 0,
      reactions: [],
    };
  }

  // 시각이 지난 반응만 종류별로 센다. 순서는 처음 달린 순서.
  const counts = new Map<ReactionType, number>();
  for (const r of record.reactionPlan) {
    if (dayjs(r.at).isAfter(now)) continue;
    counts.set(r.type, (counts.get(r.type) ?? 0) + 1);
  }

  return {
    id: record.id,
    body: record.body,
    createdAt: record.createdAt,
    status: "delivered",
    deliveredCount: record.deliveredCount,
    reactions: [...counts].map(([type, count]) => ({ type, count })),
  };
}

/** 거절 시연용. 트리거 단어가 들어 있으면 그 사유를 돌려준다. (진짜 필터 아님) */
function findRejectReason(text: string) {
  for (const rule of filterWords.rules) {
    if (rule.words.some((w) => text.includes(w))) {
      return rule.reason as keyof typeof REJECT_MESSAGES;
    }
  }
  return null;
}

function findReceived(id: string) {
  const message = getDb().received.find((m) => m.id === id);
  if (!message) throw notFound("메시지를 찾을 수 없어요");
  return message;
}

function parseReaction(value: unknown): ReactionType {
  if (!REACTION_TYPES.includes(value as ReactionType)) {
    throw badRequest("알 수 없는 반응이에요");
  }
  return value as ReactionType;
}

export const messageRoutes: Route[] = [
  {
    method: "get",
    path: "/messages/received",
    handler: () => {
      const db = getDb();
      deliverDailyMessages(db);
      const items: ReceivedMessage[] = scenario.emptyReceived
        ? []
        : db.received.map((m) => ({ ...m, myReactions: [...m.myReactions] }));
      return [200, { items, nextCursor: null }];
    },
  },
  {
    method: "get",
    path: "/messages/sent",
    handler: () => {
      const items = scenario.emptySent ? [] : getDb().sent.map(toSentMessage);
      return [200, { items, nextCursor: null }];
    },
  },
  {
    method: "post",
    path: "/messages",
    handler: ({ body }) => {
      const text = typeof body.body === "string" ? body.body.trim() : "";
      if (text.length === 0 || text.length > MAX_LENGTH) {
        throw badRequest(`메시지는 1~${MAX_LENGTH}자여야 해요`);
      }

      const reason = findRejectReason(text);
      if (reason) {
        throw new HttpError(422, {
          code: "MESSAGE_REJECTED",
          message: REJECT_MESSAGES[reason],
          reason,
        });
      }

      const db = getDb();
      const now = dayjs();
      const deliverAt = now.add(DELIVER_AFTER_SECONDS, "second");
      const deliveredCount = randomInt(1, 5);
      // 전달된 뒤 2분마다 반응이 하나씩, 받은 사람 수보다 적게 달린다.
      const reactionCount = randomInt(0, deliveredCount);
      const record: SentRecord = {
        id: newId("s"),
        body: text,
        createdAt: toIso(now),
        deliverAt: toIso(deliverAt),
        deliveredCount,
        reactionPlan: Array.from({ length: reactionCount }, (_, i) => ({
          type: REACTION_TYPES[randomInt(0, REACTION_TYPES.length - 1)],
          at: toIso(
            deliverAt.add((i + 1) * REACTION_INTERVAL_MINUTES, "minute"),
          ),
        })),
      };
      db.sent.unshift(record);
      addWeekly(db, "sent", 1, now);
      return [201, toSentMessage(record)];
    },
  },
  {
    method: "post",
    path: "/messages/received/:id/reactions",
    handler: ({ params, body }) => {
      const message = findReceived(params.id);
      const type = parseReaction(body.type);
      // 이미 단 반응이면 그대로 둔다(같은 요청을 두 번 보내도 안전하게).
      if (!message.myReactions.includes(type)) message.myReactions.push(type);
      return [200, { myReactions: [...message.myReactions] }];
    },
  },
  {
    method: "delete",
    path: "/messages/received/:id/reactions/:type",
    handler: ({ params }) => {
      const message = findReceived(params.id);
      const type = parseReaction(params.type);
      message.myReactions = message.myReactions.filter((r) => r !== type);
      return [200, { myReactions: [...message.myReactions] }];
    },
  },
];
