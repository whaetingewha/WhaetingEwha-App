import { Pressable, StyleSheet, Text } from "react-native";

import GoogleG from "../../../assets/svgs/icons/google-g.svg";

// Google 브랜딩 가이드(Light 테마)에서 정한 값이라 디자인 토큰 대신 hex로 둔다.
// 로고·색을 바꾸면 가이드 위반이 된다.
const GOOGLE = {
  bg: "#FFFFFF",
  bgPressed: "#E4E4E4", // 글자색 #1F1F1F 12% 겹침(가이드의 눌림 상태)
  border: "#747775",
  text: "#1F1F1F",
} as const;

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
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: pressed ? GOOGLE.bgPressed : GOOGLE.bg },
      ]}
    >
      <GoogleG width={20} height={20} />
      <Text style={styles.label} numberOfLines={1}>
        Google 계정으로 로그인
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    height: 48,
    width: "100%",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
    paddingHorizontal: 16,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: GOOGLE.border,
  },
  label: {
    fontFamily: "Roboto-Medium",
    fontSize: 14,
    lineHeight: 20,
    color: GOOGLE.text,
  },
});
