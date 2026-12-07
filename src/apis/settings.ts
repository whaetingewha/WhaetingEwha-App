import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { queryKeys } from "@/constants/queryKeys";

import { client } from "./client";
import type { Settings } from "./types";

/** 알림 켬/끔, 알림 시각 */
export function useGetSettings() {
  return useQuery({
    queryKey: queryKeys.settings,
    queryFn: async () => {
      const { data } = await client.get<Settings>("/settings");
      return data;
    },
  });
}

/**
 * 설정 바꾸기. 바꾼 값만 넘긴다. mutate({ notificationEnabled: false })
 * 토글이 바로 움직이도록 먼저 화면에 반영하고, 실패하면 되돌린다.
 */
export function usePatchSettings() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (patch: Partial<Settings>) => {
      const { data } = await client.patch<Settings>("/settings", patch);
      return data;
    },
    onMutate: async (patch) => {
      await queryClient.cancelQueries({ queryKey: queryKeys.settings });
      const previous = queryClient.getQueryData<Settings>(queryKeys.settings);
      if (previous) {
        queryClient.setQueryData(queryKeys.settings, { ...previous, ...patch });
      }
      return { previous };
    },
    onError: (_error, _patch, context) => {
      if (context?.previous) {
        queryClient.setQueryData(queryKeys.settings, context.previous);
      }
    },
    onSuccess: (settings) => {
      queryClient.setQueryData(queryKeys.settings, settings);
    },
  });
}
