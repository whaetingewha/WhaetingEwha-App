import type { ApiError } from "@/apis/types";

/** 핸들러가 던지면 어댑터가 그 상태 코드와 본문으로 응답한다. */
export class HttpError extends Error {
  constructor(
    public status: number,
    public body: ApiError & Record<string, unknown>,
  ) {
    super(body.message);
  }
}

export const badRequest = (message: string) =>
  new HttpError(400, { code: "BAD_REQUEST", message });

export const notFound = (message = "찾을 수 없어요") =>
  new HttpError(404, { code: "NOT_FOUND", message });

/** 요청 하나. 핸들러는 이것만 보고 응답을 만든다. */
export type MockRequest = {
  /** 경로의 :이름 자리 값. 예: /messages/received/:id → { id: "r-1" } */
  params: Record<string, string>;
  /** JSON 본문 (없으면 빈 객체) */
  body: Record<string, unknown>;
};

/** [상태 코드, 본문] */
export type MockResponse = [number, unknown?];

export type Handler = (req: MockRequest) => MockResponse;

export type Route = {
  method: "get" | "post" | "patch" | "put" | "delete";
  /** 예: "/messages/received/:id/reactions" */
  path: string;
  handler: Handler;
  /** true면 로그인 없이 부를 수 있다 */
  public?: boolean;
};
