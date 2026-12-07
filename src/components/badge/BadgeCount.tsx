import { Text, View } from "react-native";

type BadgeCountProps = {
  /** 이 뱃지를 받은 횟수 */
  count: number;
  className?: string;
};

/**
 * 뱃지 받은 횟수 칩 (Figma: badge/count)
 * 높이 20, 흰 바탕 + 1px 회색 테두리, "×2"처럼 쓴다.
 * 1번 받았을 때는 그림만으로 충분해서 2번부터만 보인다.
 */
export default function BadgeCount({ count, className = "" }: BadgeCountProps) {
  if (count < 2) return null;

  return (
    <View
      accessible
      accessibilityLabel={`${count}번 받음`}
      className={`h-5 min-w-7 flex-row self-start items-center justify-center rounded-full border border-default bg-surface px-1.5 ${className}`}
    >
      <Text className="text-captionStrong text-primary">×{count}</Text>
    </View>
  );
}
