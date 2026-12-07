import "@/styles/global.css";

import { BottomSheetModalProvider } from "@gorhom/bottom-sheet";
import { QueryClientProvider } from "@tanstack/react-query";
import { useFonts } from "expo-font";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { useEffect } from "react";
import { GestureHandlerRootView } from "react-native-gesture-handler";

import { queryClient } from "@/apis/queryClient";
import OverlayHost from "@/components/overlay/OverlayHost";
import { setupNotifications } from "@/notifications/setup";
import { useAuthStore } from "@/stores/authStore";

// 폰트가 준비될 때까지 스플래시 화면을 유지한다.
// (폰트 없이 먼저 그려졌다가 글꼴이 바뀌어 화면이 깜빡이는 것을 막기 위해)
SplashScreen.preventAutoHideAsync();

// 알림 표시 방식과 Android 알림 채널 (권한을 묻기 전에 채널이 있어야 한다)
setupNotifications();

export default function RootLayout() {
  // 굵기마다 이름을 따로 둔다. Android는 같은 이름에 fontWeight만 바꾸면
  // 커스텀 폰트 굵기가 적용되지 않는 경우가 있어서다.
  const [fontsLoaded, fontError] = useFonts({
    "Pretendard-Regular": require("../../assets/fonts/Pretendard-Regular.otf"),
    "Pretendard-SemiBold": require("../../assets/fonts/Pretendard-SemiBold.otf"),
    "Pretendard-Bold": require("../../assets/fonts/Pretendard-Bold.otf"),
    // Google 로그인 버튼 글자용 (Google 브랜딩 가이드)
    "Roboto-Medium": require("../../assets/fonts/Roboto-Medium.ttf"),
  });
  const isLoggedIn = useAuthStore((s) => s.isLoggedIn);

  useEffect(() => {
    // 실패해도 스플래시에 갇히지 않도록 에러일 때도 닫는다(시스템 글꼴로 표시됨).
    if (fontsLoaded || fontError) {
      SplashScreen.hideAsync();
    }
  }, [fontsLoaded, fontError]);

  if (!fontsLoaded && !fontError) {
    return null;
  }

  // GestureHandlerRootView·BottomSheetModalProvider: 바텀시트(@gorhom/bottom-sheet)에 필요하다.
  // QueryClientProvider: 서버 데이터(쿼리 훅) 캐시. 실패하면 공통 토스트를 띄운다(src/apis/queryClient.ts).
  // OverlayHost: 다이얼로그·바텀시트·팝오버·토스트를 전역으로 한 번만 그린다.
  // Stack 뒤에 두어서 탭 바까지 덮는다. 여는 법은 src/hooks/useModal.ts 참고.
  return (
    <QueryClientProvider client={queryClient}>
      <GestureHandlerRootView style={{ flex: 1 }}>
        <BottomSheetModalProvider>
          {/* 로그인 여부에 따라 한쪽만 열어 둔다. 값이 바뀌면 expo-router가 열린 쪽으로 보낸다.
              (로그인 → 홈, 로그아웃 → 로그인) */}
          <Stack screenOptions={{ headerShown: false }}>
            <Stack.Protected guard={!isLoggedIn}>
              <Stack.Screen name="login" />
            </Stack.Protected>
            <Stack.Protected guard={isLoggedIn}>
              <Stack.Screen name="(tabs)" />
            </Stack.Protected>
          </Stack>
          <OverlayHost />
        </BottomSheetModalProvider>
      </GestureHandlerRootView>
    </QueryClientProvider>
  );
}
