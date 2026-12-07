import { useEffect, useState } from "react";
import { Keyboard, Platform } from "react-native";

/**
 * 키보드가 열려 있는지 알려 준다.
 * 커스텀 탭 바는 tabBarHideOnKeyboard 옵션이 먹지 않아서 직접 숨길 때 쓴다.
 * iOS는 키보드가 올라오기 "직전"(will) 이벤트가 있어 더 자연스럽고, Android는 did 이벤트만 있다.
 */
export function useKeyboardVisible() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const showEvent =
      Platform.OS === "ios" ? "keyboardWillShow" : "keyboardDidShow";
    const hideEvent =
      Platform.OS === "ios" ? "keyboardWillHide" : "keyboardDidHide";
    const showSub = Keyboard.addListener(showEvent, () => setVisible(true));
    const hideSub = Keyboard.addListener(hideEvent, () => setVisible(false));
    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, []);

  return visible;
}
