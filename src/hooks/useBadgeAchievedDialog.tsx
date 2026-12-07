import AsyncStorage from "@react-native-async-storage/async-storage";
import dayjs from "dayjs";
import { useEffect, useRef, useState } from "react";

import type { Badges } from "@/apis/types";
import AchievedBadge from "@/components/badge/AchievedBadge";
import { BADGES } from "@/constants/badges";
import { useDialogStore } from "@/stores/overlayStores";

// 뱃지 달성 다이얼로그를 마지막으로 본 시각. 이보다 늦게 받은 뱃지만 "새로 받음"이다.
const LAST_SEEN_KEY = "home:badgeLastSeenAt";

/**
 * 새로 받은 뱃지가 있으면 달성 다이얼로그를 띄운다.
 *
 * 뱃지를 줄지는 서버(목 어댑터)가 정하고, 앱은 "마지막으로 본 시각" 뒤에 받은 뱃지가 있는지만 본다.
 * - 처음 실행할 때는 지금 시각을 저장한다(예전에 받은 뱃지로 다이얼로그가 쏟아지지 않게).
 * - 한 번에 여러 개를 받았으면 받은 순서대로 하나씩 띄운다. 띄우는 순간 그 시각을 저장해서
 *   다이얼로그를 닫으면 다음 뱃지가 이어서 뜬다.
 *
 * @param badges useGetBadges의 data (불러오는 중이면 undefined)
 */
export function useBadgeAchievedDialog(badges: Badges | undefined) {
  const open = useDialogStore((s) => s.open);
  const dialogOpen = useDialogStore((s) => s.isOpen);
  // 마지막으로 본 시각. 화면에 그리는 값이 아니라서 ref에 둔다.
  const lastSeenAt = useRef<string | null>(null);
  // 저장소에서 다 읽었는지 (읽기 전에 비교하면 예전 뱃지로 다이얼로그가 뜰 수 있다)
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(LAST_SEEN_KEY)
      .then((saved) => {
        if (saved) {
          lastSeenAt.current = saved;
          return;
        }
        lastSeenAt.current = new Date().toISOString();
        return AsyncStorage.setItem(LAST_SEEN_KEY, lastSeenAt.current);
      })
      .catch(() => {
        lastSeenAt.current = new Date().toISOString();
      })
      .finally(() => setLoaded(true));
  }, []);

  useEffect(() => {
    // 다른 다이얼로그가 떠 있으면 그게 닫힌 뒤에(dialogOpen이 바뀌면 다시 돈다) 띄운다.
    const seen = lastSeenAt.current;
    if (!badges || !loaded || !seen || dialogOpen) return;

    const next = badges.earnedThisWeek
      .filter((item) => dayjs(item.earnedAt).isAfter(seen))
      .sort((a, b) => dayjs(a.earnedAt).diff(b.earnedAt))[0];
    if (!next) return;

    lastSeenAt.current = next.earnedAt;
    AsyncStorage.setItem(LAST_SEEN_KEY, next.earnedAt).catch(() => {});

    const { name, achievement } = BADGES[next.badge];
    open({
      title: `${name} 뱃지를 받았어요!`,
      description: achievement,
      image: <AchievedBadge badge={next.badge} />,
      primary: { label: "확인" },
    });
  }, [badges, loaded, dialogOpen, open]);
}
