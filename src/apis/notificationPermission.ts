import { useQuery } from "@tanstack/react-query";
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
