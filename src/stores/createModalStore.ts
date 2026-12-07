import { create } from "zustand";

// 모달 하나의 전역 상태 틀. 다이얼로그·바텀시트·팝오버·토스트가 모두 이 틀을 쓴다.
// P = 열 때 넘기는 내용(옵션) 타입.
export type ModalState<P> = {
  isOpen: boolean;
  props: P | null;
  open: (props: P) => void;
  close: () => void;
};

/**
 * 모달 종류마다 스토어를 하나씩 만든다.
 * 쓰는 쪽은 이 스토어를 import해서 useModal(useDialogStore)처럼 넘긴다.
 *
 * close()는 isOpen만 끄고 props는 남겨 둔다.
 * 닫히는 애니메이션(바텀시트가 내려가는 동안 등)에도 내용이 그대로 보여야 하기 때문이다.
 */
export const createModalStore = <P>() =>
  create<ModalState<P>>()((set) => ({
    isOpen: false,
    props: null,
    open: (props) => set({ isOpen: true, props }),
    close: () => set({ isOpen: false }),
  }));
