import { useMutation } from "@tanstack/react-query";
import { AxiosError, AxiosHeaders } from "axios";
import { useRouter } from "expo-router";
import { useState } from "react";
import {
  KeyboardAvoidingView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import Animated, { FadeIn, FadeOut } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { getRejectReason } from "@/apis/messages";
import type {
  MessageRejectedError,
  PostMessageRequest,
  RejectReason,
} from "@/apis/types";
import HelperText from "@/components/HelperText";
import PrimaryButton from "@/components/button/PrimaryButton";
import TextButton from "@/components/button/TextButton";
import Mascot from "@/components/home/Mascot";
import TextArea from "@/components/input/TextArea";
import Loading from "@/components/message/Loading";
import StateMessage from "@/components/message/StateMessage";
import { useKeyboardVisible } from "@/hooks/useKeyboardVisible";
import { duration } from "@/styles/theme";

const GUIDE_TEXT =
  "욕설이나 전화번호·학번 같은 개인정보가 있으면 보낼 수 없어요";

// 거절 사유 → 화면 문구. 서버(지금은 목 서버)는 422와 함께 사유 코드만 준다.
const REJECT_MESSAGES: Record<RejectReason, string> = {
  personalInfo: "개인정보가 들어 있어 보낼 수 없어요",
  profanity: "욕설이 들어 있어 보낼 수 없어요",
};

/**
 * [2-4 임시] 목 API를 붙이기 전까지 쓰는 가짜 보내기. 진짜 필터가 아니다.
 * 시연용으로 "010"이 들어 있으면 목 서버와 같은 모양(422 + MESSAGE_REJECTED)으로 거절한다.
 * 4-1에서 useMutation({ mutationFn: fakeSend }) 자리를 usePostMessage()로 바꾸면 화면은 그대로다.
 */
async function fakeSend({ body }: PostMessageRequest) {
  await new Promise((resolve) => setTimeout(resolve, 800));
  if (body.includes("010")) {
    const data: MessageRejectedError = {
      code: "MESSAGE_REJECTED",
      message: "개인정보가 포함되어 있습니다.",
      reason: "personalInfo",
    };
    throw new AxiosError(
      "Request failed with status code 422",
      AxiosError.ERR_BAD_REQUEST,
      undefined,
      undefined,
      {
        status: 422,
        statusText: "Unprocessable Entity",
        headers: {},
        config: { headers: new AxiosHeaders() },
        data,
      },
    );
  }
}

/**
 * 메시지 쓰기 (Figma: Write - 빈 화면 · 입력 중 · 보내는 중 · 거절 · 보냄)
 *
 * 화면이 들고 있는 state는 입력한 글(text) 하나뿐이다.
 * 보내는 중·거절·보냄은 따로 state를 두지 않고 useMutation 상태에서 바로 읽는다.
 * - 보내는 중 = isPending, 보냄 = isSuccess, 거절 = getRejectReason(error)
 * - 거절 뒤 글을 고치거나 "하나 더 쓰기"를 누르면 mutation.reset()으로 처음 상태로 돌린다.
 *
 * 탭 화면은 다른 탭으로 가도 내려가지 않아서, 쓰던 글과 보냄 화면이 그대로 남는다.
 */
export default function WriteScreen() {
  const router = useRouter();
  const [text, setText] = useState("");
  const sendMutation = useMutation({ mutationFn: fakeSend });

  // 422 거절일 때만 사유가 있다. 그 밖의 실패는 공통 토스트가 이미 띄웠다.
  const rejectReason = getRejectReason(sendMutation.error);

  const resetForm = () => {
    setText("");
    sendMutation.reset();
  };

  const handleChangeText = (next: string) => {
    setText(next);
    // 거절(또는 실패) 뒤 고치기 시작하면 빨간 테두리·사유를 푼다.
    if (sendMutation.isError) sendMutation.reset();
  };

  const handleSend = () => {
    sendMutation.mutate({ body: text.trim() });
  };

  const handleGoSent = () => {
    router.navigate("/sent");
    resetForm();
  };

  return (
    // 키보드가 올라오면 그만큼 아래 여백을 줘서 보내기 버튼을 키보드 위로 올린다.
    // Android(SDK 58)도 edge-to-edge라 창이 줄어들지 않으므로 두 플랫폼 모두 padding.
    <KeyboardAvoidingView behavior="padding" className="flex-1 bg-default">
      {/* 쓰기 ↔ 보냄은 화면 이동 없이 내용만 크로스페이드(duration/normal).
          겹쳐서 바뀌도록 둘 다 화면 전체를 덮는 절대 위치로 둔다. */}
      {sendMutation.isSuccess ? (
        <Animated.View
          key="sent"
          entering={FadeIn.duration(duration.normal)}
          exiting={FadeOut.duration(duration.normal)}
          style={StyleSheet.absoluteFill}
        >
          <SentView onGoSent={handleGoSent} onWriteAnother={resetForm} />
        </Animated.View>
      ) : (
        <Animated.View
          key="form"
          entering={FadeIn.duration(duration.normal)}
          exiting={FadeOut.duration(duration.normal)}
          style={StyleSheet.absoluteFill}
        >
          <WriteForm
            text={text}
            onChangeText={handleChangeText}
            onSend={handleSend}
            sending={sendMutation.isPending}
            rejectMessage={rejectReason ? REJECT_MESSAGES[rejectReason] : null}
          />
        </Animated.View>
      )}
    </KeyboardAvoidingView>
  );
}

type WriteFormProps = {
  text: string;
  onChangeText: (text: string) => void;
  onSend: () => void;
  sending: boolean;
  rejectMessage: string | null;
};

/** 빈 화면 · 입력 중 · 보내는 중 · 거절 */
function WriteForm({
  text,
  onChangeText,
  onSend,
  sending,
  rejectMessage,
}: WriteFormProps) {
  const { top } = useSafeAreaInsets();
  const keyboardVisible = useKeyboardVisible();
  const isEmpty = text.trim().length === 0;

  return (
    // 작은 화면에서 키보드가 열리면 다 안 들어갈 수 있어서 스크롤로 감싼다.
    // keyboardShouldPersistTaps="handled": 빈 곳을 누르면 키보드가 닫히고, 버튼은 한 번에 눌린다.
    <ScrollView
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={{
        flexGrow: 1,
        paddingHorizontal: 20,
        // Figma y64 = 상태 표시줄 + 16
        paddingTop: top + 16,
        // 키보드 닫힘: 탭 바 쓰기 버튼 위 16 / 열림: 키보드 위 12
        paddingBottom: keyboardVisible ? 12 : 16,
      }}
    >
      <Text className="text-title2 text-primary">벗에게 응원 보내기</Text>
      <Text className="mt-1 text-body2 text-secondary">
        랜덤한 벗에게 익명으로 전해져요
      </Text>

      <TextArea
        className="mt-5"
        value={text}
        onChangeText={onChangeText}
        error={rejectMessage !== null}
        // 보내는 동안에는 내용은 보이되 고칠 수 없게
        editable={!sending}
      />
      <HelperText className="mt-2" tone={rejectMessage ? "error" : "default"}>
        {rejectMessage ?? GUIDE_TEXT}
      </HelperText>

      {sending && <Loading className="mt-[38px] self-center" />}

      {/* 남는 공간을 채워 보내기 버튼을 아래로 민다 */}
      <View className="min-h-6 flex-1" />

      <PrimaryButton
        label="보내기"
        onPress={onSend}
        disabled={isEmpty || sending}
      />
    </ScrollView>
  );
}

type SentViewProps = {
  onGoSent: () => void;
  onWriteAnother: () => void;
};

/** 보냄 (완료 화면) */
function SentView({ onGoSent, onWriteAnother }: SentViewProps) {
  const { top } = useSafeAreaInsets();

  return (
    <View className="flex-1 px-5 pb-4" style={{ paddingTop: top }}>
      <View className="flex-1 justify-center">
        <StateMessage
          illustration={<Mascot pose="cheer" size={160} />}
          title="응원을 보냈어요"
          description="벗이 반응을 남기면 보낸 응원에서 볼 수 있어요"
        />
      </View>

      <View className="items-center gap-1">
        <PrimaryButton label="보낸 응원 보기" onPress={onGoSent} />
        {/* TextButton은 self-start라 가운데 정렬은 감싸는 View로 한다 */}
        <View>
          <TextButton
            tone="neutral"
            label="하나 더 쓰기"
            onPress={onWriteAnother}
          />
        </View>
      </View>
    </View>
  );
}
