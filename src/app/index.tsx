// 1-5 설정 확인용 임시 화면. 2-4 페이지 퍼블리싱 때 실제 화면으로 바뀐다.
import { Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import PearBlossom from "../../assets/svgs/icons/pear-blossom.svg";
import MascotSit from "../../assets/svgs/mascots/sit.svg";
import Heart from "../../assets/svgs/reactions/heart.svg";

export default function Index() {
  return (
    <SafeAreaView className="flex-1 bg-white">
      <View className="flex-1 gap-6 px-6 py-8">
        {/* 1) NativeWind: 배경색·둥근 모서리·여백이 보이면 성공 */}
        <View className="rounded-2xl bg-emerald-600 p-4">
          <Text className="text-lg text-white">
            NativeWind 확인: 초록 상자에 흰 글씨
          </Text>
        </View>

        {/* 2) Pretendard: 아래 세 줄 굵기가 다르고, 마지막 시스템 글꼴과 모양이 달라야 성공 */}
        <View className="gap-2">
          <Text style={{ fontFamily: "Pretendard-Regular" }} className="text-xl">
            Pretendard Regular 화이팅이화 123
          </Text>
          <Text style={{ fontFamily: "Pretendard-SemiBold" }} className="text-xl">
            Pretendard SemiBold 화이팅이화 123
          </Text>
          <Text style={{ fontFamily: "Pretendard-Bold" }} className="text-xl">
            Pretendard Bold 화이팅이화 123
          </Text>
          <Text className="text-xl text-gray-400">
            비교용 시스템 글꼴 화이팅이화 123
          </Text>
        </View>

        {/* 3) SVG: 배꽃·하트·마스코트 그림이 보이면 성공 */}
        <View className="flex-row items-end gap-4">
          <PearBlossom width={48} height={48} />
          <Heart width={48} height={48} />
          <MascotSit width={96} height={96} />
        </View>
      </View>
    </SafeAreaView>
  );
}
