import * as Notifications from "expo-notifications";
import { AndroidImportance } from "expo-notifications";
import { Platform } from "react-native";

/** Android 알림 채널 id. 알림을 예약할 때 이 채널로 보낸다. */
const CHEER_CHANNEL_ID = "cheer";

/** 채널을 만들었으면 그 id, 못 만들었으면 undefined (기본 채널로 간다) */
let cheerChannelId: string | undefined;

/** 알림을 예약할 때 넣을 채널 id */
export function getCheerChannelId() {
  return cheerChannelId;
}

/**
 * 앱을 켤 때 한 번 부른다 (src/app/_layout.tsx).
 *
 * - setNotificationHandler: 앱이 켜져 있을 때 온 알림도 배너로 보여 준다.
 *   (지정하지 않으면 앱을 보고 있는 동안에는 알림이 화면에 뜨지 않는다)
 * - Android 채널: Android 8 이상은 알림마다 채널이 있어야 하고,
 *   Android 13 이상은 채널이 하나라도 있어야 권한 팝업이 뜬다. 그래서 권한을 묻기 전에 만든다.
 *
 * Android Expo Go(SDK 58)에는 채널을 만드는 네이티브 모듈(NotificationsChannelsProvider)이 빠져 있어서
 * setNotificationChannelAsync가 NullPointerException으로 항상 실패한다.
 * 그래서 실패해도 넘어가고, 채널 id 없이 예약해서 expo-notifications의 기본 채널("Miscellaneous")로 보낸다.
 * 정식 빌드(dev build·스토어 앱)에서는 채널이 만들어져 "응원 알림" 채널로 온다.
 */
export function setupNotifications() {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
    }),
  });

  if (Platform.OS === "android") {
    Notifications.setNotificationChannelAsync(CHEER_CHANNEL_ID, {
      name: "응원 알림",
      importance: AndroidImportance.HIGH,
    })
      .then(() => {
        cheerChannelId = CHEER_CHANNEL_ID;
      })
      .catch(() => {
        // Expo Go: 채널 없이 기본 채널로 보낸다 (위 설명)
      });
  }
}
