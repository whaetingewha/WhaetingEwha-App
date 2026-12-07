import { useQueryClient } from "@tanstack/react-query";
import * as Notifications from "expo-notifications";
import { useRouter, type Href } from "expo-router";
import { useEffect } from "react";

import { queryKeys } from "@/constants/queryKeys";

/**
 * 알림을 누르면 알림의 data.url 화면(받은 응원)으로 보낸다.
 *
 * useLastNotificationResponse 하나로 두 경우를 같이 처리한다.
 * - 앱이 켜져 있거나 백그라운드에 있을 때 누른 경우
 * - 앱이 꺼져 있다가 알림을 눌러 켜진 경우 (마지막으로 누른 알림을 기억해 둔다)
 *
 * 탭 레이아웃에서 부른다. 로그인한 뒤에만 그려지는 곳이라, 로그인 전에 알림을 눌렀으면
 * 로그인하고 나서 이동한다. 처리한 알림은 지워서 다시 그려질 때 또 이동하지 않게 한다.
 *
 * 원격 푸시로 바꿔도 알림을 누르는 쪽은 같아서 이 훅은 그대로 쓴다.
 */
export function useNotificationTap() {
  const response = Notifications.useLastNotificationResponse();
  const router = useRouter();
  const queryClient = useQueryClient();

  useEffect(() => {
    if (
      !response ||
      response.actionIdentifier !== Notifications.DEFAULT_ACTION_IDENTIFIER
    ) {
      return;
    }
    Notifications.clearLastNotificationResponse();

    const url = response.notification.request.content.data?.url;
    if (typeof url !== "string") return;

    // 새로 도착한 응원이 목록에 보이도록 다시 불러온다.
    queryClient.invalidateQueries({ queryKey: queryKeys.receivedMessages });
    router.navigate(url as Href);
  }, [response, router, queryClient]);
}
