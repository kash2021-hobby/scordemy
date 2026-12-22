import { colors } from "./tokens";
import { Icon, type IconName } from "./icons";
import { Text } from "./type";
import { Pressable, StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export type StudentTab = "home" | "journey" | "gk" | "mocks" | "you";

const TABS: Array<{ id: StudentTab; label: string; icon: IconName }> = [
  { id: "home", label: "Home", icon: "home" },
  { id: "journey", label: "Journey", icon: "route" },
  { id: "gk", label: "GK", icon: "book" },
  { id: "mocks", label: "Mocks", icon: "clip" },
  { id: "you", label: "You", icon: "user" },
];

export function TabBar({ tab, onTab }: { tab: StudentTab; onTab: (tab: StudentTab) => void }) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.bar, { marginBottom: Math.max(insets.bottom, 14) }]}>
      {TABS.map((item) => {
        const on = tab === item.id;
        return (
          <Pressable key={item.id} onPress={() => onTab(item.id)} style={[styles.item, on ? styles.on : null]}>
            <Icon name={item.icon} size={21} color={on ? colors.blue : colors.mut2} stroke={on ? 2.4 : 2} />
            <Text style={[styles.label, on ? styles.onText : null]}>{item.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    marginHorizontal: 12,
    paddingVertical: 7,
    paddingHorizontal: 4,
    borderRadius: 26,
    backgroundColor: "rgba(255,255,255,0.94)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.9)",
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
    shadowColor: "#1756A0",
    shadowOpacity: 0.13,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 8 },
    elevation: 8,
  },
  item: {
    alignItems: "center",
    gap: 3,
    minWidth: 52,
    paddingVertical: 6,
    paddingHorizontal: 4,
    borderRadius: 18,
  },
  on: { backgroundColor: colors.blueL },
  label: { fontSize: 10.5, fontWeight: "600", color: colors.mut2 },
  onText: { color: colors.blue },
});
