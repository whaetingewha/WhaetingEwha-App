import { Pressable, Text } from "react-native";

type PrimaryButtonProps = {
  label: string;
  onPress?: () => void;
  /** 입력이 비었을 때 등. 눌러도 반응하지 않고 회색으로 바뀐다. */
  disabled?: boolean;
  /** 바깥 여백 등 위치 조정용 클래스 */
  className?: string;
};

/**
 * 주 버튼 (Figma: button/primary)
 * 보내기·보낸 메시지 보기·다이얼로그 버튼에 쓴다.
 * 높이 48, 너비는 부모 폭에 맞춰 늘어난다(화면 좌우 여백은 화면 쪽 px-5가 맡음).
 *
 * 눌림·비활성은 opacity가 아니라 색 토큰으로 바꾼다.
 * - 눌림: NativeWind의 active: 상태(Pressable을 누르고 있는 동안)
 * - 비활성: disabled면 Pressable이 누름 자체를 막아서 active:도 적용되지 않는다.
 */
export default function PrimaryButton({
  label,
  onPress,
  disabled = false,
  className = "",
}: PrimaryButtonProps) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      className={`h-12 w-full items-center justify-center rounded-button px-4 ${
        disabled
          ? "bg-action-disabled"
          : "bg-action-primary active:bg-action-primaryPressed"
      } ${className}`}
    >
      <Text
        className={`text-body1Strong ${disabled ? "text-disabled" : "text-onBrand"}`}
        numberOfLines={1}
      >
        {label}
      </Text>
    </Pressable>
  );
}
