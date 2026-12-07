import {
  useMutation,
  useQueryClient,
  type QueryKey,
} from "@tanstack/react-query";

/**
 * 목록을 아래로 당겨서 새로고침 (FlatList의 refreshControl에 연결)
 *
 * 당기면 그 목록의 캐시를 무효화(invalidateQueries)해서 서버에서 다시 받는다.
 * 스피너는 "당긴 동작"을 useMutation으로 감싸서 그 isPending으로만 보여 준다.
 * - 쿼리의 isRefetching을 쓰면 앱이 다시 앞으로 와서 자동으로 새로 받을 때도 스피너가 떠서 쓰지 않는다.
 * - isLoading은 데이터가 하나도 없을 때만 true라서 목록이 있을 때 당기면 스피너가 안 뜬다.
 * 실패해도 invalidateQueries는 에러를 던지지 않고, 공통 토스트는 QueryCache가 띄운다.
 */
export function usePullToRefresh(queryKey: QueryKey) {
  const queryClient = useQueryClient();
  const { mutate, isPending } = useMutation({
    mutationFn: () => queryClient.invalidateQueries({ queryKey }),
  });
  return { refreshing: isPending, onRefresh: () => mutate() };
}
