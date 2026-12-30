import { useEffect, useRef, useState, type ComponentRef } from "react";
import { AccessibilityInfo, Pressable, ScrollView, StyleSheet, useWindowDimensions, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { courseTitle } from "./i18n";
import { useI18n } from "./i18n-context";
import { Icon } from "./icons";
import { colors } from "./tokens";
import { Text } from "./type";

export type HomeCard = {
  id: string;
  title: string;
  titleAs: string | null;
  sub: string | null;
  kicker: string | null;
  badge: string | null;
  meta: string | null;
  theme: "blue" | "sky" | "mint" | "teal" | "indigo" | "green";
  link: string | null;
};

export type HomeContent = { promos: HomeCard[]; trending: HomeCard[] };

const THEMES: Record<HomeCard["theme"], readonly [string, string]> = {
  blue: ["#2F7BE0", "#5CB3F5"],
  sky: ["#1B60D8", "#63C4E8"],
  mint: ["#0F7F4B", "#3FC994"],
  teal: ["#0E6E7A", "#35BFB6"],
  indigo: ["#4A45B8", "#8A8BF2"],
  green: ["#0C6A42", "#5AC48C"],
};

const ROTATE_MS = 4200;
const GAP = 10;
const SIDE = 16;

export function PromoCarousel({ items, onOpen }: { items: HomeCard[]; onOpen: (link: string) => void }) {
  const { lang, t } = useI18n();
  const { width } = useWindowDimensions();
  const cardWidth = Math.round((width - SIDE * 2) * 0.88);
  const step = cardWidth + GAP;
  const scroller = useRef<ComponentRef<typeof ScrollView>>(null);
  const [index, setIndex] = useState(0);
  const [hold, setHold] = useState(false);
  const [still, setStill] = useState(false);

  useEffect(() => {
    void AccessibilityInfo.isReduceMotionEnabled().then(setStill);
  }, []);

  function jump(to: number) {
    scroller.current?.scrollTo({ x: to * step, animated: !still });
  }

  // Moves on by itself, and waits while a finger is on it.
  useEffect(() => {
    if (hold || still || items.length < 2) return;
    const timer = setTimeout(() => jump((index + 1) % items.length), ROTATE_MS);
    return () => clearTimeout(timer);
  }, [hold, still, index, items.length, step]); // eslint-disable-line react-hooks/exhaustive-deps

  if (items.length === 0) return null;
  return (
    <View>
      <ScrollView
        ref={scroller}
        horizontal
        showsHorizontalScrollIndicator={false}
        snapToInterval={step}
        decelerationRate="fast"
        contentContainerStyle={{ gap: GAP }}
        scrollEventThrottle={64}
        onScroll={(event) => {
          const next = Math.round(event.nativeEvent.contentOffset.x / step);
          setIndex(Math.max(0, Math.min(items.length - 1, next)));
        }}
        onTouchStart={() => setHold(true)}
        onTouchEnd={() => setHold(false)}
        onTouchCancel={() => setHold(false)}
      >
        {items.map((item) => (
          <Pressable
            key={item.id}
            accessibilityRole={item.link ? "link" : undefined}
            disabled={!item.link}
            onPress={() => item.link && onOpen(item.link)}
            style={{ width: cardWidth }}
          >
            <LinearGradient colors={[...THEMES[item.theme]]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.promo}>
              <View style={styles.glow} />
              {item.kicker || item.badge ? (
                <View style={styles.pills}>
                  {item.kicker ? <Text style={[styles.pill, styles.pillSolid]}>{item.kicker}</Text> : null}
                  {item.badge ? <Text style={styles.pill}>{item.badge}</Text> : null}
                </View>
              ) : null}
              <Text style={styles.promoTitle}>{courseTitle(lang, item.title, item.titleAs)}</Text>
              {item.sub ? <Text style={styles.promoSub}>{item.sub}</Text> : null}
              <View style={styles.promoFoot}>
                <Text style={styles.promoMeta}>{item.meta ?? ""}</Text>
                {item.link ? (
                  <View style={styles.go}>
                    <Icon name="chevR" size={14} color={colors.white} stroke={2.6} />
                  </View>
                ) : null}
              </View>
            </LinearGradient>
          </Pressable>
        ))}
      </ScrollView>
      {items.length > 1 ? (
        <View style={styles.dots}>
          {items.map((item, at) => (
            <Pressable
              key={item.id}
              accessibilityLabel={t("banner", { n: at + 1 })}
              hitSlop={{ top: 10, bottom: 10 }}
              onPress={() => jump(at)}
              style={styles.dotHit}
            >
              <View style={[styles.dot, at === index ? styles.dotOn : null]} />
            </Pressable>
          ))}
        </View>
      ) : null}
    </View>
  );
}

export function TrendingRow({ items, onOpen }: { items: HomeCard[]; onOpen: (link: string) => void }) {
  const { lang } = useI18n();
  if (items.length === 0) return null;
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: GAP, paddingBottom: 4 }}>
      {items.map((item, at) => (
        <Pressable
          key={item.id}
          accessibilityRole={item.link ? "link" : undefined}
          disabled={!item.link}
          onPress={() => item.link && onOpen(item.link)}
          style={styles.trend}
        >
          <LinearGradient colors={[...THEMES[item.theme]]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.thumb}>
            <Text style={styles.thumbText}>#{at + 1}</Text>
          </LinearGradient>
          <Text style={styles.trendTitle} numberOfLines={2}>
            {courseTitle(lang, item.title, item.titleAs)}
          </Text>
          {item.meta ? <Text style={styles.trendMeta}>{item.meta}</Text> : null}
        </Pressable>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  promo: { minHeight: 152, borderRadius: 20, padding: 16, justifyContent: "flex-end", overflow: "hidden" },
  glow: {
    position: "absolute",
    right: -46,
    top: -56,
    width: 170,
    height: 170,
    borderRadius: 85,
    backgroundColor: "rgba(255,255,255,0.16)",
  },
  pills: { flexDirection: "row", gap: 6, marginBottom: 10 },
  pill: {
    fontSize: 11,
    fontWeight: "800",
    color: colors.white,
    backgroundColor: "rgba(255,255,255,0.2)",
    borderRadius: 999,
    overflow: "hidden",
    paddingHorizontal: 9,
    paddingVertical: 3,
  },
  pillSolid: { backgroundColor: "rgba(255,255,255,0.92)", color: colors.deep },
  promoTitle: { fontSize: 20, fontWeight: "800", color: colors.white, letterSpacing: -0.3 },
  promoSub: { fontSize: 12.5, color: "rgba(255,255,255,0.88)", marginTop: 4 },
  promoFoot: { flexDirection: "row", alignItems: "center", gap: 8, marginTop: 10, minHeight: 26 },
  promoMeta: { flex: 1, fontSize: 12, fontWeight: "600", color: "rgba(255,255,255,0.9)" },
  go: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: "rgba(255,255,255,0.26)",
    alignItems: "center",
    justifyContent: "center",
  },
  dots: { flexDirection: "row", justifyContent: "center", marginTop: 4 },
  dotHit: { paddingHorizontal: 3, paddingVertical: 6 },
  dot: { width: 6, height: 6, borderRadius: 4, backgroundColor: "#C4D5E4" },
  dotOn: { width: 18, backgroundColor: colors.blue },
  trend: {
    width: 168,
    padding: 10,
    borderRadius: 16,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.line2,
  },
  thumb: { height: 68, borderRadius: 11, justifyContent: "flex-end", paddingHorizontal: 9, paddingVertical: 6 },
  thumbText: { color: colors.white, fontWeight: "800", fontSize: 15 },
  trendTitle: { fontSize: 13.5, fontWeight: "700", color: colors.ink, marginTop: 8 },
  trendMeta: { fontSize: 12, color: colors.mut, marginTop: 2 },
});
