import * as Notifications from "expo-notifications";
import { AndroidImportance } from "expo-notifications";
import { Platform } from "react-native";

/** Android 알림 채널 id. 알림을 예약할 때 이 채널로 보낸다. */
export const CHEER_CHANNEL_ID = "cheer";

/**
 * 앱을 켤 때 한 번 부른다 (src/app/_layout.tsx).
 *
 * - setNotificationHandler: 앱이 켜져 있을 때 온 알림도 배너로 보여 준다.
 *   (지정하지 않으면 앱을 보고 있는 동안에는 알림이 화면에 뜨지 않는다)
 * - Android 채널: Android 8 이상은 알림마다 채널이 있어야 하고,
 *   Android 13 이상은 채널이 하나라도 있어야 권한 팝업이 뜬다. 그래서 권한을 묻기 전에 만든다.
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
    });
  }
}
