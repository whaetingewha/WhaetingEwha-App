import { useState } from "react";
import {
  Platform,
  Text,
  TextInput,
  View,
  type TextInputProps,
} from "react-native";

import { colors } from "@/styles/theme";

type TextAreaProps = Omit<
  TextInputProps,
  "value" | "onChangeText" | "multiline" | "className"
> & {
  value: string;
  onChangeText: (text: string) => void;
  /** 필터에 거절됐을 때. 빨간 테두리를 보이고 쓴 내용은 그대로 둔다. */
  error?: boolean;
  /** 최대 글자 수 (기본 240) */
  maxLength?: number;
  /** 바깥 여백 등 위치 조정용 클래스 */
  className?: string;
};

/**
 * 응원 쓰기 입력창 (Figma: input/textArea)
 * 여러 줄, 높이 200(넘치면 안에서 스크롤), 오른쪽 아래에 글자 수.
 *
 * Figma의 4가지 상태는 props와 포커스 여부로 계산한다. 우선순위: error > focused > empty·filled
 * - empty·filled: 연한 회색 바탕, 테두리 없음
 * - focused: 흰 바탕 + 초록 테두리
 * - error: 연한 회색 바탕 + 빨간 테두리
 * 테두리는 항상 1.5px로 두고 평소엔 투명하게 한다. 포커스될 때 글자가 밀리지 않게 하려는 것이다.
 *
 * 키보드가 입력창을 가리지 않게 하는 건 쓰기 화면(KeyboardAvoidingView)이 맡는다.
 */
export default function TextArea({
  value,
  onChangeText,
  error = false,
  maxLength = 240,
  placeholder = "따뜻한 한마디를 적어주세요",
  className = "",
  onFocus,
  onBlur,
  ...rest
}: TextAreaProps) {
  const [focused, setFocused] = useState(false);

  const boxClass = error
    ? "bg-subtle border-error"
    : focused
      ? "bg-surface border-focus"
      : "bg-subtle border-transparent";

  return (
    <View
      className={`h-[200px] w-full gap-2 rounded-input border-[1.5px] p-4 ${boxClass} ${className}`}
    >
      <TextInput
        {...rest}
        value={value}
        onChangeText={onChangeText}
        maxLength={maxLength}
        placeholder={placeholder}
        // 플레이스홀더 색은 className으로 줄 수 없는 prop이라 토큰 값을 직접 넣는다.
        placeholderTextColor={colors.text.tertiary}
        multiline
        scrollEnabled
        // Android는 기본이 세로 가운데 정렬이라 위로 붙인다.
        textAlignVertical="top"
        onFocus={(e) => {
          setFocused(true);
          onFocus?.(e);
        }}
        onBlur={(e) => {
          setFocused(false);
          onBlur?.(e);
        }}
        className="flex-1 p-0 text-body1 text-primary"
        // 글자는 양쪽 정렬(Figma). Android 입력창은 양쪽 정렬이 확실하지 않아 실기기에서 확인한다.
        style={{ textAlign: Platform.OS === "ios" ? "justify" : "left" }}
      />
      <Text className="text-right text-caption text-secondary">
        {value.length}/{maxLength}
      </Text>
    </View>
  );
}
