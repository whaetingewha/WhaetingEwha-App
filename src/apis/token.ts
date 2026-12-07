import * as SecureStore from "expo-secure-store";

const KEY = "accessToken";

// 매 요청마다 SecureStore를 읽지 않도록 메모리에 한 번 올려 둔다.
let cached: string | null | undefined;

/** 저장된 토큰. 없으면 null */
export async function getAccessToken(): Promise<string | null> {
  if (cached === undefined) {
    cached = await SecureStore.getItemAsync(KEY);
  }
  return cached;
}

/** 로그인하면 저장, 로그아웃하면 null로 지운다. */
export async function setAccessToken(token: string | null): Promise<void> {
  cached = token;
  if (token) {
    await SecureStore.setItemAsync(KEY, token);
  } else {
    await SecureStore.deleteItemAsync(KEY);
  }
}
