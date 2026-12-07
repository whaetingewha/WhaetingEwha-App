import type { StoreApi, UseBoundStore } from "zustand";

import type { ModalState } from "@/stores/createModalStore";

/**
 * 오버레이를 열고 닫는 훅. 어떤 오버레이인지는 스토어를 넘겨서 정한다.
 *
 *   const dialog = useModal(useDialogStore);
 *   dialog.open({ title: "로그아웃할까요?", primary: { label: "로그아웃", onPress: logout }, secondary: { label: "취소" } });
 *
 * 스토어마다 open에 넣는 옵션 타입이 달라서, 다른 오버레이의 옵션을 넣으면 타입 에러가 난다.
 * 열렸는지가 필요하면 스토어에서 바로 읽는다: useDialogStore((s) => s.isOpen)
 */
export function useModal<P>(useStore: UseBoundStore<StoreApi<ModalState<P>>>) {
  const open = useStore((s) => s.open);
  const close = useStore((s) => s.close);
  return { open, close };
}
