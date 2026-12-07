import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { isAxiosError } from "axios";

import { queryKeys } from "@/constants/queryKeys";
import type { ReactionType } from "@/constants/reactions";

import { client } from "./client";
import type {
  MessageRejectedError,
  Page,
  PostMessageRequest,
  ReactionsResponse,
  ReceivedMessage,
  RejectReason,
  SentMessage,
} from "./types";

/** 받은 응원 목록 (최신순). data는 메시지 배열이다. */
export function useGetReceivedMessages() {
  return useQuery({
    queryKey: queryKeys.receivedMessages,
    queryFn: async () => {
      const { data } =
        await client.get<Page<ReceivedMessage>>("/messages/received");
      return data.items;
    },
  });
}

/** 보낸 응원 목록 (최신순). 전달 상태와 받은 반응이 시간이 지나며 바뀐다. */
export function useGetSentMessages() {
  return useQuery({
    queryKey: queryKeys.sentMessages,
    queryFn: async () => {
      const { data } = await client.get<Page<SentMessage>>("/messages/sent");
      return data.items;
    },
  });
}

/**
 * 응원 보내기. mutate({ body }).
 * 거절되면 error가 422로 오고 공통 토스트는 뜨지 않는다. 사유는 getRejectReason(error)로 읽는다.
 */
export function usePostMessage() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (request: PostMessageRequest) => {
      const { data } = await client.post<SentMessage>("/messages", request);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.sentMessages });
      queryClient.invalidateQueries({ queryKey: queryKeys.badges });
    },
  });
}

/** 메시지 거절 사유. 거절이 아니면 null (그때는 공통 토스트가 이미 떴다). */
export function getRejectReason(error: unknown): RejectReason | null {
  if (!isAxiosError<MessageRejectedError>(error)) return null;
  const data = error.response?.data;
  return error.response?.status === 422 && data?.code === "MESSAGE_REJECTED"
    ? data.reason
    : null;
}

/** 받은 응원 캐시에서 메시지 하나의 내 반응을 바꾼다. */
function useUpdateMyReactions() {
  const queryClient = useQueryClient();
  return (
    messageId: string,
    update: (reactions: ReactionType[]) => ReactionType[],
  ) => {
    queryClient.setQueryData<ReceivedMessage[]>(
      queryKeys.receivedMessages,
      (messages) =>
        messages?.map((m) =>
          m.id === messageId ? { ...m, myReactions: update(m.myReactions) } : m,
        ),
    );
  };
}

type ReactionVariables = { messageId: string; type: ReactionType };

/**
 * 반응 달기·취소에 같이 쓰는 낙관적 업데이트.
 * 누르자마자 칩이 생기거나 사라지고, 실패하면 원래대로 되돌린다.
 */
function useReactionMutation(
  request: (v: ReactionVariables) => Promise<ReactionsResponse>,
  optimistic: (reactions: ReactionType[], type: ReactionType) => ReactionType[],
) {
  const queryClient = useQueryClient();
  const updateMyReactions = useUpdateMyReactions();
  return useMutation({
    mutationFn: request,
    onMutate: async ({ messageId, type }) => {
      await queryClient.cancelQueries({ queryKey: queryKeys.receivedMessages });
      const previous = queryClient.getQueryData<ReceivedMessage[]>(
        queryKeys.receivedMessages,
      );
      updateMyReactions(messageId, (reactions) => optimistic(reactions, type));
      return { previous };
    },
    onError: (_error, _variables, context) => {
      if (context?.previous) {
        queryClient.setQueryData(queryKeys.receivedMessages, context.previous);
      }
    },
    onSuccess: ({ myReactions }, { messageId }) => {
      updateMyReactions(messageId, () => myReactions);
    },
  });
}

/** 반응 달기. mutate({ messageId, type }) */
export function usePostReaction() {
  return useReactionMutation(
    async ({ messageId, type }) => {
      const { data } = await client.post<ReactionsResponse>(
        `/messages/received/${messageId}/reactions`,
        { type },
      );
      return data;
    },
    (reactions, type) =>
      reactions.includes(type) ? reactions : [...reactions, type],
  );
}

/** 반응 취소 (이미 단 칩을 다시 누름). mutate({ messageId, type }) */
export function useDeleteReaction() {
  return useReactionMutation(
    async ({ messageId, type }) => {
      const { data } = await client.delete<ReactionsResponse>(
        `/messages/received/${messageId}/reactions/${type}`,
      );
      return data;
    },
    (reactions, type) => reactions.filter((r) => r !== type),
  );
}
