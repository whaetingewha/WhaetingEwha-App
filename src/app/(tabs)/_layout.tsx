import { Tabs, type BottomTabBarProps } from "expo-router/js-tabs";

import TabBar, { type TabBarActiveTab } from "@/components/navigation/TabBar";
import { useKeyboardVisible } from "@/hooks/useKeyboardVisible";
import { useNotificationTap } from "@/notifications/useNotificationTap";

// 라우트(파일) 이름 ↔ Figma 탭 이름. 파일 이름은 expo-router 규칙(index = 첫 화면)을 따른다.
const ROUTE_TO_TAB: Record<string, TabBarActiveTab> = {
  index: "home",
  received: "received",
  write: "write",
  sent: "sent",
  settings: "setting",
};

function AppTabBar({ state, emitter, navigateToTab }: BottomTabBarProps) {
  // 메시지 쓰기에서 키보드가 열리면 탭 바를 숨긴다(Android에서 키보드 위로 따라 올라오는 문제).
  const keyboardVisible = useKeyboardVisible();
  if (keyboardVisible) return null;

  const activeRoute = state.routes[state.index];

  const handleTabPress = (tab: TabBarActiveTab) => {
    const route = state.routes.find((r) => ROUTE_TO_TAB[r.name] === tab);
    if (!route) return;
    // 기본 탭 바와 같은 순서: tabPress 이벤트를 먼저 알리고, 막히지 않았으면 이동한다.
    const event = emitter.emit({
      type: "tabPress",
      target: route.key,
      canPreventDefault: true,
    });
    if (route.key !== activeRoute.key && !event.defaultPrevented) {
      navigateToTab(route.key);
    }
  };

  return (
    <TabBar
      activeTab={ROUTE_TO_TAB[activeRoute.name]}
      onTabPress={handleTabPress}
    />
  );
}

export default function TabsLayout() {
  // 알림을 누르면 받은 응원으로 이동 (로그인한 뒤에만 그려지는 곳이라 여기서 부른다)
  useNotificationTap();

  return (
    <Tabs
      tabBar={(props) => <AppTabBar {...props} />}
      screenOptions={{ headerShown: false }}
    >
      <Tabs.Screen name="index" />
      <Tabs.Screen name="received" />
      <Tabs.Screen name="write" />
      <Tabs.Screen name="sent" />
      <Tabs.Screen name="settings" />
    </Tabs>
  );
}
