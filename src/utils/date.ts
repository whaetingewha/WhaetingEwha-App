import dayjs from "dayjs";

/**
 * 메시지 시각 표기 (받은 응원·보낸 응원 공통)
 * - 1분 안: "방금 전"
 * - 1시간 안: "n분 전"
 * - 24시간 안: "n시간 전"
 * - 7일 안: "n일 전"
 * - 그 외: "12.06. 13:51" (올해가 아니면 "2025.12.06. 13:51")
 *
 * @param iso 메시지를 쓴 시각 (ISO 문자열)
 * @param now 기준 시각. 테스트할 때만 넘긴다.
 */
export function formatMessageTime(
  iso: string,
  now: dayjs.ConfigType = undefined,
): string {
  const time = dayjs(iso);
  const base = dayjs(now);

  const minutes = base.diff(time, "minute");
  if (minutes < 1) return "방금 전";
  if (minutes < 60) return `${minutes}분 전`;

  const hours = base.diff(time, "hour");
  if (hours < 24) return `${hours}시간 전`;

  const days = base.diff(time, "day");
  if (days < 7) return `${days}일 전`;

  return time.isSame(base, "year")
    ? time.format("MM.DD. HH:mm")
    : time.format("YYYY.MM.DD. HH:mm");
}

/**
 * 알림 시각("HH:mm", 24시간)을 문구용으로 바꾼다. 받은 응원 빈 화면 "매일 아침 8시에 도착해요"에 쓴다.
 * - 5~11시 "아침", 12~17시 "오후", 18~21시 "저녁", 그 외 "밤"
 * - 분이 있으면 붙인다: "08:30" → "아침 8시 30분"
 */
export function formatNotificationTime(time: string): string {
  const [hour, minute] = time.split(":").map(Number);
  const period =
    hour >= 5 && hour < 12
      ? "아침"
      : hour >= 12 && hour < 18
        ? "오후"
        : hour >= 18 && hour < 22
          ? "저녁"
          : "밤";
  const hour12 = hour % 12 === 0 ? 12 : hour % 12;
  return minute ? `${period} ${hour12}시 ${minute}분` : `${period} ${hour12}시`;
}
