import { Text, useWindowDimensions, View } from "react-native";

import { usePostLogin } from "@/apis/auth";
import Mascot from "@/components/home/Mascot";
import GoogleLoginButton from "@/components/login/GoogleLoginButton";
import LoginDecoration from "@/components/login/LoginDecoration";
import { useModal } from "@/hooks/useModal";
import { useAuthStore } from "@/stores/authStore";
import { useDialogStore } from "@/stores/overlayStores";
import { palette } from "@/styles/theme";

// Figma 시안 높이(844) 기준 여백을 화면 높이에 맞춰 늘이고 줄인다.
const FRAME_HEIGHT = 844;
const BRAND_TOP = 148; // 화면 위 → "화이팅이화"
const CAPTION_BOTTOM = 108; // 안내 문구 아래 끝 → 화면 아래 (버튼 아래 끝은 156)

// 응원하는 벗 아래 바닥 그림자 (Figma: ground 220×30 mint/100, 벗 위에서 163)
// 장식 그림 색이라 palette 값을 그대로 쓴다.
const MASCOT_SIZE = 200;
const GROUND = { width: 220, height: 30, top: 163, color: palette.mint[100] };

/**
 * 로그인 (Figma: Login - 기본, Login - 알림 권한 다이얼로그)
 * 목업 로그인이다. Google 버튼을 누르면 목 서버에 로그인(POST /auth/login)해서 토큰을 받고,
 * 성공하면 알림 권한 다이얼로그를 띄운다. 다이얼로그에서 어느 버튼을 눌러도
 * 로그인 상태로 바꾼다 → _layout.tsx가 홈으로 보낸다.
 * 실패하면 공통 에러 토스트가 뜨고 로그인 화면에 그대로 남는다.
 *
 * 위쪽(브랜드·벗)은 위에서, 아래쪽(버튼·안내)은 아래에서 붙이고 가운데는 비워 둔다.
 * 그래서 작은 화면에서도 서로 겹치지 않는다.
 */
export default function LoginScreen() {
  const { height } = useWindowDimensions();
  const scale = height / FRAME_HEIGHT;
  const login = useAuthStore((s) => s.login);
  const dialog = useModal(useDialogStore);
  const postLogin = usePostLogin();

  const openNotificationDialog = () => {
    // 알림 권한 다이얼로그: 로그인 직후 1회, 바깥 탭·뒤로가기로는 닫히지 않는다.
    // 실제 OS 권한 요청은 4-2에서 "알림 받기"에 붙인다. 시각(8시)도 그때 설정 값과 연결한다.
    dialog.open({
      title: "응원 알림을 받아볼까요?",
      description: "매일 아침 8시, 이화인의 응원을\n알림으로 전해드려요",
      primary: { label: "알림 받기", onPress: login },
      secondary: { label: "다음에", onPress: login },
      dismissOnBackdrop: false,
    });
  };

  // 토큰이 저장된 뒤에 다이얼로그를 띄운다.
  // (토큰 없이 홈으로 가면 로그인이 필요한 요청이 모두 401로 거절된다)
  const handleLogin = () => {
    postLogin.mutate(undefined, { onSuccess: openNotificationDialog });
  };

  return (
    <View className="flex-1 bg-default">
      <LoginDecoration />

      <View className="items-center" style={{ paddingTop: BRAND_TOP * scale }}>
        <Text className="text-display text-brand">화이팅이화</Text>
        <Text className="mt-2 text-title3 text-primary">이화를 응원해!</Text>

        <View className="mt-[70px]">
          <View
            className="absolute rounded-full"
            style={{
              width: GROUND.width,
              height: GROUND.height,
              top: GROUND.top,
              left: (MASCOT_SIZE - GROUND.width) / 2,
              backgroundColor: GROUND.color,
            }}
          />
          <Mascot pose="cheer" size={MASCOT_SIZE} />
        </View>
      </View>

      <View className="flex-1" />

      <View
        className="items-center gap-4 px-5"
        style={{ paddingBottom: CAPTION_BOTTOM * scale }}
      >
        <GoogleLoginButton
          onPress={handleLogin}
          disabled={postLogin.isPending}
        />
        <Text className="text-center text-caption text-secondary">
          {
            "학부생부터 대학원생, 졸업생, 교직원까지\n이화 이메일이 있다면 누구나 환영해요"
          }
        </Text>
      </View>
    </View>
  );
}
