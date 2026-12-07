import DateTimePicker, {
  DateTimePickerAndroid,
  type DateTimePickerEvent,
} from "@react-native-community/datetimepicker";
import { useState, type ReactNode } from "react";
import { Linking, Platform, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useGetAccount, usePostLogout } from "@/apis/auth";
import { useGetNotificationPermission } from "@/apis/notificationPermission";
import { useGetSettings, usePatchSettings } from "@/apis/settings";
import TextButton from "@/components/button/TextButton";
import Loading from "@/components/message/Loading";
import SettingRow from "@/components/SettingRow";
import { useModal } from "@/hooks/useModal";
import { scheduleTestCheer } from "@/notifications/testCheer";
import { useAuthStore } from "@/stores/authStore";
import { useBottomSheetStore, useDialogStore } from "@/stores/overlayStores";

/**
 * 설정 (Figma: Setting - 기본 · 알림 권한 꺼짐 · 로그아웃 확인)
 *
 * 화면에 따로 state를 두지 않고 쿼리 결과에서 바로 계산한다.
 * - 설정값(알림 켬/끔, 시각): useGetSettings, 바꿀 때 usePatchSettings(바로 반영, 실패하면 되돌림)
 * - 로그인 계정: useGetAccount
 * - OS 알림 권한: useGetNotificationPermission. 설정 앱에서 돌아오면 다시 읽는다.
 *
 * 권한이 꺼져 있으면 저장된 설정과 상관없이 토글은 꺼짐, 받는 시각은 회색이고,
 * "알림 권한이 꺼져 있어요 / 설정에서 켜기"가 보인다. 토글을 눌러도 OS 설정으로 보낸다
 * (권한이 없으면 앱이 알림을 켤 수 없어서).
 *
 * 테스트 알림 받기: 5초 뒤 로컬 알림을 띄운다(src/notifications/testCheer.ts).
 * 켬/끔·시각은 값만 저장한다. 매일 알림은 나중에 서버 푸시가 이 값을 보고 보낸다.
 */
export default function SettingsScreen() {
  const { top } = useSafeAreaInsets();
  const settingsQuery = useGetSettings();
  const accountQuery = useGetAccount();
  const permissionQuery = useGetNotificationPermission();

  const isPending =
    settingsQuery.isPending ||
    accountQuery.isPending ||
    permissionQuery.isPending;

  return (
    <View className="flex-1 bg-default">
      {/* Figma y64 = 상태 표시줄 + 16 */}
      <View className="px-5" style={{ paddingTop: top + 16 }}>
        <Text accessibilityRole="header" className="text-title2 text-primary">
          설정
        </Text>
      </View>

      {isPending ? (
        <View className="flex-1 items-center justify-center">
          <Loading />
        </View>
      ) : (
        // 튀어나온 쓰기 버튼에 마지막 줄이 가리지 않게 아래 24
        <ScrollView contentContainerStyle={{ paddingBottom: 24 }}>
          <NotificationSection />
          <AccountSection email={accountQuery.data?.email ?? ""} />
        </ScrollView>
      )}
    </View>
  );
}

/** section/알림 · section/계정: 좌우 20, 위 24, 제목과 목록 사이 8 */
function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <View className="gap-2 px-5 pt-6">
      <Text className="text-caption text-secondary">{title}</Text>
      <View>{children}</View>
    </View>
  );
}

function NotificationSection() {
  const { data: settings } = useGetSettings();
  const { data: permission } = useGetNotificationPermission();
  const patchSettings = usePatchSettings();
  const sheet = useModal(useBottomSheetStore);

  if (!settings || !permission) return null;

  const granted = permission.granted;
  // 권한이 없으면 저장된 값이 켜짐이어도 꺼진 것으로 보여 준다.
  const enabled = granted && settings.notificationEnabled;
  const time = settings.notificationTime;

  const saveTime = (date: Date) => {
    patchSettings.mutate({ notificationTime: toHHmm(date) });
  };

  // Android는 OS 시계 다이얼로그, iOS는 바텀시트 안 스피너로 고른다.
  const openTimePicker = () => {
    if (Platform.OS === "android") {
      DateTimePickerAndroid.open({
        mode: "time",
        value: fromHHmm(time),
        is24Hour: false,
        onChange: (event: DateTimePickerEvent, date?: Date) => {
          // 취소(dismissed)면 아무것도 바꾸지 않는다.
          if (event.type === "set" && date) saveTime(date);
        },
      });
      return;
    }
    sheet.open({
      title: "받는 시각",
      content: <IosTimeSpinner initial={fromHHmm(time)} onChange={saveTime} />,
    });
  };

  return (
    <Section title="알림">
      <SettingRow
        accessory="toggle"
        label="응원 메시지 알림"
        sub="매일 한 번, 정한 시각에 와요"
        checked={enabled}
        onCheckedChange={(next) => {
          if (!granted) {
            Linking.openSettings();
            return;
          }
          patchSettings.mutate({ notificationEnabled: next });
        }}
      />

      {!granted && (
        <View className="flex-row items-center">
          <Text className="text-caption text-secondary">
            알림 권한이 꺼져 있어요
          </Text>
          <TextButton
            label="설정에서 켜기"
            tone="brand"
            chevron
            onPress={() => Linking.openSettings()}
          />
        </View>
      )}

      <SettingRow
        accessory="value"
        label="받는 시각"
        valueText={formatTimeLabel(time)}
        disabled={!enabled}
        onPress={openTimePicker}
      />

      <SettingRow
        accessory="action"
        label="테스트 알림 받기"
        sub="5초 뒤에 알림이 와요"
        actionLabel="보내기"
        // 권한이 없으면 알림을 띄울 수 없어서 토글처럼 OS 설정으로 보낸다.
        onPress={() => {
          if (!granted) {
            Linking.openSettings();
            return;
          }
          scheduleTestCheer();
        }}
      />
    </Section>
  );
}

function AccountSection({ email }: { email: string }) {
  const dialog = useModal(useDialogStore);
  const postLogout = usePostLogout();

  // 로그아웃이 끝나면 로그인 상태를 끈다.
  // _layout.tsx의 Stack.Protected가 이 값을 보고 로그인 화면으로 바꿔 주므로 여기서 이동하지 않는다.
  const logout = () => {
    postLogout.mutate(undefined, {
      onSuccess: () => useAuthStore.getState().logout(),
    });
  };

  return (
    <Section title="계정">
      {/* 눌러도 할 일은 없다(SettingRow value 줄은 onPress가 필수라 빈 함수) */}
      <SettingRow
        accessory="value"
        label="로그인 계정"
        valueText={email}
        onPress={() => {}}
      />
      <SettingRow
        accessory="none"
        label="로그아웃"
        onPress={() =>
          dialog.open({
            title: "로그아웃할까요?",
            description: "다시 들어오려면 로그인해야 해요",
            primary: { label: "로그아웃", onPress: logout },
            secondary: { label: "취소" },
          })
        }
      />
    </Section>
  );
}

/**
 * iOS 받는 시각 스피너 (바텀시트 내용)
 * 바텀시트 내용은 열 때 한 번 넘기는 값이라, 돌리는 동안의 값은 여기서 들고 있는다.
 * 휠이 멈출 때마다 바로 저장한다(따로 "확인" 버튼 없음).
 */
function IosTimeSpinner({
  initial,
  onChange,
}: {
  initial: Date;
  onChange: (date: Date) => void;
}) {
  const [value, setValue] = useState(initial);

  return (
    <View className="items-center">
      <DateTimePicker
        mode="time"
        display="spinner"
        value={value}
        locale="ko-KR"
        // 기기가 다크 모드여도 흰 시트 위에서 글자가 보이게 라이트로 고정
        themeVariant="light"
        onChange={(_event, date) => {
          if (!date) return;
          setValue(date);
          onChange(date);
        }}
      />
    </View>
  );
}

// ---- 시각 변환 ("HH:mm" ↔ Date ↔ "오전 8:00") ----

/** "08:00" → 오늘 날짜의 8시 Date (피커에 넘길 값) */
function fromHHmm(hhmm: string): Date {
  const [h, m] = hhmm.split(":").map(Number);
  const date = new Date();
  date.setHours(h, m, 0, 0);
  return date;
}

/** Date → "08:00" (저장할 값, 24시간) */
function toHHmm(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

/** "08:00" → "오전 8:00", "20:30" → "오후 8:30" (화면에 보일 값) */
function formatTimeLabel(hhmm: string): string {
  const [h, m] = hhmm.split(":").map(Number);
  const period = h < 12 ? "오전" : "오후";
  const hour12 = h % 12 === 0 ? 12 : h % 12;
  return `${period} ${hour12}:${String(m).padStart(2, "0")}`;
}
