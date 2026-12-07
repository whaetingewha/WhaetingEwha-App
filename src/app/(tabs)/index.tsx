import { useCallback, useState } from "react";
import { View, type LayoutChangeEvent } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useGetBadges } from "@/apis/badges";
import { useGetClickerToday } from "@/apis/clicker";
import BadgeSheetContent from "@/components/home/BadgeSheetContent";
import BadgeSummary from "@/components/home/BadgeSummary";
import ClickerMessage from "@/components/home/ClickerMessage";
import ClickerStage from "@/components/home/ClickerStage";
import { getBloomState } from "@/components/home/PearBlossomClicker";
import TodayTitle from "@/components/home/TodayTitle";
import { useBadgeAchievedDialog } from "@/hooks/useBadgeAchievedDialog";
import { useClickBatcher } from "@/hooks/useClickBatcher";
import { useModal } from "@/hooks/useModal";
import { useNow } from "@/hooks/useNow";
import { useBottomSheetStore } from "@/stores/overlayStores";
import { formatRemaining } from "@/utils/date";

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

  // 콤보 = 이번에 연달아 누른 탭 수. 꽃잎에는 넣지 않고, 보내서 성공한 뒤에 서버 지수로 반영된다.
  // 모아 보내기·실패 시 합치기는 useClickBatcher가 맡는다.
  const { combo, tap } = useClickBatcher();

  // useCallback: 탭할 때마다(콤보 숫자) 홈이 다시 그려져도 뱃지 줄(memo)은 그대로 두려고
  const { open: openSheet } = sheet;
  const openBadgeSheet = useCallback(
    () => openSheet({ title: "나의 뱃지", content: <BadgeSheetContent /> }),
    [openSheet],
  );

  // 꽃잎 1장 = petalGoal(1886)번, 꽃 전체 = 5장. 불러오기 전에는 빈 꽃.
  const { progress, petal, petalScore, bloomed } = today
    ? getBloomState(today.score, today.petalGoal)
    : { progress: 0, petal: 0, petalScore: 0, bloomed: false };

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
                petal={petal}
                petalScore={petalScore}
                bloomed={bloomed}
                size={clickerSize}
                combo={combo}
                onTap={tap}
              />
            </View>
            <Gap grow={GAP.bottom} />
          </>
        )}
      </View>
    </View>
  );
}
