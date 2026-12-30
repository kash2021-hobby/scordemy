import { useEffect } from "react";
import { Platform } from "react-native";
import * as ScreenCapture from "expo-screen-capture";

/**
 * Handbook §12 — Android FLAG_SECURE on the PDF reader and mock screens.
 * Blocks screenshots and screen recording while the screen is open.
 * Web cannot set FLAG_SECURE; this hook is a no-op there.
 */
export function useSecureScreen() {
  useEffect(() => {
    if (Platform.OS === "web") return;
    void ScreenCapture.preventScreenCaptureAsync();
    return () => {
      void ScreenCapture.allowScreenCaptureAsync();
    };
  }, []);
}
