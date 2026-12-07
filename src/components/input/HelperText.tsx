import type { ReactNode } from "react";
import { Text, View } from "react-native";
import { ExclamationCircleIcon } from "react-native-heroicons/solid";

import { colors } from "@/styles/theme";

type HelperTextProps = {
  /** default = 필터 안내(회색), error = 거절 사유(빨강 + 아이콘) */
  tone?: "default" | "error";
  children: ReactNode;
  /** 바깥 여백 등 위치 조정용 클래스 */
  className?: string;
};

/**
 * 입력창 아래 안내 한 줄 (Figma: input/helperText)
 *
 * 내용을 고치기 시작하면 default로 돌아가는 규칙은 쓰기 화면이 맡는다.
 * (onChangeText에서 거절 사유를 비우면 이 컴포넌트와 TextArea의 error가 함께 풀린다.)
 */
export default function HelperText({
  tone = "default",
  children,
  className = "",
}: HelperTextProps) {
  const isError = tone === "error";

  return (
    <View
      className={`w-full flex-row items-start gap-1 ${className}`}
      // 거절 사유가 나타나면 스크린리더가 읽어 준다(Android).
      accessibilityLiveRegion={isError ? "polite" : "none"}
    >
      {isError && <ExclamationCircleIcon size={16} color={colors.text.error} />}
      <Text
        className={`flex-1 text-caption ${isError ? "text-error" : "text-secondary"}`}
      >
        {children}
      </Text>
    </View>
  );
}
