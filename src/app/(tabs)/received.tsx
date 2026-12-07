import { useRouter } from "expo-router";
import { useState } from "react";
import {
  FlatList,
  RefreshControl,
  Text,
  View,
  type LayoutRectangle,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import {
  useDeleteReaction,
  useGetReceivedMessages,
  usePostReaction,
} from "@/apis/messages";
import { useGetSettings } from "@/apis/settings";
import type { ReceivedMessage } from "@/apis/types";
import TextButton from "@/components/button/TextButton";
import Loading from "@/components/message/Loading";
import MessageItem from "@/components/message/MessageItem";
import ReactionPicker from "@/components/message/ReactionPicker";
import StateMessage from "@/components/message/StateMessage";
import { queryKeys } from "@/constants/queryKeys";
import { useModal } from "@/hooks/useModal";
import { usePullToRefresh } from "@/hooks/usePullToRefresh";
import { usePopoverStore } from "@/stores/overlayStores";
import { colors } from "@/styles/theme";
import { formatNotificationTime } from "@/utils/date";

/** 설정을 아직 못 읽었을 때 쓰는 알림 시각 (목 설정의 처음 값과 같다) */
const DEFAULT_NOTIFICATION_TIME = "08:00";

/**
 * 받은 응원 (Figma: Received - 목록 · 반응 고르기 · 빈 화면 · 빈 화면(알림 꺼짐) · 로딩 · 에러 토스트)
 *
 * 로딩·에러·빈 상태는 따로 state를 두지 않고 useGetReceivedMessages 결과에서 바로 나눈다.
 * - 처음 불러오는 중(isPending) → 로딩 배꽃
 * - 그 밖 → 목록. 메시지가 0개면 목록 자리에 빈 화면 (알림이 꺼져 있으면 "설정에서 알림 켜기")
 * 목록·빈 화면 모두 아래로 당겨서 새로고침할 수 있다(usePullToRefresh).
 * 에러 토스트는 QueryCache의 onError가 공통으로 띄운다(src/apis/queryClient.ts).
 * 실패해도 이전 목록은 캐시에 남아 그대로 보인다. 처음부터 실패하면 빈 화면 없이 비워 두고, 당겨서 다시 시도한다.
 * 시연할 때 빈 화면·에러는 src/mocks/scenario.ts의 emptyReceived·failMode로 켠다.
 */
export default function ReceivedScreen() {
  const { top } = useSafeAreaInsets();
  const messagesQuery = useGetReceivedMessages();

  return (
    <View className="flex-1 bg-default">
      {/* Figma y64 = 상태 표시줄 + 16 */}
      <View className="px-5" style={{ paddingTop: top + 16 }}>
        <Text accessibilityRole="header" className="text-title2 text-primary">
          받은 응원
        </Text>
      </View>

      {messagesQuery.isPending ? (
        <View className="flex-1 items-center justify-center">
          <Loading />
        </View>
      ) : (
        <MessageList messages={messagesQuery.data} />
      )}
    </View>
  );
}

/** @param messages undefined면 처음부터 불러오지 못한 것(빈 화면 대신 비워 둔다) */
function MessageList({
  messages,
}: {
  messages: ReceivedMessage[] | undefined;
}) {
  const { refreshing, onRefresh } = usePullToRefresh(
    queryKeys.receivedMessages,
  );
  const popover = useModal(usePopoverStore);
  const popoverOpen = usePopoverStore((s) => s.isOpen);
  // 어느 메시지의 + 칩에서 팝오버를 열었는지. 그 칩만 눌린 색으로 둔다.
  const [pickingId, setPickingId] = useState<string | null>(null);
  const postReaction = usePostReaction();
  const deleteReaction = useDeleteReaction();

  /**
   * 메시지 하나의 반응 고르기를 연다.
   * 이미 단 반응은 피커에서 빼고(exclude), 고르면 팝오버를 닫고 반응을 단다.
   * 칩은 낙관적 업데이트라 누르자마자 목록 끝에 붙는다(고른 순서대로).
   */
  const openReactionPicker = (
    message: ReceivedMessage,
    anchor: LayoutRectangle,
  ) => {
    setPickingId(message.id);
    popover.open({
      anchor,
      content: (
        <ReactionPicker
          exclude={message.myReactions}
          onSelect={(type) => {
            popover.close();
            postReaction.mutate({ messageId: message.id, type });
          }}
        />
      ),
    });
  };

  return (
    <FlatList
      data={messages ?? []}
      keyExtractor={(message) => message.id}
      // 제목 아래 12, 마지막 줄이 튀어나온 쓰기 버튼에 가리지 않게 아래 24
      // flexGrow: 빈 화면이 남은 높이를 다 채워 가운데에 오게
      contentContainerStyle={{ paddingTop: 12, paddingBottom: 24, flexGrow: 1 }}
      ListEmptyComponent={messages ? <EmptyView /> : undefined}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={onRefresh}
          tintColor={colors.icon.brand}
          colors={[colors.icon.brand]}
        />
      }
      renderItem={({ item }) => (
        <MessageItem
          type="received"
          nickname={item.nickname}
          body={item.body}
          createdAt={item.createdAt}
          myReactions={item.myReactions}
          picking={popoverOpen && pickingId === item.id}
          onPressAdd={(anchor) => openReactionPicker(item, anchor)}
          // 이미 단 칩을 다시 누르면 그 반응만 취소한다.
          onPressReaction={(type) =>
            deleteReaction.mutate({ messageId: item.id, type })
          }
        />
      )}
    />
  );
}

/** 받은 응원이 없을 때. 알림이 꺼져 있으면 도착 시각 대신 설정으로 보내는 버튼을 보여 준다. */
function EmptyView() {
  const router = useRouter();
  const { data: settings } = useGetSettings();

  if (settings?.notificationEnabled === false) {
    return (
      <View className="flex-1 items-center justify-center px-5">
        <StateMessage
          title="아직 받은 응원이 없어요"
          description="알림을 켜면 매일 응원이 도착해요"
          action={
            <TextButton
              tone="brand"
              label="설정에서 알림 켜기"
              onPress={() => router.navigate("/settings")}
            />
          }
        />
      </View>
    );
  }

  const time = formatNotificationTime(
    settings?.notificationTime ?? DEFAULT_NOTIFICATION_TIME,
  );
  return (
    <View className="flex-1 items-center justify-center px-5">
      <StateMessage
        title="아직 받은 응원이 없어요"
        description={`매일 ${time}에 도착해요`}
      />
    </View>
  );
}
