import type { ReactNode } from "react";
import { Text, View } from "react-native";

import SitMascot from "../../../assets/svgs/mascots/sit.svg";

type StateMessageProps = {
  title: string;
  description?: string;
  /**
   * 위쪽 그림. 넘기지 않으면 앉아 있는 벗(160)을 그린다.
   * 완료 화면은 응원하는 벗을 넘기고, null을 넘기면 그림을 숨긴다.
   */
  illustration?: ReactNode;
  /** 아래 버튼 자리. 예: <TextButton label="설정에서 알림 켜기" /> */
  action?: ReactNode;
  /** 바깥 여백 등 위치 조정용 클래스 */
  className?: string;
};

/**
 * 상태 메시지 (Figma: stateMessage)
 * 그림 + 제목 + 설명 (+ 버튼). 빈 화면과 완료 화면(응원 보냄)에 함께 쓴다.
 * 화면 가운데에 놓는 일은 화면이 맡는다.
 */
export default function StateMessage({
  title,
  description,
  illustration = <SitMascot width={160} height={144} />,
  action,
  className = "",
}: StateMessageProps) {
  return (
    <View className={`w-full items-center gap-4 ${className}`}>
      {illustration}
      <View className="w-full items-center gap-1">
        <Text className="text-center text-body1Strong text-primary">
          {title}
        </Text>
        {description ? (
          <Text className="text-center text-body2 text-secondary">
            {description}
          </Text>
        ) : null}
      </View>
      {action}
    </View>
  );
}
