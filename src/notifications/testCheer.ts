import dayjs from "dayjs";
import * as Notifications from "expo-notifications";

import { dailyMessageFor } from "@/mocks/rules";
import { dayKey } from "@/mocks/time";

import { getCheerChannelId } from "./setup";

/** 알림 제목 (Figma: 알림 - 기본) */
export const CHEER_TITLE = "따뜻한 벗의 응원이 도착했어요";

/**
 * 테스트 알림: 5초 뒤에 응원 알림 하나를 띄운다 (설정 → 테스트 알림 받기).
 *
 * 진짜 서비스에서는 서버가 매일 원격 푸시로 응원을 보낸다.
 * Expo Go는 원격 푸시를 받을 수 없어서, 앱이 폰에 "5초 뒤에 이 알림을 띄워 줘"라고
 * 맡기는 로컬 알림으로 대신 보여 준다. 본문은 목 서버가 오늘 받은 응원에 넣는 문구와 같다.
 *
 * 알림을 누르면 data.url(받은 응원)로 이동한다 → useNotificationTap.ts
 */
export async function scheduleTestCheer() {
  await Notifications.scheduleNotificationAsync({
    content: {
      title: CHEER_TITLE,
      body: dailyMessageFor(dayKey(dayjs())),
      data: { url: "/received" },
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
      seconds: 5,
      channelId: getCheerChannelId(),
    },
  });
}
