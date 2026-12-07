import { View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import TabBarItem, { type TabBarTab } from "./TabBarItem";
import TabBarWriteButton from "./TabBarWriteButton";

export type TabBarActiveTab = TabBarTab | "write";

type TabBarProps = {
  activeTab: TabBarActiveTab;
  onTabPress: (tab: TabBarActiveTab) => void;
};

/**
 * 하단 탭 바 (Figma tabBar).
 * 높이 56 + 위쪽 1px 선, 아이콘만. 가운데 응원 쓰기 버튼이 위로 20 튀어나온다.
 * 내비게이션은 모르고 props로만 움직인다. expo-router 연결은 src/app/(tabs)/_layout.tsx.
 *
 * 튀어나온 버튼 처리: 버튼을 음수 margin으로 바 밖으로 빼면 Android에서는
 * 부모 영역 밖 터치를 받지 않아 윗부분 20px이 눌리지 않는다.
 * 그래서 바깥 틀(pt-5)을 바보다 20 높게 만들고 버튼을 그 틀 안 맨 위에 둔다.
 */
export default function TabBar({ activeTab, onTabPress }: TabBarProps) {
  // Figma 56은 홈 인디케이터를 뺀 높이라 기기별 아래 여백을 더한다.
  const { bottom } = useSafeAreaInsets();

  const renderItem = (tab: TabBarTab) => (
    <TabBarItem
      tab={tab}
      selected={activeTab === tab}
      onPress={() => onTabPress(tab)}
    />
  );

  return (
    // 위쪽 20px(pt-5)은 버튼이 튀어나오는 자리라 화면과 같은 흰 배경으로 둔다.
    <View className="bg-default pt-5">
      <View
        className="border-t border-default bg-surface"
        style={{ paddingBottom: bottom }}
      >
        <View className="h-14 flex-row">
          {renderItem("home")}
          {renderItem("received")}
          {/* 쓰기 버튼 자리: 다른 탭과 같은 너비를 차지하고 버튼은 위에 겹쳐 그린다 */}
          <View className="flex-1" />
          {renderItem("sent")}
          {renderItem("setting")}
        </View>
      </View>
      {/* 버튼 크기(60)만 한 틀을 가운데에 띄운다. 틀을 가로 전체로 깔면 양옆 탭 터치를 가로챈다. */}
      <View className="absolute left-1/2 top-0 -ml-[30px]">
        <TabBarWriteButton
          selected={activeTab === "write"}
          onPress={() => onTabPress("write")}
        />
      </View>
    </View>
  );
}
