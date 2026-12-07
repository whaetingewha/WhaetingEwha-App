import type { ReactNode } from "react";
import type { LayoutRectangle } from "react-native";

import { createModalStore } from "./createModalStore";

// 오버레이 종류별 전역 스토어. 실제 화면은 src/components/overlay/OverlayHost.tsx가 한 번만 그린다.
// 열고 닫기: const dialog = useModal(useDialogStore); dialog.open({ ... })
// 열렸는지 읽기: useDialogStore((s) => s.isOpen)

export type DialogAction = {
  label: string;
  /** 버튼을 누르면 다이얼로그를 먼저 닫고 이 함수를 부른다. "취소"처럼 닫기만 하면 생략한다. */
  onPress?: () => void;
};

export type DialogOptions = {
  title: string;
  description?: string;
  /** 위쪽 그림(96). 넘기면 켜지고, 안 넘기면 꺼진다. (뱃지 달성) */
  image?: ReactNode;
  primary: DialogAction;
  /** 아래 보조 텍스트 버튼. 넘기면 켜지고, 안 넘기면 꺼진다. (다음에·취소) */
  secondary?: DialogAction;
  /** false면 바깥(딤)을 탭하거나 Android 뒤로가기를 눌러도 닫히지 않는다. (알림 권한) */
  dismissOnBackdrop?: boolean;
};

export type BottomSheetOptions = {
  title: string;
  content: ReactNode;
};

export type PopoverOptions = {
  /** 누른 요소의 화면 위치(measureInWindow 결과). 이 바로 아래에 붙여 띄운다. */
  anchor: LayoutRectangle;
  content: ReactNode;
};

export type ToastOptions = {
  /** 안 넘기면 공통 에러 문구 */
  message?: string;
  /** 화면 아래에서 토스트 아래 끝까지 거리. 안 넘기면 탭 바 위 32. (탭 바 없는 로그인 화면용) */
  bottomOffset?: number;
};

export const useDialogStore = createModalStore<DialogOptions>();
export const useBottomSheetStore = createModalStore<BottomSheetOptions>();
export const usePopoverStore = createModalStore<PopoverOptions>();
export const useToastStore = createModalStore<ToastOptions>();
