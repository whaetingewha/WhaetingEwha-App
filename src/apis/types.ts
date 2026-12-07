/**
 * 서버와 주고받는 데이터 모양.
 * 목 어댑터(src/mocks)도, 나중에 붙일 실서버(Spring 또는 Django)도 이 타입을 그대로 따른다.
 *
 * 규칙
 * - id는 문자열 (서버가 숫자 id를 써도 문자열로 내려준다)
 * - 시각은 ISO 8601 문자열 (예: "2026-12-07T11:50:00+09:00")
 * - JSON 키는 camelCase
 */
import type { BadgeType } from "@/constants/badges";
import type { ReactionType } from "@/constants/reactions";

/* ───────── 공통 ───────── */

/** 에러 응답 본문. 상태 코드와 함께 온다. */
export type ApiError = {
  /** 예: "UNAUTHORIZED", "NOT_FOUND", "MESSAGE_REJECTED", "SERVER_ERROR" */
  code: string;
  /** 사람이 읽는 설명 (화면에 그대로 띄우지는 않는다) */
  message: string;
};

/** 목록 응답. 지금은 한 번에 다 주고 nextCursor는 null이다. 나중에 무한 스크롤을 붙일 때 쓴다. */
export type Page<T> = {
  items: T[];
  nextCursor: string | null;
};

/* ───────── 로그인·계정 ───────── */

export type Account = {
  id: string;
  /** 이화 이메일 */
  email: string;
};

/** POST /auth/login */
export type LoginResponse = {
  accessToken: string;
  account: Account;
};

/* ───────── 클리커 (홈) ───────── */

/** GET /clicker/today, POST /clicker/clicks 응답 */
export type ClickerToday = {
  /** 오늘(아침 6시 기준) 모두가 누른 배꽃 수. 꽃이 다 피면(petalGoal × 5) 더 오르지 않는다. */
  score: number;
  /** 꽃잎 1장을 채우는 수(1886). 꽃 전체는 이 값 × 꽃잎 5장 = 9430 */
  petalGoal: number;
  /** 다음 초기화 시각 (다음 아침 6시). "13시간 남음"에 쓴다. */
  resetAt: string;
  /** 지금 누르고 있는 벗 수 (최근 1분). 0이면 문구·쪼꼬미를 숨긴다. */
  activeClickers: number;
  /** 오늘 함께 누른 벗 수. 꽃이 다 피었을 때 "오늘 N명의 벗이 함께 피웠어요" */
  participants: number;
  /** 오늘 내가 누른 수. "내가 보탠 배꽃 N회". 꽃이 다 핀 뒤에 누른 수는 들어가지 않는다. */
  myClicks: number;
};

/** POST /clicker/clicks 요청 */
export type PostClicksRequest = {
  /** 2초 동안 모은 클릭 수 (1~200) */
  count: number;
};

/* ───────── 메시지 ───────── */

/** 받은 응원 한 개 */
export type ReceivedMessage = {
  id: string;
  /** 서버가 메시지마다 붙이는 랜덤 닉네임. 예: "따뜻한 벗" */
  nickname: string;
  body: string;
  /** 글쓴이가 쓴 시각 */
  createdAt: string;
  /** 내가 단 반응들 (여러 개 가능) */
  myReactions: ReactionType[];
};

/** 보낸 응원 한 개 */
export type SentMessage = {
  id: string;
  body: string;
  createdAt: string;
  /** pending = 아직 아무에게도 안 감, delivered = 전달됨 */
  status: "pending" | "delivered";
  /** 받은 사람 수. pending이면 0 */
  deliveredCount: number;
  /** 받은 반응과 개수. 없으면 빈 배열 */
  reactions: { type: ReactionType; count: number }[];
};

/** POST /messages 요청 */
export type PostMessageRequest = {
  /** 1~240자 */
  body: string;
};

/** 메시지 거절 사유 */
export type RejectReason = "personalInfo" | "profanity";

/** POST /messages가 422로 거절할 때의 본문. 공통 토스트 대신 입력창 아래에 보여준다. */
export type MessageRejectedError = ApiError & {
  code: "MESSAGE_REJECTED";
  reason: RejectReason;
};

/** POST·DELETE /messages/received/:id/reactions 응답 */
export type ReactionsResponse = {
  myReactions: ReactionType[];
};

/* ───────── 뱃지 ───────── */

/** GET /badges */
export type Badges = {
  /** 이번 주 시작 (월요일 아침 6시) */
  weekStart: string;
  /** 이번 주 끝 = 다음 주 시작. "3일 남음"에 쓴다. */
  weekEnd: string;
  /** 이번 주에 쌓인 값. 진행도 = 값 ÷ BADGES[badge].goal */
  weekly: {
    /** 배꽃 클릭 수 (지지단) */
    clicks: number;
    /** 보낸 응원 수 (응원단) */
    sent: number;
    /** 받은 응원 수 (사랑단) */
    received: number;
  };
  /** 이번 주에 받은 뱃지. 달성 다이얼로그는 earnedAt이 마지막으로 본 시각보다 늦은 것만 띄운다. */
  earnedThisWeek: { badge: BadgeType; earnedAt: string }[];
  /** 지금까지 받은 횟수 (평생). 바텀시트 "×N" */
  counts: Record<BadgeType, number>;
};

/* ───────── 설정 ───────── */

/** GET·PATCH /settings */
export type Settings = {
  /** 응원 메시지 알림 받기 */
  notificationEnabled: boolean;
  /** 알림 받는 시각 "HH:mm" (24시간) */
  notificationTime: string;
};
