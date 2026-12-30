"use client";

import { api, loadMe, readCachedMe } from "./api";
import { type I18nKey, type I18nVars, type Lang, t } from "./i18n";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

/** The language last used in this browser. The login page needs it before anyone signs in. */
const LANG_KEY = "scordemy.lang";

type Translate = (key: I18nKey, vars?: I18nVars) => string;

const Ctx = createContext<{ lang: Lang; setLang: (lang: Lang) => Promise<void>; t: Translate }>({
  lang: "en",
  setLang: async () => undefined,
  t: (key, vars) => t("en", key, vars),
});

function storedLang(): Lang {
  return localStorage.getItem(LANG_KEY) === "as" ? "as" : "en";
}

/** `guest` is for the login page: it reads and writes this browser only, not an account. */
export function I18nProvider({ children, guest = false }: { children: React.ReactNode; guest?: boolean }) {
  const [lang, setLangState] = useState<Lang>("en");

  useEffect(() => {
    if (guest) {
      setLangState(storedLang());
      return;
    }
    const cached = readCachedMe();
    if (cached?.lang === "as") setLangState("as");
    loadMe()
      .then((user) => {
        const next = user.lang === "as" ? "as" : "en";
        setLangState(next);
        localStorage.setItem(LANG_KEY, next);
      })
      .catch(() => undefined);
  }, [guest]);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.classList.toggle("lang-as", lang === "as");
    // Staff pages are English only, so leave the page as it was.
    return () => {
      document.documentElement.lang = "en";
      document.documentElement.classList.remove("lang-as");
    };
  }, [lang]);

  const setLang = useCallback(
    async (next: Lang) => {
      setLangState(next);
      localStorage.setItem(LANG_KEY, next);
      if (guest) return;
      await api("/me", { method: "PATCH", body: JSON.stringify({ lang: next }) }).catch(() => undefined);
      await loadMe().catch(() => undefined);
    },
    [guest],
  );

  const value = useMemo(
    () => ({ lang, setLang, t: (key: I18nKey, vars?: I18nVars) => t(lang, key, vars) }),
    [lang, setLang],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useI18n() {
  return useContext(Ctx);
}
