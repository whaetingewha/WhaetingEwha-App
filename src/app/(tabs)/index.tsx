import { useEffect, useRef, useState } from "react";
import { View, type LayoutChangeEvent } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useGetBadges } from "@/apis/badges";
import { useGetClickerToday, usePostClicks } from "@/apis/clicker";
import BadgeSheetContent from "@/components/home/BadgeSheetContent";
import BadgeSummary from "@/components/home/BadgeSummary";
import ClickerMessage from "@/components/home/ClickerMessage";
import ClickerStage from "@/components/home/ClickerStage";
import TodayTitle from "@/components/home/TodayTitle";
import { useBadgeAchievedDialog } from "@/hooks/useBadgeAchievedDialog";
import { useModal } from "@/hooks/useModal";
import { useNow } from "@/hooks/useNow";
import { useBottomSheetStore } from "@/stores/overlayStores";
import { formatRemaining } from "@/utils/date";

// 마지막 탭 뒤로 이만큼 아무 탭이 없으면 모인 탭을 한 번에 보낸다.
const SEND_DELAY = 2000;

/*
 * 반응형 배치
 * Figma 홈 시안(390 너비, 상태 바 아래 ~ 탭 바 위 721 높이)의 비율을 그대로 쓴다. 스크롤은 없다.
 * - 가로: 화면 너비의 %로 (뱃지 영역 87%, 구분선 좌우 5%, 뱃지 칸 = 너비 × 56/390)
 * - 세로: 글자 줄은 크기를 그대로 두고, 남는 높이를 클리커와 빈 간격이 시안 비율대로 나눠 가진다.
 *   빈 간격은 flexGrow에 시안 간격(px)을 넣어서 비율대로 늘거나 준다.
 */
const DESIGN = { width: 390, clicker: 280, badge: 56 };
// 시안의 세로 빈 간격(px). 위에서부터: 위 여백, 뱃지→구분선, 구분선→제목, 제목→문구, 문구→꽃, 꽃 아래
const GAP = {
  top: 7,
  badges: 33,
  title: 28,
  message: 52,
  clicker: 16,
  bottom: 96,
};
const GAP_TOTAL = Object.values(GAP).reduce((sum, value) => sum + value, 0);
// 크기가 정해진 줄: 뱃지 헤더 44 + 8 + 구분선 1 + 제목 블록 56 + 문구 자리 44 (+ 뱃지 칸)
const FIXED_ROWS = 44 + 8 + 1 + 56 + 44;
const MESSAGE_SLOT = 44;

function Gap({ grow }: { grow: number }) {
  return <View style={{ flexGrow: grow, flexShrink: 1 }} />;
}

export default function HomeScreen() {
  const { data: today } = useGetClickerToday();
  const { data: badges } = useGetBadges();
  const { mutate: postClicks } = usePostClicks();
  const sheet = useModal(useBottomSheetStore);
  const now = useNow();
  const { top } = useSafeAreaInsets();

  useBadgeAchievedDialog(badges);

  // 화면(탭 바 위, 상태 바 아래) 실제 크기를 재서 클리커·뱃지 크기를 정한다.
  const [area, setArea] = useState<{ width: number; height: number } | null>(
    null,
  );
  const handleLayout = (event: LayoutChangeEvent) => {
    const { width, height } = event.nativeEvent.layout;
    setArea((prev) =>
      prev?.width === width && prev?.height === height
        ? prev
        : { width, height },
    );
  };

  // 콤보 = 아직 안 보낸 내 탭 수. 꽃잎에는 넣지 않고, 보내서 성공한 뒤에 서버 지수로 반영된다.
  const [combo, setCombo] = useState(0);
  const pending = useRef(0);
  const sendTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const send = () => {
    const count = pending.current;
    pending.current = 0;
    setCombo(0);
    // 성공하면 usePostClicks가 오늘 지수 캐시를 바꾸고 뱃지를 다시 불러온다. 실패하면 전역 토스트.
    if (count > 0) postClicks({ count });
  };

  const handleTap = () => {
    pending.current += 1;
    setCombo(pending.current);
    clearTimeout(sendTimer.current);
    sendTimer.current = setTimeout(send, SEND_DELAY);
  };

  useEffect(() => () => clearTimeout(sendTimer.current), []);

  const openBadgeSheet = () =>
    sheet.open({ title: "나의 뱃지", content: <BadgeSheetContent /> });

  const progress = today ? Math.min(today.score / today.goal, 1) : 0;
  const bloomed = !!today && today.score >= today.goal;

  let badgeSize = 0;
  let clickerSize = 0;
  if (area) {
    badgeSize = Math.floor((area.width * DESIGN.badge) / DESIGN.width);
    // 너비 비율(72%)과, 높이에서 글자 줄을 뺀 나머지를 시안 비율로 나눈 값 중 작은 쪽
    const byWidth = (area.width * DESIGN.clicker) / DESIGN.width;
    const byHeight =
      ((area.height - FIXED_ROWS - badgeSize) * DESIGN.clicker) /
      (DESIGN.clicker + GAP_TOTAL);
    clickerSize = Math.floor(Math.min(byWidth, byHeight));
  }

  return (
    <View className="flex-1 bg-default" style={{ paddingTop: top }}>
      <View className="flex-1" onLayout={handleLayout}>
        {area && (
          <>
            <Gap grow={GAP.top} />
            <BadgeSummary
              badges={badges}
              badgeSize={badgeSize}
              now={now}
              onOpenAll={openBadgeSheet}
            />
            <Gap grow={GAP.badges} />
            <View className="mx-[5%] border-t border-default" />
            <Gap grow={GAP.title} />
            <TodayTitle
              remaining={
                today ? formatRemaining(today.resetAt, now) : undefined
              }
            />
            <Gap grow={GAP.message} />
            <View
              className="items-center justify-center"
              style={{ height: MESSAGE_SLOT }}
            >
              <ClickerMessage today={today} bloomed={bloomed} />
            </View>
            <Gap grow={GAP.clicker} />
            <View className="items-center">
              <ClickerStage
                today={today}
                progress={progress}
                bloomed={bloomed}
                size={clickerSize}
                combo={combo}
                onTap={handleTap}
              />
            </View>
            <Gap grow={GAP.bottom} />
          </>
        )}
      </View>
    </View>
  );
}
