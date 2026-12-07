import { FlatList, RefreshControl, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useGetSentMessages } from "@/apis/messages";
import type { SentMessage } from "@/apis/types";
import Loading from "@/components/message/Loading";
import MessageItem from "@/components/message/MessageItem";
import StateMessage from "@/components/message/StateMessage";
import { queryKeys } from "@/constants/queryKeys";
import { usePullToRefresh } from "@/hooks/usePullToRefresh";
import { colors } from "@/styles/theme";

/**
 * 보낸 응원 (Figma: Sent - 목록 · Sent - 빈 화면)
 *
 * 로딩·빈 상태는 따로 state를 두지 않고 useGetSentMessages 결과에서 바로 나눈다.
 * - 처음 불러오는 중(isPending) → 로딩 배꽃
 * - 그 밖 → 목록. 메시지가 0개면 목록 자리에 빈 화면
 * 목록·빈 화면 모두 아래로 당겨서 새로고침할 수 있다(usePullToRefresh).
 * 시간이 지나면 보낸 응원에 반응이 달리므로 당겨서 새로 받아 본다.
 * 에러 토스트는 QueryCache의 onError가 공통으로 띄운다(src/apis/queryClient.ts).
 * 시연할 때 빈 화면은 src/mocks/scenario.ts의 emptySent로 켠다.
 */
export default function SentScreen() {
  const { top } = useSafeAreaInsets();
  const messagesQuery = useGetSentMessages();

  return (
    <View className="flex-1 bg-default">
      {/* Figma y64 = 상태 표시줄 + 16. 제목은 고정하고 목록만 스크롤한다. */}
      <View className="px-5" style={{ paddingTop: top + 16 }}>
        <Text accessibilityRole="header" className="text-title2 text-primary">
          보낸 응원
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
function MessageList({ messages }: { messages: SentMessage[] | undefined }) {
  const { refreshing, onRefresh } = usePullToRefresh(queryKeys.sentMessages);

  return (
    <FlatList
      data={messages ?? []}
      keyExtractor={(message) => message.id}
      // 제목 아래 12, 마지막 줄이 튀어나온 쓰기 버튼에 가리지 않게 아래 24
      // flexGrow: 빈 화면이 남은 높이를 다 채워 가운데에 오게
      contentContainerStyle={{ paddingTop: 12, paddingBottom: 24, flexGrow: 1 }}
      ListEmptyComponent={
        messages ? (
          <View className="flex-1 items-center justify-center px-5">
            <StateMessage
              title="아직 보낸 응원이 없어요"
              description="내가 쓴 메시지가 여기 모여요"
            />
          </View>
        ) : undefined
      }
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={onRefresh}
          tintColor={colors.icon.brand}
          colors={[colors.icon.brand]}
        />
      }
      renderItem={({ item }) =>
        item.status === "pending" ? (
          <MessageItem
            type="sentPending"
            body={item.body}
            createdAt={item.createdAt}
          />
        ) : (
          // 받은 반응은 개수만 보여 준다(보기만). 반응이 없으면 칩 줄이 없다.
          <MessageItem
            type="sentDelivered"
            body={item.body}
            createdAt={item.createdAt}
            deliveredCount={item.deliveredCount}
            reactions={item.reactions}
          />
        )
      }
    />
  );
}
