import { Pressable, Text, View } from "react-native";

import Toggle from "./Toggle";

type CommonProps = {
  label: string;
  /** 라벨 아래 작은 설명. 있으면 보인다. 예: "매일 한 번, 정한 시각에 와요" */
  sub?: string;
  /** 바깥 여백 등 위치 조정용 클래스 */
  className?: string;
};

type SettingRowProps = CommonProps &
  (
    | {
        /** 오른쪽에 스위치. 예: 응원 메시지 알림 */
        accessory: "toggle";
        checked: boolean;
        onCheckedChange: (next: boolean) => void;
      }
    | {
        /** 오른쪽에 현재 값. 예: 받는 시각 "오전 8:00" (알림이 꺼지면 disabled) */
        accessory: "value";
        valueText: string;
        onPress: () => void;
        disabled?: boolean;
      }
    | {
        /** 오른쪽에 초록 글자 동작. 예: 테스트 알림 받기 → "보내기" */
        accessory: "action";
        actionLabel: string;
        onPress: () => void;
      }
    | {
        /** 오른쪽 없음. 예: 로그아웃 */
        accessory: "none";
        onPress: () => void;
      }
  );

/**
 * 설정 한 줄 (Figma: setting/row)
 * 높이 최소 56, 박스 없이 글자만, 좌우 여백 0.
 * 화면 좌우 여백과 "알림"·"계정" 제목은 설정 화면의 section이 맡는다.
 *
 * - toggle 줄은 Figma에 눌림 상태가 없어서 줄은 그냥 View이고 스위치만 눌린다.
 * - value·action·none 줄은 누르는 동안 연한 회색(bg-muted).
 * - disabled(value만)는 글자가 모두 text-disabled이고 눌리지 않는다.
 */
export default function SettingRow(props: SettingRowProps) {
  const { label, sub, className = "" } = props;
  const disabled = props.accessory === "value" && !!props.disabled;

  const rowClass = `min-h-[56px] w-full flex-row items-center justify-between gap-4 py-3 ${className}`;

  const text = (
    <View className="shrink gap-[2px]">
      <Text
        className={`text-body1 ${disabled ? "text-disabled" : "text-primary"}`}
      >
        {label}
      </Text>
      {sub ? (
        <Text
          className={`text-caption ${disabled ? "text-disabled" : "text-secondary"}`}
        >
          {sub}
        </Text>
      ) : null}
    </View>
  );

  if (props.accessory === "toggle") {
    return (
      <View className={rowClass}>
        {text}
        <Toggle
          value={props.checked}
          onValueChange={props.onCheckedChange}
          accessibilityLabel={label}
        />
      </View>
    );
  }

  return (
    <Pressable
      onPress={props.onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      className={`${rowClass} active:bg-muted`}
    >
      {text}
      {props.accessory === "value" && (
        <Text
          className={`text-body1 ${disabled ? "text-disabled" : "text-secondary"}`}
        >
          {props.valueText}
        </Text>
      )}
      {props.accessory === "action" && (
        <Text className="text-body1Strong text-brand">{props.actionLabel}</Text>
      )}
    </Pressable>
  );
}
