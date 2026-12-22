import { colors } from "./tokens";
import { useCallback, useState } from "react";
import { RefreshControl, type RefreshControlProps } from "react-native";

export function usePullRefresh(load: () => Promise<void>) {
  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await load();
    } finally {
      setRefreshing(false);
    }
  }, [load]);

  return { refreshing, onRefresh };
}

export function PullRefresh({
  refreshing,
  onRefresh,
  offset = 0,
  ...rest
}: RefreshControlProps & { offset?: number }) {
  return (
    <RefreshControl
      {...rest}
      refreshing={refreshing}
      onRefresh={onRefresh}
      tintColor={colors.blue}
      colors={[colors.blue]}
      progressBackgroundColor={colors.white}
      progressViewOffset={offset}
    />
  );
}
