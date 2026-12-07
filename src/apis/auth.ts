import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { queryKeys } from "@/constants/queryKeys";

import { client } from "./client";
import { setAccessToken } from "./token";
import type { Account, LoginResponse } from "./types";

/** 로그인 (목업). 성공하면 토큰을 저장하고 계정 정보를 캐시에 넣는다. */
export function usePostLogin() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      const { data } = await client.post<LoginResponse>("/auth/login");
      return data;
    },
    onSuccess: async ({ accessToken, account }) => {
      await setAccessToken(accessToken);
      queryClient.setQueryData(queryKeys.account, account);
    },
  });
}

/** 로그아웃. 토큰과 캐시를 모두 지운다. */
export function usePostLogout() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      await client.post("/auth/logout");
    },
    onSuccess: async () => {
      await setAccessToken(null);
      queryClient.clear();
    },
  });
}

/** 로그인한 계정 (설정 화면 "로그인 계정") */
export function useGetAccount() {
  return useQuery({
    queryKey: queryKeys.account,
    queryFn: async () => {
      const { data } = await client.get<Account>("/account");
      return data;
    },
  });
}
