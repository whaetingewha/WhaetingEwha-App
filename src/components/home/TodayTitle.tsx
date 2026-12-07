import { Text, View } from "react-native";

type TodayTitleProps = {
  /** 오늘 지수 초기화까지 남은 시간 ("13시간 남음"). 불러오는 중이면 생략. */
  remaining?: string;
};

/**
 * "다함께 배꽃 피우기" 제목 + 남은 시간 + 안내 문구 (Figma titleBlock)
 * 제목과 남은 시간은 글자 아래선(baseline)을 맞춘다.
 */
export default function TodayTitle({ remaining }: TodayTitleProps) {
  return (
    <View className="items-center gap-1">
      <View className="flex-row items-baseline gap-2">
        <Text className="text-title1 text-primary">다함께 배꽃 피우기</Text>
        {remaining && (
          <Text className="text-caption text-secondary">{remaining}</Text>
        )}
      </View>
      <Text className="text-body2 text-secondary">
        배꽃을 눌러서 꽃잎을 피워보세요.
      </Text>
    </View>
  );
}
