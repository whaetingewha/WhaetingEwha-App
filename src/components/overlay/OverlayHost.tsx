import { useEffect } from "react";
import { BackHandler, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import {
  useBottomSheetStore,
  useDialogStore,
  usePopoverStore,
  useToastStore,
} from "@/stores/overlayStores";
import { size, space } from "@/styles/theme";

import BottomSheet from "./BottomSheet";
import Dialog from "./Dialog";
import Dim from "./Dim";
import Popover from "./Popover";
import Toast, { NETWORK_ERROR_MESSAGE } from "./Toast";

const TOAST_DURATION = 3000;
// Figma 시안: 토스트 아래 끝이 탭 바 위 32. 가운데 쓰기 버튼(20 튀어나옴)과도 겹치지 않는다.
const TOAST_GAP = space[8];

/**
 * 전역 오버레이를 그리는 곳. src/app/_layout.tsx에서 Stack 뒤에 한 번만 둔다.
 * Stack 뒤에 있어서 탭 바까지 덮는다.
 *
 * RN Modal 대신 화면 전체를 덮는 뷰로 그린다.
 * 그래야 Reanimated의 entering/exiting이 그대로 동작해서, 닫히는 애니메이션이 끝난 뒤에 사라진다.
 *
 * 겹치는 순서(아래 → 위): 바텀시트(gorhom이 따로 그림) → 토스트 → 다이얼로그 → 팝오버
 */
export default function OverlayHost() {
  const dialog = useDialogStore();
  const sheet = useBottomSheetStore();
  const popover = usePopoverStore();
  const toast = useToastStore();
  const { bottom } = useSafeAreaInsets();

  // 토스트는 3초 뒤 닫는다. 보이는 중에 다시 열면(props가 바뀜) 처음부터 다시 센다.
  const { isOpen: toastOpen, props: toastProps, close: closeToast } = toast;
  useEffect(() => {
    if (!toastOpen) return;
    const timer = setTimeout(closeToast, TOAST_DURATION);
    return () => clearTimeout(timer);
  }, [toastOpen, toastProps, closeToast]);

  // Android 뒤로가기: 위에 있는 것부터 하나씩 닫는다.
  useEffect(() => {
    const sub = BackHandler.addEventListener("hardwareBackPress", () => {
      const p = usePopoverStore.getState();
      if (p.isOpen) {
        p.close();
        return true;
      }
      const d = useDialogStore.getState();
      if (d.isOpen) {
        // 바깥 탭으로 못 닫는 다이얼로그는 뒤로가기로도 못 닫는다(버튼을 꼭 고르게).
        if (d.props?.dismissOnBackdrop !== false) d.close();
        return true;
      }
      const s = useBottomSheetStore.getState();
      if (s.isOpen) {
        s.close();
        return true;
      }
      return false;
    });
    return () => sub.remove();
  }, []);

  const dialogDismissible = dialog.props?.dismissOnBackdrop !== false;

  return (
    <>
      <BottomSheet
        isOpen={sheet.isOpen}
        title={sheet.props?.title ?? ""}
        onDismiss={sheet.close}
      >
        {sheet.props?.content}
      </BottomSheet>

      <View pointerEvents="box-none" style={StyleSheet.absoluteFill}>
        {toast.isOpen && (
          <Toast
            message={toast.props?.message ?? NETWORK_ERROR_MESSAGE}
            bottomOffset={
              toast.props?.bottomOffset ??
              size.tabBarHeight + bottom + TOAST_GAP
            }
          />
        )}

        {/* Dim과 Dialog를 감싸지 않고 나란히 둔다. 감싸면 닫힐 때 둘의 exiting 애니메이션이 돌지 않는다. */}
        {dialog.isOpen && dialog.props && (
          <Dim onPress={dialogDismissible ? dialog.close : undefined} />
        )}
        {dialog.isOpen && dialog.props && (
          <Dialog {...dialog.props} onClose={dialog.close} />
        )}

        {popover.isOpen && popover.props && (
          <Popover
            // 다른 요소에서 다시 열면 새로 재서 그린다.
            key={`${popover.props.anchor.x},${popover.props.anchor.y}`}
            anchor={popover.props.anchor}
            onClose={popover.close}
          >
            {popover.props.content}
          </Popover>
        )}
      </View>
    </>
  );
}
