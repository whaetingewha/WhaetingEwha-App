import { useQueryClient } from "@tanstack/react-query";
import * as Notifications from "expo-notifications";
import { useRouter, type Href } from "expo-router";
import { useEffect } from "react";

import { queryKeys } from "@/constants/queryKeys";

/**
 * 알림을 누르면 알림의 data.url 화면(받은 응원)으로 보낸다.
 *
 * Expo 문서의 expo-router 예시와 같은 방식으로 두 경우를 나눠 처리한다.
 * - 앱이 켜져 있거나 백그라운드에 있을 때 누른 경우: addNotificationResponseReceivedListener가
 *   누르는 순간 바로 불린다.
 * - 앱이 꺼져 있다가 알림을 눌러 켜진 경우: 리스너를 달기 전에 이미 눌렸으므로
 *   처음 한 번 getLastNotificationResponse로 마지막으로 누른 알림을 꺼내 본다.
 *
 * 예전에는 useLastNotificationResponse 훅(상태값)을 썼는데, 기기에서 알림을 눌러도
 * 받은 응원으로 가지 않았다. 그 훅은 알림 id 비교·"지움" 이벤트로 상태를 되돌리는 단계를 거치는데,
 * 리스너는 누를 때마다 바로 불려서 그 단계가 없다.
 *
 * 탭 레이아웃에서 부른다. 로그인한 뒤에만 그려지는 곳이라, 로그인 전에 알림을 눌렀으면
 * 로그인하고 나서 이동한다. 처리한 알림은 지워서 다시 그려질 때 또 이동하지 않게 한다.
 *
 * 원격 푸시로 바꿔도 알림을 누르는 쪽은 같아서 이 훅은 그대로 쓴다.
 */
export function useNotificationTap() {
  const router = useRouter();
  const queryClient = useQueryClient();

  useEffect(() => {
    const openFrom = (response: Notifications.NotificationResponse | null) => {
      if (
        !response ||
        response.actionIdentifier !== Notifications.DEFAULT_ACTION_IDENTIFIER
      ) {
        return;
      }
      // 같은 알림으로 다시 이동하지 않도록 지운다. 지우기가 안 되는 환경이어도 이동은 한다.
      try {
        Notifications.clearLastNotificationResponse();
      } catch {
        // 무시
      }

      const url = response.notification.request.content.data?.url;
      if (typeof url !== "string") return;

      // 새로 도착한 응원이 목록에 보이도록 다시 불러온다.
      queryClient.invalidateQueries({ queryKey: queryKeys.receivedMessages });
      router.navigate(url as Href);
    };

    // 앱이 꺼져 있다가 알림으로 켜진 경우
    try {
      openFrom(Notifications.getLastNotificationResponse());
    } catch {
      // 마지막 알림을 읽을 수 없는 환경이면 넘어간다
    }

    // 앱이 켜져 있거나 백그라운드에 있을 때 누른 경우
    const subscription =
      Notifications.addNotificationResponseReceivedListener(openFrom);
    return () => subscription.remove();
  }, [router, queryClient]);
}
