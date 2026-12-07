import { Pressable, Text } from "react-native";
import { ChevronRightIcon } from "react-native-heroicons/micro";

import { colors } from "@/styles/theme";

type TextButtonTone = "brand" | "neutral";

type TextButtonProps = {
  label: string;
  onPress?: () => void;
  /** brand: 초록 글자(설정의 "설정에서 켜기"), neutral: 회색 글자(다음에·취소·하나 더 쓰기·전체 보기) */
  tone?: TextButtonTone;
  /** 오른쪽 화살표. "전체 보기"처럼 다른 화면으로 넘어갈 때 켠다. */
  chevron?: boolean;
  /** 바깥 여백 등 위치 조정용 클래스 */
  className?: string;
};

// 글자 클래스와 아이콘 색을 같은 토큰으로 맞춘다.
// (아이콘은 SVG라서 className 대신 color 값을 직접 넘긴다)
const toneStyle = {
  brand: { textClass: "text-brand", iconColor: colors.text.brand },
  neutral: { textClass: "text-secondary", iconColor: colors.text.secondary },
} as const;

/**
 * 텍스트 버튼 (Figma: button/text)
 * 배경 없이 글자만 있고, 누르는 동안 연한 회색(bg-muted) 바탕이 깔린다.
 * 높이 44는 터치 최소 크기라서 hitSlop은 따로 주지 않는다.
 */
export default function TextButton({
  label,
  onPress,
  tone = "brand",
  chevron = false,
  className = "",
}: TextButtonProps) {
  const { textClass, iconColor } = toneStyle[tone];

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      className={`h-11 flex-row items-center gap-1 self-start rounded-sm px-3 active:bg-muted ${className}`}
    >
      <Text className={`text-body2Strong ${textClass}`} numberOfLines={1}>
        {label}
      </Text>
      {chevron && <ChevronRightIcon size={16} color={iconColor} />}
    </Pressable>
  );
}
