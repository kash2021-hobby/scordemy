import { forwardRef, type ComponentRef } from "react";
import {
  Text as RNText,
  TextInput as RNTextInput,
  StyleSheet,
  type TextInputProps,
  type TextProps,
} from "react-native";

export type TextInputInstance = ComponentRef<typeof RNTextInput>;

const FIGTREE: Record<string, string> = {
  "100": "Figtree_400Regular",
  "200": "Figtree_400Regular",
  "300": "Figtree_400Regular",
  "400": "Figtree_400Regular",
  normal: "Figtree_400Regular",
  "500": "Figtree_500Medium",
  "600": "Figtree_600SemiBold",
  "700": "Figtree_700Bold",
  bold: "Figtree_700Bold",
  "800": "Figtree_800ExtraBold",
  "900": "Figtree_800ExtraBold",
};

function familyFor(style: TextProps["style"], mono?: boolean) {
  if (mono) return "JetBrainsMono_700Bold";
  const flat = StyleSheet.flatten(style) ?? {};
  if (flat.fontFamily) return flat.fontFamily;
  return FIGTREE[String(flat.fontWeight ?? "400")] ?? "Figtree_400Regular";
}

export function Text({ style, ...props }: TextProps) {
  return <RNText {...props} style={[{ fontFamily: familyFor(style) }, style]} />;
}

export const TextInput = forwardRef<TextInputInstance, TextInputProps & { mono?: boolean }>(function TextInput(
  { style, mono, ...props },
  ref,
) {
  return <RNTextInput ref={ref} {...props} style={[{ fontFamily: familyFor(style, mono) }, style]} />;
});
