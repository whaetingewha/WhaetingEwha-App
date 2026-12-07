import { useEffect, useState } from "react";

/**
 * 지금 시각을 interval(ms)마다 다시 알려준다.
 * "13시간 남음"처럼 시간이 지나면 바뀌는 글자를 화면을 켜 둔 채로도 맞게 보여주려고 쓴다.
 */
export function useNow(interval = 60_000) {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), interval);
    return () => clearInterval(timer);
  }, [interval]);

  return now;
}
