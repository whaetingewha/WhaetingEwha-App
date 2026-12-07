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

// 폰트가 준비될 때까지 스플래시 화면을 유지한다.
// (폰트 없이 먼저 그려졌다가 글꼴이 바뀌어 화면이 깜빡이는 것을 막기 위해)
SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  // 굵기마다 이름을 따로 둔다. Android는 같은 이름에 fontWeight만 바꾸면
  // 커스텀 폰트 굵기가 적용되지 않는 경우가 있어서다.
  const [fontsLoaded, fontError] = useFonts({
    "Pretendard-Regular": require("../../assets/fonts/Pretendard-Regular.otf"),
    "Pretendard-SemiBold": require("../../assets/fonts/Pretendard-SemiBold.otf"),
    "Pretendard-Bold": require("../../assets/fonts/Pretendard-Bold.otf"),
  });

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
          <Stack screenOptions={{ headerShown: false }} />
          <OverlayHost />
        </BottomSheetModalProvider>
      </GestureHandlerRootView>
    </QueryClientProvider>
  );
}
