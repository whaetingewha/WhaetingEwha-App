import { useQuery } from "@tanstack/react-query";

import { queryKeys } from "@/constants/queryKeys";

import { client } from "./client";
import type { Badges } from "./types";

/**
 * 홈 뱃지 줄 + 뱃지 바텀시트.
 * 이번 주 값(클릭·보냄·받음), 이번 주 받은 뱃지, 평생 받은 횟수, 이번 주 끝 시각.
 */
export function useGetBadges() {
  return useQuery({
    queryKey: queryKeys.badges,
    queryFn: async () => {
      const { data } = await client.get<Badges>("/badges");
      return data;
    },
  });
}
