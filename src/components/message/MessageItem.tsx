import { memo } from "react";
import { Text, View, type LayoutRectangle } from "react-native";

import ReactionChip from "./ReactionChip";
import { REACTION_TYPES, type ReactionType } from "@/constants/reactions";
import { formatMessageTime } from "@/utils/date";

type MessageItemProps = {
  className?: string;
  body: string;
  createdAt: string;
} & (
  | {
      /** 받은 응원 */
      type: "received";
      /** 랜덤 닉네임. 예: "따뜻한 벗" */
      nickname: string;
      /** 내가 단 반응들 (여러 개 가능) */
      myReactions: ReactionType[];
      /** + 칩을 눌렀을 때. 칩 위치를 받아 반응 고르기 팝오버를 띄운다. */
      onPressAdd: (anchor: LayoutRectangle) => void;
      /** 이 메시지의 반응 고르기 팝오버가 열려 있는지. + 칩을 눌린 색으로 둔다. */
      picking?: boolean;
      /** 내가 단 반응 칩을 눌렀을 때 (반응 취소) */
      onPressReaction: (reaction: ReactionType) => void;
    }
  | {
      /** 보낸 응원, 아직 아무에게도 안 감 */
      type: "sentPending";
    }
  | {
      /** 보낸 응원, 전달됨 */
      type: "sentDelivered";
      /** 받은 사람 수 */
      deliveredCount: number;
      /** 받은 반응과 개수. 비어 있으면 반응 줄을 그리지 않는다. */
      reactions: { type: ReactionType; count: number }[];
    }
);

/** 윗줄 왼쪽 글자: 닉네임 또는 전달 상태 */
function getLabel(props: MessageItemProps) {
  switch (props.type) {
    case "received":
      return props.nickname;
    case "sentPending":
      return "전달 전";
    case "sentDelivered":
      return `${props.deliveredCount}명에게 전달됨`;
  }
}

/**
 * 메시지 목록 한 줄 (Figma: message/item)
 * 좌우 20, 위아래 16, 아래 1px 구분선.
 * FlatList에서 같은 props면 다시 그리지 않도록 memo로 감싼다.
 */
function MessageItem(props: MessageItemProps) {
  const { body, createdAt, className = "" } = props;

  return (
    <View
      className={`gap-2 border-b border-default bg-surface px-5 py-4 ${className}`}
    >
      <View className="flex-row items-center justify-between gap-2">
        {/* 닉네임과 전달 상태는 위계를 나누지 않고 같은 스타일로 쓴다 */}
        <Text
          className="shrink text-body2Strong text-primary"
          numberOfLines={1}
        >
          {getLabel(props)}
        </Text>
        <Text className="text-caption text-secondary">
          {formatMessageTime(createdAt)}
        </Text>
      </View>

      <Text className="text-body1 text-primary">{body}</Text>

      {props.type === "received" && (
        <View className="flex-row flex-wrap gap-2 pt-1">
          {/* 반응 5개를 다 달면 더 고를 게 없으니 + 칩을 숨긴다 */}
          {props.myReactions.length < REACTION_TYPES.length && (
            <ReactionChip
              type="add"
              active={props.picking}
              onPress={props.onPressAdd}
            />
          )}
          {props.myReactions.map((reaction) => (
            <ReactionChip
              key={reaction}
              type="mine"
              reaction={reaction}
              onPress={() => props.onPressReaction(reaction)}
            />
          ))}
        </View>
      )}

      {props.type === "sentDelivered" && props.reactions.length > 0 && (
        <View className="flex-row flex-wrap gap-2 pt-1">
          {props.reactions.map(({ type, count }) => (
            <ReactionChip
              key={type}
              type="count"
              reaction={type}
              count={count}
            />
          ))}
        </View>
      )}
    </View>
  );
}

export default memo(MessageItem);
