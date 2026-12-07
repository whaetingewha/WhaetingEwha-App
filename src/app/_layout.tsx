import "@/styles/global.css";

import { QueryClientProvider } from "@tanstack/react-query";
import { useFonts } from "expo-font";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { useEffect } from "react";
import { GestureHandlerRootView } from "react-native-gesture-handler";

import { queryClient } from "@/apis/queryClient";
import { useRestoreSession } from "@/apis/session";
import OverlayHost from "@/components/overlay/OverlayHost";
import { setupNotifications } from "@/notifications/setup";
import { useAuthStore } from "@/stores/authStore";
import { fontFamilyName, svgFontFamily } from "@/styles/theme";

// 폰트와 저장된 로그인 토큰이 준비될 때까지 스플래시 화면을 유지한다.
// (폰트 없이 먼저 그려졌다가 글꼴이 바뀌거나, 로그인 화면이 잠깐 보였다가 홈으로 바뀌는 깜빡임을 막기 위해)
SplashScreen.preventAutoHideAsync();

// 알림 표시 방식과 Android 알림 채널 (권한을 묻기 전에 채널이 있어야 한다)
setupNotifications();

/**
 * QueryClientProvider: 서버 데이터(쿼리 훅) 캐시. 실패하면 공통 토스트를 띄운다(src/apis/queryClient.ts).
 * 자동 로그인(useRestoreSession)도 쿼리 훅이라 Provider 안쪽 RootNavigator에서 부른다.
 */
export default function RootLayout() {
  return (
    <QueryClientProvider client={queryClient}>
      <RootNavigator />
    </QueryClientProvider>
  );
}

function RootNavigator() {
  // Pretendard는 굵기 3개를 한 가족("Pretendard")으로 불러오고 fontWeight로 고른다.
  // 굵기마다 이름을 따로 두면 Android가 굵은 파일을 400 굵기로 요청해서
  // 굵은 글자가 잘리거나 줄바꿈되어 사라졌다(src/styles/theme/typography.ts 참고).
  const [fontsLoaded, fontError] = useFonts([
    {
      fontFamily: fontFamilyName,
      fontDefinitions: [
        {
          path: require("../../assets/fonts/Pretendard-Regular.otf"),
          weight: 400,
        },
        {
          path: require("../../assets/fonts/Pretendard-SemiBold.otf"),
          weight: 600,
        },
        {
          path: require("../../assets/fonts/Pretendard-Bold.otf"),
          weight: 700,
        },
      ],
    },
    // SVG 글자(홈 콤보 숫자)용. SVG는 fontWeight로 가족 안 굵기를 고르지 못한다.
    {
      fontFamily: svgFontFamily.bold,
      fontDefinitions: [
        { path: require("../../assets/fonts/Pretendard-Bold.otf") },
      ],
    },
    // Google 로그인 버튼 글자용 (Google 브랜딩 가이드)
    {
      fontFamily: "Roboto-Medium",
      fontDefinitions: [
        { path: require("../../assets/fonts/Roboto-Medium.ttf") },
      ],
    },
  ]);
  const isLoggedIn = useAuthStore((s) => s.isLoggedIn);
  // 저장된 토큰을 읽는 중이면 아직 로그인 화면·홈 중 어디로 갈지 모른다.
  const restore = useRestoreSession();
  const fontsReady = fontsLoaded || !!fontError;
  const ready = fontsReady && !restore.isPending;

  useEffect(() => {
    // 폰트가 실패해도 스플래시에 갇히지 않도록 에러일 때도 닫는다(시스템 글꼴로 표시됨).
    if (ready) {
      SplashScreen.hideAsync();
    }
  }, [ready]);

  if (!ready) {
    return null;
  }

  // GestureHandlerRootView: 바텀시트 끌어내리기(react-native-gesture-handler)에 필요하다.
  // OverlayHost: 다이얼로그·바텀시트·팝오버·토스트를 전역으로 한 번만 그린다.
  // Stack 뒤에 두어서 탭 바까지 덮는다. 여는 법은 src/hooks/useModal.ts 참고.
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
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
    </GestureHandlerRootView>
  );
}
