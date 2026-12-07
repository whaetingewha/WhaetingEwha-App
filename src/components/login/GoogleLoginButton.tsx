import { Pressable, StyleSheet, Text } from "react-native";

import GoogleG from "../../../assets/svgs/icons/google-g.svg";

// Google 브랜딩 가이드(Light 테마)에서 정한 값이라 디자인 토큰 대신 hex로 둔다.
// 로고·색을 바꾸면 가이드 위반이 된다.
// - 바탕 #FFFFFF, 눌림 #E4E4E4(글자색 #1F1F1F 12% 겹침), 선 #747775: 아래 className
// - 글자 #1F1F1F: 아래 styles.label
const GOOGLE_TEXT = "#1F1F1F";

type GoogleLoginButtonProps = {
  onPress?: () => void;
  /** 로그인 요청 중에는 다시 누르지 못하게 막는다. */
  disabled?: boolean;
};

/**
 * Google 계정으로 로그인 버튼 (Figma: button/google)
 * 알약 모양 350×48(부모 폭에 맞춰 늘어남), 1px 선, 로고 20 고정, 좌우 16, 로고-글자 12.
 * 글자는 가이드대로 Roboto Medium. Roboto에 한글이 없어서 한글은 기기 기본 글꼴로 대신 그려진다.
 *
 * 스타일은 className으로 준다. NativeWind 앱에서 Pressable의 style에 함수(({ pressed }) => …)를
 * 넘기면 스타일이 통째로 빠져서(가로 배치·선·바탕이 사라짐) 다른 버튼처럼 active:로 눌림을 그린다.
 *
 * 지금은 목업 로그인이라 실제 Google 로그인을 하지 않는다. 누르면 onPress만 부른다.
 */
export default function GoogleLoginButton({
  onPress,
  disabled = false,
}: GoogleLoginButtonProps) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      accessibilityLabel="Google 계정으로 로그인"
      className="h-[48px] w-full flex-row items-center justify-center gap-[12px] rounded-full border border-[#747775] bg-[#FFFFFF] px-[16px] active:bg-[#E4E4E4]"
    >
      <GoogleG width={20} height={20} />
      <Text style={styles.label} numberOfLines={1}>
        Google 계정으로 로그인
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  label: {
    fontFamily: "Roboto-Medium",
    fontSize: 14,
    lineHeight: 20,
    color: GOOGLE_TEXT,
  },
});
