import { useCallback, useEffect, useRef, useState } from "react";
import { AppState } from "react-native";

import { usePostClicks } from "@/apis/clicker";
import { useAuthStore } from "@/stores/authStore";

// 마지막 탭 뒤로 이만큼 아무 탭이 없으면 모인 탭을 한 번에 보낸다.
const SEND_DELAY = 2000;

/**
 * 배꽃 클리커 탭을 모아서 보낸다.
 *
 * 왜 모아서 보내나: 탭마다 요청을 보내면 빠르게 연타할 때 요청이 수십 개 생긴다.
 * 그래서 탭 수만 세다가, 2초 동안 탭이 없으면 한 번에 { count }로 보낸다.
 *
 * - 앱이 백그라운드로 가거나 홈이 사라지면(로그아웃 등) 기다리지 않고 바로 보낸다.
 *   (앱이 꺼지면 아직 안 보낸 탭이 사라지므로)
 * - 보내기에 실패하면 그 개수를 다시 쌓아 두고 다음 전송에 합친다. 실패 토스트는 공통 토스트가 띄운다.
 * - 꽃잎에는 아직 안 보낸 탭을 넣지 않는다. 보내서 성공하면 usePostClicks가 오늘 지수 캐시를 바꾼다.
 *
 * @returns combo: 화면에 보여 줄 콤보 숫자(이번에 연달아 누른 탭 수), tap: 탭할 때 부를 함수
 */
export function useClickBatcher() {
  const { mutateAsync: postClicks } = usePostClicks();
  // 아직 보내지 않은 탭 수(실패해서 되돌아온 수 포함). 화면에 그리는 값이 아니라 ref에 둔다.
  const pending = useRef(0);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  // 콤보 숫자는 화면에 그리는 값이라 state. 보낼 때 0으로 돌아간다.
  const [combo, setCombo] = useState(0);

  // 모인 탭을 지금 보낸다. 안에서 ref·setState·mutateAsync만 써서 함수가 바뀌지 않는다(useCallback).
  const send = useCallback(() => {
    clearTimeout(timer.current);
    const count = pending.current;
    pending.current = 0;
    setCombo(0);
    if (count === 0) return;
    // 로그아웃 뒤에는 보낼 수 없다(토큰 없음).
    if (!useAuthStore.getState().isLoggedIn) return;

    // mutate의 onError는 여러 번 부르면 마지막 호출에만 불려서, 호출마다 결과를 받는 mutateAsync를 쓴다.
    postClicks({ count }).catch(() => {
      pending.current += count;
    });
  }, [postClicks]);

  // useCallback: 함수가 매번 바뀌면, 이 함수를 받는 배꽃(memo)이 탭마다 다시 그려진다.
  const tap = useCallback(() => {
    pending.current += 1;
    setCombo((value) => value + 1);
    clearTimeout(timer.current);
    timer.current = setTimeout(send, SEND_DELAY);
  }, [send]);

  useEffect(() => {
    const subscription = AppState.addEventListener("change", (state) => {
      if (state !== "active") send();
    });
    return () => {
      subscription.remove();
      send();
    };
  }, [send]);

  return { combo, tap };
}
