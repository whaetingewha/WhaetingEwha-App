import { Text, View } from "react-native";

// 화면 자리만 잡아 둔 뼈대 (2-4 페이지 퍼블리싱에서 채움)
export default function WriteScreen() {
  return (
    <View className="flex-1 items-center justify-center bg-default">
      <Text className="text-body1 text-primary">메시지 쓰기</Text>
    </View>
  );
}
