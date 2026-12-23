export type Lang = "en" | "as";

export const STRINGS = {
  en: {
    language: "Language",
    english: "English",
    assamese: "অসমীয়া",
    results: "Mock results",
    noResults: "Sit a mock and your scores will show here.",
    instalments: "Instalments",
    noInstalments: "No instalment plan on this batch yet.",
    locked: "Unlocks after the mock",
    daysLeft: "days left",
  },
  as: {
    language: "ভাষা",
    english: "English",
    assamese: "অসমীয়া",
    results: "মক ফলাফল",
    noResults: "মক দিয়াৰ পিছত স্ক’ৰ ইয়াত দেখা যাব।",
    instalments: "কিস্তি",
    noInstalments: "এই বেটচত কিস্তি নাই।",
    locked: "মকৰ পিছত খুলিব",
    daysLeft: "দিন বাকী",
  },
} as const;

export function t(lang: Lang, key: keyof typeof STRINGS.en) {
  return (lang === "as" ? STRINGS.as : STRINGS.en)[key];
}

export function courseTitle(lang: Lang, name: string, nameAs?: string | null) {
  if (lang === "as" && nameAs) return nameAs;
  return name;
}
