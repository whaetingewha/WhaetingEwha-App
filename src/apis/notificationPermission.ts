import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import * as Notifications from "expo-notifications";

import { queryKeys } from "@/constants/queryKeys";

/**
 * OS 알림 권한 (서버가 아니라 기기에서 읽는다).
 * 설정 화면의 "알림 권한이 꺼져 있어요" 안내에 쓴다.
 * 권한을 요청하거나 설정 앱에서 돌아온 뒤에는 이 키를 invalidate해서 다시 읽는다.
 */
export function useGetNotificationPermission() {
  return useQuery({
    queryKey: queryKeys.notificationPermission,
    queryFn: async () => {
      const { granted, canAskAgain } =
        await Notifications.getPermissionsAsync();
      return { granted, canAskAgain };
    },
    // 앱으로 돌아올 때마다 다시 확인한다(설정 앱에서 바꿨을 수 있어서).
    staleTime: 0,
  });
}

/**
 * OS 알림 권한 팝업을 띄운다 (로그인 직후 다이얼로그의 "알림 받기").
 * 결과는 위 권한 쿼리에 바로 넣어서 설정 화면이 다시 읽지 않아도 맞게 보이게 한다.
 * 이미 거절해서 다시 물을 수 없으면 팝업 없이 현재 상태만 돌려준다.
 */
export function useRequestNotificationPermission() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      const { granted, canAskAgain } =
        await Notifications.requestPermissionsAsync();
      return { granted, canAskAgain };
    },
    onSuccess: (permission) => {
      queryClient.setQueryData(queryKeys.notificationPermission, permission);
    },
  });
}
