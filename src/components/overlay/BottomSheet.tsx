import {
  BottomSheetBackdrop,
  BottomSheetModal,
  BottomSheetView,
  type BottomSheetBackdropProps,
} from "@gorhom/bottom-sheet";
import { useEffect, useRef, type ReactNode } from "react";
import { Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { colors, radius, space } from "@/styles/theme";

type BottomSheetProps = {
  isOpen: boolean;
  title: string;
  /** 쓸어내리기·바깥 탭으로 닫혔을 때 (스토어 상태를 맞추기 위해) */
  onDismiss: () => void;
  children: ReactNode;
};

// 핸들: 높이 20 안에 36×4 막대
function SheetHandle() {
  return (
    <View className="h-5 items-center justify-center">
      <View
        className="h-1 w-9 rounded-full"
        style={{ backgroundColor: colors.border.default }}
      />
    </View>
  );
}

// 딤: 검정 40%, 바깥을 탭하면 닫힌다. 시트가 올라오는 정도에 맞춰 진해진다.
function SheetBackdrop(props: BottomSheetBackdropProps) {
  return (
    <BottomSheetBackdrop
      {...props}
      appearsOnIndex={0}
      disappearsOnIndex={-1}
      opacity={0.4}
      pressBehavior="close"
    />
  );
}

/**
 * 바텀시트 (Figma: bottomSheet)
 * @gorhom/bottom-sheet의 BottomSheetModal을 감싼다. 그림자 없이 위 모서리 24.
 * 핸들 + 제목(56) + 내용. 높이는 내용에 맞춘다.
 * 아래로 쓸어내리거나 바깥을 탭하면 닫힌다.
 *
 * gorhom은 ref.present()/dismiss()로 열고 닫는다.
 * 여기서 isOpen을 보고 대신 불러 주므로 쓰는 쪽은 ref를 몰라도 된다.
 */
export default function BottomSheet({
  isOpen,
  title,
  onDismiss,
  children,
}: BottomSheetProps) {
  const ref = useRef<BottomSheetModal>(null);
  const { bottom } = useSafeAreaInsets();

  useEffect(() => {
    if (isOpen) {
      ref.current?.present();
    } else {
      ref.current?.dismiss();
    }
  }, [isOpen]);

  return (
    <BottomSheetModal
      ref={ref}
      enableDynamicSizing
      enablePanDownToClose
      onDismiss={onDismiss}
      handleComponent={SheetHandle}
      backdropComponent={SheetBackdrop}
      backgroundStyle={{
        backgroundColor: colors.bg.surface,
        borderTopLeftRadius: radius.sheet,
        borderTopRightRadius: radius.sheet,
      }}
    >
      <BottomSheetView style={{ paddingBottom: space[8] + bottom }}>
        <View className="h-14 justify-center px-5">
          <Text className="text-title3 text-primary">{title}</Text>
        </View>
        <View className="px-5">{children}</View>
      </BottomSheetView>
    </BottomSheetModal>
  );
}
