import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { queryKeys } from "@/constants/queryKeys";

import { client } from "./client";
import type { ClickerToday, PostClicksRequest } from "./types";

/** 오늘 지수·지금 누르는 벗 수를 몇 초마다 새로 받는다. */
const POLL_MS = 5_000;

/** 홈: 오늘 지수, 목표, 초기화 시각, 지금 누르는 벗, 오늘 함께한 벗, 내 클릭 */
export function useGetClickerToday() {
  return useQuery({
    queryKey: queryKeys.clickerToday,
    queryFn: async () => {
      const { data } = await client.get<ClickerToday>("/clicker/today");
      return data;
    },
    refetchInterval: POLL_MS,
  });
}

/**
 * 모아 둔 클릭 보내기. mutate({ count }).
 * 응답(갱신된 오늘 상태)으로 캐시를 바로 바꾸고, 뱃지 진행도도 새로 받는다.
 * 실패한 클릭을 다음 전송에 합치는 일은 useClickBatcher가 맡는다.
 */
export function usePostClicks() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (request: PostClicksRequest) => {
      const { data } = await client.post<ClickerToday>(
        "/clicker/clicks",
        request,
      );
      return data;
    },
    onSuccess: (today) => {
      queryClient.setQueryData(queryKeys.clickerToday, today);
      queryClient.invalidateQueries({ queryKey: queryKeys.badges });
    },
  });
}
