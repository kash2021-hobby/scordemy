import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { t, type I18nKey, type I18nVars, type Lang } from "./i18n";
import { readLang, saveLang } from "./session";

type I18n = {
  lang: Lang;
  /** Changes this phone only. The caller saves it to the account. */
  setLang: (lang: Lang) => void;
  t: (key: I18nKey, vars?: I18nVars) => string;
};

const Ctx = createContext<I18n>({
  lang: "en",
  setLang: () => undefined,
  t: (key, vars) => t("en", key, vars),
});

/** Keeps the last language on the phone, so the login page can use it before anyone signs in. */
export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>("en");

  useEffect(() => {
    void readLang().then(setLangState);
  }, []);

  const setLang = useCallback((next: Lang) => {
    setLangState(next);
    void saveLang(next);
  }, []);

  const value = useMemo<I18n>(
    () => ({ lang, setLang, t: (key, vars) => t(lang, key, vars) }),
    [lang, setLang],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useI18n() {
  return useContext(Ctx);
}
