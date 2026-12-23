"use client";

import { api, loadMe, readCachedMe } from "./api";
import { type I18nKey, type Lang, t } from "./i18n";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

const Ctx = createContext<{ lang: Lang; setLang: (lang: Lang) => Promise<void>; t: (key: I18nKey) => string }>({
  lang: "en",
  setLang: async () => undefined,
  t: (key) => t("en", key),
});

export function I18nProvider({ children }: { children: React.ReactNode }) {
  const cached = typeof window !== "undefined" ? readCachedMe() : null;
  const [lang, setLangState] = useState<Lang>(cached?.lang === "as" ? "as" : "en");

  useEffect(() => {
    loadMe()
      .then((user) => {
        const next = user.lang === "as" ? "as" : "en";
        setLangState(next);
        document.documentElement.lang = next;
      })
      .catch(() => undefined);
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.classList.toggle("lang-as", lang === "as");
  }, [lang]);

  const setLang = useCallback(async (next: Lang) => {
    setLangState(next);
    document.documentElement.lang = next;
    await api("/me", { method: "PATCH", body: JSON.stringify({ lang: next }) }).catch(() => undefined);
    await loadMe().catch(() => undefined);
  }, []);

  const value = useMemo(
    () => ({ lang, setLang, t: (key: I18nKey) => t(lang, key) }),
    [lang, setLang],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useI18n() {
  return useContext(Ctx);
}
