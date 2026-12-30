import { useState } from "react";
import { KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { api } from "./api";
import { errorText } from "./i18n";
import { useI18n } from "./i18n-context";
import { Icon } from "./icons";
import { districtOptions } from "./profile";
import { colors, gradients } from "./tokens";
import { Text, TextInput } from "./type";
import type { MeResponse } from "./types";

/** The screen after a new student's first login: name and district, then Home. */
export function CreateAccount({
  token,
  me,
  onSaved,
  onChangeNumber,
}: {
  token: string;
  me: MeResponse;
  onSaved: (user: MeResponse) => void;
  onChangeNumber: () => void;
}) {
  const insets = useSafeAreaInsets();
  const { lang, t } = useI18n();
  const [name, setName] = useState(me.name ?? "");
  const [district, setDistrict] = useState(me.district ?? "");
  const [choosing, setChoosing] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const options = districtOptions(lang);
  const chosen = options.find((option) => option.value === district)?.label ?? district;
  const ready = Boolean(name.trim() && district);

  async function save() {
    setBusy(true);
    setError(null);
    try {
      const body = JSON.stringify({ name: name.trim(), district });
      onSaved(await api<MeResponse>("/me", { method: "PATCH", body }, token));
    } catch (err) {
      setError(errorText(lang, err, "createFailed"));
      setBusy(false);
    }
  }

  return (
    <LinearGradient colors={[...gradients.hero]} style={{ flex: 1 }}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <ScrollView
          contentContainerStyle={{
            flexGrow: 1,
            paddingHorizontal: 22,
            paddingTop: insets.top + 18,
            paddingBottom: Math.max(insets.bottom, 16),
          }}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.mark}>
            <Text style={styles.markText}>S</Text>
          </View>
          <Text style={styles.title}>{t("createTitle")}</Text>
          <Text style={styles.sub}>{t("createSub")}</Text>

          <Text style={styles.label}>{t("yourName")}</Text>
          <TextInput
            value={name}
            onChangeText={setName}
            accessibilityLabel={t("yourName")}
            autoCapitalize="words"
            autoComplete="name"
            maxLength={80}
            placeholder={t("namePlaceholder")}
            placeholderTextColor={colors.mut2}
            style={[styles.field, styles.input]}
          />

          <Text style={styles.label}>{t("yourDistrict")}</Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`${t("yourDistrict")}: ${chosen || t("chooseDistrict")}`}
            onPress={() => setChoosing(true)}
            style={styles.field}
          >
            <Text style={[styles.value, chosen ? null : { color: colors.mut2 }]}>
              {chosen || t("chooseDistrict")}
            </Text>
            <Icon name="chevR" size={16} color={colors.mut} />
          </Pressable>

          {error ? <Text style={styles.error}>{error}</Text> : null}
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ disabled: busy || !ready }}
            disabled={busy || !ready}
            onPress={() => void save()}
            style={[styles.button, busy || !ready ? { opacity: 0.5 } : null]}
          >
            <Text style={styles.buttonText}>{t("createAccount")}</Text>
          </Pressable>
          <Pressable accessibilityRole="button" onPress={onChangeNumber} hitSlop={8} style={{ marginTop: 16 }}>
            <Text style={styles.link}>
              {t("changeNumber")} · {me.phone.replace(/^\+91(\d{5})/, "+91 $1 ")}
            </Text>
          </Pressable>
        </ScrollView>
      </KeyboardAvoidingView>

      <Modal visible={choosing} animationType="slide" onRequestClose={() => setChoosing(false)}>
        <View style={{ flex: 1, backgroundColor: colors.white, paddingTop: insets.top + 6 }}>
          <Pressable accessibilityRole="button" onPress={() => setChoosing(false)} style={styles.sheetHead}>
            <Icon name="chevL" size={18} color={colors.blue} />
            <Text style={styles.sheetTitle}>{t("chooseDistrict")}</Text>
          </Pressable>
          <ScrollView contentContainerStyle={{ paddingBottom: Math.max(insets.bottom, 16) }}>
            {options.map((option) => {
              const on = option.value === district;
              return (
                <Pressable
                  key={option.value}
                  accessibilityRole="button"
                  accessibilityState={{ selected: on }}
                  onPress={() => {
                    setDistrict(option.value);
                    setChoosing(false);
                  }}
                  style={[styles.option, on ? { backgroundColor: colors.blueXL } : null]}
                >
                  <Text style={[styles.optionText, on ? { color: colors.blue, fontWeight: "800" } : null]}>
                    {option.label}
                  </Text>
                  {on ? <Icon name="check" size={16} color={colors.blue} /> : null}
                </Pressable>
              );
            })}
          </ScrollView>
        </View>
      </Modal>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  mark: {
    width: 44,
    height: 44,
    borderRadius: 13,
    backgroundColor: colors.blue,
    alignItems: "center",
    justifyContent: "center",
  },
  markText: { color: colors.white, fontWeight: "800", fontSize: 20 },
  title: { fontSize: 24, fontWeight: "800", color: colors.ink, marginTop: 22, letterSpacing: -0.4 },
  sub: { color: colors.mut, marginTop: 6, lineHeight: 20, fontSize: 14, maxWidth: 300 },
  label: { marginTop: 22, fontWeight: "800", color: colors.ink, fontSize: 13 },
  field: {
    marginTop: 8,
    minHeight: 48,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: colors.line,
    backgroundColor: colors.white,
    paddingHorizontal: 14,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  input: { color: colors.ink, fontWeight: "700", fontSize: 15 },
  value: { flex: 1, color: colors.ink, fontWeight: "700", fontSize: 15 },
  error: { color: colors.red, marginTop: 12, fontSize: 13 },
  button: {
    marginTop: 24,
    height: 46,
    borderRadius: 14,
    backgroundColor: colors.blue,
    alignItems: "center",
    justifyContent: "center",
  },
  buttonText: { color: colors.white, fontWeight: "700", fontSize: 14.5 },
  link: { color: colors.blue, fontWeight: "700", fontSize: 13, textAlign: "center" },
  sheetHead: { flexDirection: "row", alignItems: "center", gap: 8, paddingHorizontal: 16, height: 48 },
  sheetTitle: { fontSize: 17, fontWeight: "800", color: colors.ink },
  option: {
    minHeight: 48,
    paddingHorizontal: 22,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderBottomWidth: 1,
    borderBottomColor: colors.line2,
  },
  optionText: { fontSize: 15, color: colors.ink2 },
});
