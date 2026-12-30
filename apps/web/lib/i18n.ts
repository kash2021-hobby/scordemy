/**
 * Student strings in English and Assamese (F07).
 * apps/web/lib/i18n.ts and apps/mobile/src/i18n.ts are the same file.
 * Change both together. i18n.test.ts fails when they differ.
 */
export type Lang = "en" | "as";

const EN = {
  // Navigation
  navHome: "Home",
  navBatch: "My batch",
  navGk: "GK & CA",
  navGkShort: "GK",
  navMocks: "Mock tests",
  navMocksShort: "Mocks",
  navJourney: "Journey",
  navYou: "You",
  student: "Student",
  logout: "Log out",
  journeySoon: "Journey opens in a later phase. Home, batch, GK, and You are ready now.",

  // Login
  loginTitle: "Log in to Scordemy",
  loginSub: "One login for students, teachers, counselors and admins. We'll open the right space for you.",
  loginTagline: "Learn for Assam's government exams, in Assamese and English.",
  phoneLabel: "Your phone number",
  phoneHint: "No password. We send a 6-digit code.",
  changeNumber: "Change number",
  verifyOtp: "Verify OTP",
  codeSentTo: "Code sent to",
  codeSent: "Code sent to your phone",
  enterCode: "Enter the 6-digit code",
  resendIn: "Resend in {time}",
  resendOtp: "Resend OTP",
  verifyContinue: "Verify & continue",
  sendOtp: "Send OTP",
  onePhone: "One phone, one account. Signing in on a new phone signs out the old one.",
  numberDecides: "Your number decides what you can see",
  sendFailed: "Could not send the code",
  verifyFailed: "Could not verify",
  meFailed: "Could not load your account.",
  pullRetry: "Pull down to try again.",

  // New student, after the first login
  createTitle: "Create your account",
  createSub: "You're new here. Tell us your name and district to start.",
  yourName: "Your name",
  namePlaceholder: "Full name",
  yourDistrict: "Your district",
  chooseDistrict: "Choose your district",
  createAccount: "Create account",
  createFailed: "Could not save your details",

  // Home
  morning: "Good morning",
  afternoon: "Good afternoon",
  evening: "Good evening",
  continueBatch: "Continue your batch.",
  keepStreak: "Let's keep the streak going.",
  dayStreak: "{n}-day streak",
  continueWhere: "Continue where you stopped",
  upToDate: "You are up to date on this course.",
  noAccess: "Your batch timeline opens after access is granted.",
  gkToday: "GK today",
  gkNew: "{n} new",
  mockTests: "Mock tests",
  onTimeline: "{n} on the timeline",
  myBatch: "My batch",
  courseOne: "{n} course",
  courseMany: "{n} courses",
  myDoubts: "My doubts",
  doubtsSoon: "Opens with the learning track",
  todayCa: "Today's current affairs",
  openBook: "Open book",
  isNew: "NEW",
  noCa: "No current-affairs chapter is published yet.",
  pay: "Pay",
  payNow: "Pay now",
  nextInstalment: "Next instalment",
  dueOn: "Due {date}",
  keepsAccess: "keeps your access active",
  startingSoon: "Starting soon",
  trending: "Trending this week",
  banner: "Banner {n}",
  offers: "Offers & events",
  offersEmpty: "Batch offers and events appear here when they are published.",
  upNext: "Up next",

  // Batch
  videoN: "Video {n}",
  videosCount: "{n} videos",
  locked: "Unlocks after the mock",
  noCourse: "You do not have a live batch yet. It opens here after access is granted.",
  metaMin: "{n} min",
  metaChapters: "{n} chapters",
  metaQuestions: "{n} Q",

  // Player
  loadingPlayer: "Loading player…",
  openVideoFrom: "Open a video from",
  play: "Play",
  pause: "Pause",
  back10: "Back 10 seconds",
  forward10: "Forward 10 seconds",
  fullScreen: "Full screen",
  seekBar: "Video position",
  chapters: "Chapters",
  chapterOne: "{n} chapter",
  chapterMany: "{n} chapters",
  jumpAnywhere: "Jump anywhere",
  notes: "Notes",
  chapterNotes: "Chapter notes · PDF",
  open: "Open",
  videoFailed: "Could not open the video.",

  // Notes reader
  pageSheet: "Page sheet · {n} pages",
  watermarked: "Watermarked notes",
  pageOf: "Page {n} of {total}",
  previousPage: "Previous page",
  nextPage: "Next page",
  openingNotes: "Opening notes…",
  numberPrinted: "Your number is printed on each page",
  notesMissing: "Notes file is missing.",
  notesFailed: "Could not open notes",
  linkExpired: "This file link has expired.",
  download: "Download",
  back: "Back",

  // GK
  caBook: "The Scordemy CA Book",
  pagesCount: "{n} pages",
  newEveryMorning: "a new chapter every morning",
  searchGk: "Search chapters and tags…",
  noGk: "No chapter is open for you yet.",
  noMatch: "Nothing matches your search.",
  read: "Read",
  percentRead: "{n}% read",
  review: "Review",
  markRead: "Mark as read",

  // Mocks
  notOpenYet: "Not open yet",
  openNow: "Open now",
  closed: "Closed",
  noMocks: "No mock tests are open for you yet. They appear on the batch timeline as they release.",
  courseMocks: "Course mocks",
  noCourseMocks: "No course mocks yet.",
  weeklyTest: "Weekly general test",
  backToMocks: "Back to mocks",
  questions: "Questions",
  duration: "Duration",
  perWrong: "Per wrong",
  instructions: "Instructions",
  ruleTimer: "The timer runs on the server. Leaving the test does not pause it.",
  ruleMarks: "+1 for a correct answer, {neg} for a wrong one, 0 if you skip.",
  ruleReview: "Use “Mark for review” to come back to a question later.",
  ruleOnce: "You get one attempt. The test is submitted automatically when time runs out.",
  opening: "Opening…",
  startTest: "Start test",
  result: "Result",
  lockedShort: "Locked",
  resume: "Resume",
  start: "Start",
  mockMeta: "{min} min · {q} questions · negative {neg}",
  mockTest: "Mock test",
  questionOf: "Question {n} of {total}",
  palette: "Question palette",
  answeredMarked: "{a} answered · {m} marked",
  unmark: "Unmark",
  markReview: "Mark for review",
  saveNext: "Save & next",
  submitting: "Submitting…",
  submit: "Submit",
  submitTest: "Submit test",
  autoSave: "Answers save automatically. The timer is on our server. Closing the test does not stop it.",
  mockOpenFailed: "Could not open the test",
  mockNotFound: "This test is not in your list.",
  closedBefore: "The test closed before submitting.",
  submitFailed: "Could not submit.",
  mockResult: "Mock result",
  released: "Released",
  yourScore: "Your score",
  rank: "Rank",
  ofTotal: "of {n}",
  topPercent: "Top {n}%",
  accuracy: "Accuracy {n}%",
  negative: "{n} negative",
  noNegative: "No negative",
  resultCounts: "{c} correct · {w} wrong · {s} skipped",
  weakOne: "One chapter needs work",
  weakMany: "{n} chapters need work",
  correctIs: "Correct: {text}",
  resultsShared: "Results are shared with the admin and your counselor.",

  // You
  language: "Language",
  english: "English",
  assamese: "অসমীয়া",
  paid: "Paid",
  free: "Free",
  access: "Access",
  accessUntil: "Access until",
  noGrant: "No live grant yet",
  daysLeft: "days left",
  results: "Mock results",
  latestRank: "Latest rank",
  noResults: "Sit a mock and your scores will show here.",
  instalments: "Instalments",
  instalmentN: "Instalment {n}",
  noInstalments: "No instalment plan on this batch yet.",
} as const;

export type I18nKey = keyof typeof EN;

const AS: Record<I18nKey, string> = {
  // Navigation
  navHome: "ঘৰ",
  navBatch: "মোৰ বেটচ",
  navGk: "GK আৰু CA",
  navGkShort: "GK",
  navMocks: "মক পৰীক্ষা",
  navMocksShort: "মক",
  navJourney: "যাত্ৰা",
  navYou: "আপুনি",
  student: "শিক্ষাৰ্থী",
  logout: "লগ আউট",
  journeySoon: "যাত্ৰা পিছৰ পৰ্যায়ত খুলিব। ঘৰ, বেটচ, GK আৰু আপুনি এতিয়াই ব্যৱহাৰ কৰিব পাৰে।",

  // Login
  loginTitle: "Scordemy-ত লগ ইন কৰক",
  loginSub: "শিক্ষাৰ্থী, শিক্ষক, কাউন্সেলৰ আৰু এডমিন, সকলোৰে বাবে একেটাই লগ ইন। আমি আপোনাক সঠিক ঠাইলৈ লৈ যাম।",
  loginTagline: "অসমৰ চৰকাৰী পৰীক্ষাৰ বাবে অসমীয়া আৰু ইংৰাজীত পঢ়ক।",
  phoneLabel: "আপোনাৰ ফোন নম্বৰ",
  phoneHint: "পাছৱৰ্ড নালাগে। আমি 6টা সংখ্যাৰ এটা ক’ড পঠাম।",
  changeNumber: "নম্বৰ সলনি কৰক",
  verifyOtp: "OTP পৰীক্ষা কৰক",
  codeSentTo: "ক’ড পঠোৱা হৈছে",
  codeSent: "আপোনাৰ ফোনলৈ ক’ড পঠোৱা হৈছে",
  enterCode: "6টা সংখ্যাৰ ক’ডটো দিয়ক",
  resendIn: "{time} পিছত আকৌ পঠাব পাৰিব",
  resendOtp: "OTP আকৌ পঠাওক",
  verifyContinue: "পৰীক্ষা কৰি আগবাঢ়ক",
  sendOtp: "OTP পঠাওক",
  onePhone: "এটা ফোন, এটা একাউণ্ট। নতুন ফোনত লগ ইন কৰিলে পুৰণি ফোনটো লগ আউট হ’ব।",
  numberDecides: "আপুনি কি চাব পাৰিব সেয়া আপোনাৰ নম্বৰে ঠিক কৰে",
  sendFailed: "ক’ড পঠাব পৰা নগ’ল",
  verifyFailed: "পৰীক্ষা কৰিব পৰা নগ’ল",
  meFailed: "আপোনাৰ একাউণ্ট খুলিব পৰা নগ’ল।",
  pullRetry: "আকৌ চেষ্টা কৰিবলৈ তললৈ টানক।",

  // New student, after the first login
  createTitle: "আপোনাৰ একাউণ্ট খোলক",
  createSub: "আপুনি ইয়াত নতুন। আৰম্ভ কৰিবলৈ আপোনাৰ নাম আৰু জিলা জনাওক।",
  yourName: "আপোনাৰ নাম",
  namePlaceholder: "সম্পূৰ্ণ নাম",
  yourDistrict: "আপোনাৰ জিলা",
  chooseDistrict: "আপোনাৰ জিলা বাছক",
  createAccount: "একাউণ্ট খোলক",
  createFailed: "আপোনাৰ তথ্য সাঁচিব পৰা নগ’ল",

  // Home
  morning: "সুপ্ৰভাত",
  afternoon: "শুভ দুপৰীয়া",
  evening: "শুভ সন্ধিয়া",
  continueBatch: "আপোনাৰ বেটচ অব্যাহত ৰাখক।",
  keepStreak: "ধাৰাটো অব্যাহত ৰাখক।",
  dayStreak: "{n} দিনৰ ধাৰা",
  continueWhere: "য’ত ৰৈছিল তাৰ পৰাই আৰম্ভ কৰক",
  upToDate: "এই পাঠ্যক্ৰমৰ সকলো আপুনি চাই শেষ কৰিছে।",
  noAccess: "এক্সেছ পোৱাৰ পিছত বেটচ টাইমলাইন খুলিব।",
  gkToday: "আজিৰ GK",
  gkNew: "{n}টা নতুন",
  mockTests: "মক পৰীক্ষা",
  onTimeline: "টাইমলাইনত {n}টা",
  myBatch: "মোৰ বেটচ",
  courseOne: "{n}টা পাঠ্যক্ৰম",
  courseMany: "{n}টা পাঠ্যক্ৰম",
  myDoubts: "মোৰ সন্দেহ",
  doubtsSoon: "পিছৰ পৰ্যায়ত খুলিব",
  todayCa: "আজিৰ সাম্প্ৰতিক ঘটনা",
  openBook: "কিতাপ খোলক",
  isNew: "নতুন",
  noCa: "সাম্প্ৰতিক ঘটনাৰ কোনো অধ্যায় এতিয়াও প্ৰকাশ হোৱা নাই।",
  pay: "পেমেণ্ট",
  payNow: "এতিয়া দিয়ক",
  nextInstalment: "পিছৰ কিস্তি",
  dueOn: "শেষ তাৰিখ {date}",
  keepsAccess: "এক্সেছ সক্ৰিয় ৰাখে",
  startingSoon: "সোনকালে আৰম্ভ হ’ব",
  trending: "এই সপ্তাহত জনপ্ৰিয়",
  banner: "বেনাৰ {n}",
  offers: "অফাৰ আৰু অনুষ্ঠান",
  offersEmpty: "বেটচৰ অফাৰ আৰু অনুষ্ঠান প্ৰকাশ হ’লে ইয়াত দেখা যাব।",
  upNext: "ইয়াৰ পিছত",

  // Batch
  videoN: "ভিডিঅ’ {n}",
  videosCount: "{n}টা ভিডিঅ’",
  locked: "মকৰ পিছত খুলিব",
  noCourse: "আপোনাৰ এতিয়াও কোনো সক্ৰিয় বেটচ নাই। এক্সেছ পোৱাৰ পিছত ইয়াত খুলিব।",
  metaMin: "{n} মিনিট",
  metaChapters: "{n}টা অধ্যায়",
  metaQuestions: "{n}টা প্ৰশ্ন",

  // Player
  loadingPlayer: "প্লেয়াৰ খুলি আছে…",
  openVideoFrom: "ইয়াৰ পৰা এটা ভিডিঅ’ খোলক:",
  play: "চলাওক",
  pause: "ৰখাওক",
  back10: "10 ছেকেণ্ড পিছলৈ",
  forward10: "10 ছেকেণ্ড আগলৈ",
  fullScreen: "সম্পূৰ্ণ স্ক্ৰীন",
  seekBar: "ভিডিঅ’ৰ স্থান",
  chapters: "অধ্যায়",
  chapterOne: "{n}টা অধ্যায়",
  chapterMany: "{n}টা অধ্যায়",
  jumpAnywhere: "যিকোনো ঠাইলৈ যাওক",
  notes: "ন’টছ",
  chapterNotes: "অধ্যায়ৰ ন’টছ · PDF",
  open: "খোলক",
  videoFailed: "ভিডিঅ’টো খুলিব পৰা নগ’ল।",

  // Notes reader
  pageSheet: "{n} পৃষ্ঠা",
  watermarked: "ৱাটাৰমাৰ্ক থকা ন’টছ",
  pageOf: "পৃষ্ঠা {n} / {total}",
  previousPage: "আগৰ পৃষ্ঠা",
  nextPage: "পিছৰ পৃষ্ঠা",
  openingNotes: "ন’টছ খুলি আছে…",
  numberPrinted: "প্ৰতিটো পৃষ্ঠাত আপোনাৰ নম্বৰ ছপা থাকে",
  notesMissing: "ন’টছৰ ফাইলটো পোৱা নগ’ল।",
  notesFailed: "ন’টছ খুলিব পৰা নগ’ল",
  linkExpired: "এই ফাইলৰ লিংকৰ সময় শেষ হৈছে।",
  download: "ডাউনল’ড",
  back: "উভতি যাওক",

  // GK
  caBook: "Scordemy CA কিতাপ",
  pagesCount: "{n} পৃষ্ঠা",
  newEveryMorning: "প্ৰতিদিনে পুৱা এটা নতুন অধ্যায়",
  searchGk: "অধ্যায় আৰু টেগ বিচাৰক…",
  noGk: "আপোনাৰ বাবে এতিয়াও কোনো অধ্যায় খোলা নাই।",
  noMatch: "আপোনাৰ সন্ধানৰ লগত একো মিলা নাই।",
  read: "পঢ়া হ’ল",
  percentRead: "{n}% পঢ়া হ’ল",
  review: "আকৌ চাওক",
  markRead: "পঢ়া বুলি চিহ্নিত কৰক",

  // Mocks
  notOpenYet: "এতিয়াও খোলা নাই",
  openNow: "এতিয়া খোলা আছে",
  closed: "বন্ধ",
  noMocks: "আপোনাৰ বাবে এতিয়াও কোনো মক পৰীক্ষা খোলা নাই। মুকলি হ’লে বেটচ টাইমলাইনত দেখা যাব।",
  courseMocks: "পাঠ্যক্ৰমৰ মক",
  noCourseMocks: "পাঠ্যক্ৰমৰ কোনো মক এতিয়াও নাই।",
  weeklyTest: "সাপ্তাহিক সাধাৰণ পৰীক্ষা",
  backToMocks: "মকলৈ উভতি যাওক",
  questions: "প্ৰশ্ন",
  duration: "সময়",
  perWrong: "প্ৰতিটো ভুলত",
  instructions: "নিৰ্দেশনা",
  ruleTimer: "সময় চাৰ্ভাৰত চলে। পৰীক্ষা এৰি গ’লেও সময় নৰয়।",
  ruleMarks: "শুদ্ধ উত্তৰত +1, ভুল উত্তৰত {neg}, এৰি দিলে 0।",
  ruleReview: "প্ৰশ্ন এটালৈ পিছত উভতি আহিবলৈ “পিছত চাম” টিপক।",
  ruleOnce: "আপুনি এবাৰেই পৰীক্ষা দিব পাৰিব। সময় শেষ হ’লে নিজে নিজে জমা হ’ব।",
  opening: "খুলি আছে…",
  startTest: "পৰীক্ষা আৰম্ভ কৰক",
  result: "ফলাফল",
  lockedShort: "লক",
  resume: "পুনৰ আৰম্ভ",
  start: "আৰম্ভ",
  mockMeta: "{min} মিনিট · {q}টা প্ৰশ্ন · ঋণাত্মক {neg}",
  mockTest: "মক পৰীক্ষা",
  questionOf: "প্ৰশ্ন {n} / {total}",
  palette: "প্ৰশ্নৰ তালিকা",
  answeredMarked: "{a}টা উত্তৰ দিয়া · {m}টা চিহ্নিত",
  unmark: "চিহ্ন আঁতৰাওক",
  markReview: "পিছত চাম",
  saveNext: "ছেভ কৰি পিছৰটো",
  submitting: "জমা হৈ আছে…",
  submit: "জমা দিয়ক",
  submitTest: "পৰীক্ষা জমা দিয়ক",
  autoSave: "উত্তৰ নিজে নিজে ছেভ হয়। সময় আমাৰ চাৰ্ভাৰত চলে। পৰীক্ষা বন্ধ কৰিলেও সময় নৰয়।",
  mockOpenFailed: "পৰীক্ষাটো খুলিব পৰা নগ’ল",
  mockNotFound: "এই পৰীক্ষাটো আপোনাৰ তালিকাত নাই।",
  closedBefore: "জমা দিয়াৰ আগতেই পৰীক্ষা বন্ধ হ’ল।",
  submitFailed: "জমা দিব পৰা নগ’ল।",
  mockResult: "মকৰ ফলাফল",
  released: "প্ৰকাশিত",
  yourScore: "আপোনাৰ স্ক’ৰ",
  rank: "স্থান",
  ofTotal: "/ {n}",
  topPercent: "শীৰ্ষ {n}%",
  accuracy: "শুদ্ধতা {n}%",
  negative: "{n} ঋণাত্মক",
  noNegative: "ঋণাত্মক নাই",
  resultCounts: "{c}টা শুদ্ধ · {w}টা ভুল · {s}টা এৰা",
  weakOne: "এটা অধ্যায়ত অধিক চৰ্চা লাগে",
  weakMany: "{n}টা অধ্যায়ত অধিক চৰ্চা লাগে",
  correctIs: "শুদ্ধ উত্তৰ: {text}",
  resultsShared: "ফলাফল এডমিন আৰু আপোনাৰ কাউন্সেলৰে চাব পাৰে।",

  // You
  language: "ভাষা",
  english: "English",
  assamese: "অসমীয়া",
  paid: "পেইড",
  free: "ফ্ৰী",
  access: "এক্সেছ",
  accessUntil: "এক্সেছ থাকিব",
  noGrant: "এতিয়াও কোনো সক্ৰিয় এক্সেছ নাই",
  daysLeft: "দিন বাকী",
  results: "মক ফলাফল",
  latestRank: "শেহতীয়া স্থান",
  noResults: "মক দিয়াৰ পিছত আপোনাৰ স্ক’ৰ ইয়াত দেখা যাব।",
  instalments: "কিস্তি",
  instalmentN: "কিস্তি {n}",
  noInstalments: "এই বেটচত এতিয়াও কিস্তিৰ পৰিকল্পনা নাই।",
};

export const STRINGS: Record<Lang, Record<I18nKey, string>> = { en: EN, as: AS };

export type I18nVars = Record<string, string | number>;

export function t(lang: Lang, key: I18nKey, vars?: I18nVars): string {
  const text = STRINGS[lang][key] ?? EN[key];
  if (!vars) return text;
  return text.replace(/\{(\w+)\}/g, (whole, name: string) => (name in vars ? String(vars[name]) : whole));
}

export function courseTitle(lang: Lang, name: string, nameAs?: string | null) {
  if (lang === "as" && nameAs) return nameAs;
  return name;
}

/** Server messages a student can see. The API answers in English. */
const SERVER_AS: Record<string, string> = {
  "That code is not valid.": "ক’ডটো শুদ্ধ নহয়।",
  "That code has expired.": "ক’ডটোৰ সময় শেষ হৈছে।",
  "Too many tries. Wait 15 minutes.": "বহুবাৰ চেষ্টা কৰা হৈছে। 15 মিনিট ৰওক।",
  "Too many codes. Wait 10 minutes.": "বহুতো ক’ড পঠোৱা হৈছে। 10 মিনিট ৰওক।",
  "Wait 30 seconds before resending.": "আকৌ পঠোৱাৰ আগতে 30 ছেকেণ্ড ৰওক।",
  "Enter a valid Indian mobile number.": "এটা শুদ্ধ ভাৰতীয় ম’বাইল নম্বৰ দিয়ক।",
  "Sign in required.": "লগ ইন কৰক।",
  "You do not have access to this course.": "এই পাঠ্যক্ৰমত আপোনাৰ এক্সেছ নাই।",
  "You do not have access to this file.": "এই ফাইলত আপোনাৰ এক্সেছ নাই।",
  "You do not have access to this chapter.": "এই অধ্যায়ত আপোনাৰ এক্সেছ নাই।",
  "This file link has expired.": "এই ফাইলৰ লিংকৰ সময় শেষ হৈছে।",
  "File not found.": "ফাইলটো পোৱা নগ’ল।",
  "Course not found.": "পাঠ্যক্ৰমটো পোৱা নগ’ল।",
  "Video not found in this course.": "এই পাঠ্যক্ৰমত ভিডিঅ’টো পোৱা নগ’ল।",
  "Unlocks after the mock": "মকৰ পিছত খুলিব",
  "Unlocks after the mock.": "মকৰ পিছত খুলিব।",
  "Mock not found.": "মকটো পোৱা নগ’ল।",
  "The test has closed.": "পৰীক্ষাটো বন্ধ হৈছে।",
  "Your time is up.": "আপোনাৰ সময় শেষ হৈছে।",
  "The connection is too slow. Try again.": "সংযোগ বহুত লেহেমীয়া। আকৌ চেষ্টা কৰক।",
  "No connection. Check your internet and try again.": "ইণ্টাৰনেট সংযোগ নাই। ইণ্টাৰনেট চাওক আৰু আকৌ চেষ্টা কৰক।",
  "This test has no questions yet.": "এই পৰীক্ষাত এতিয়াও কোনো প্ৰশ্ন নাই।",
  "This attempt is already submitted.": "এই পৰীক্ষা ইতিমধ্যে জমা দিয়া হৈছে।",
  "The weekly test opens for paid batches first.": "সাপ্তাহিক পৰীক্ষা প্ৰথমে পেইড বেটচৰ বাবে খোলে।",
  "Your batch access is not active.": "আপোনাৰ বেটচৰ এক্সেছ সক্ৰিয় নহয়।",
};

/** A server message in the student's language. An unknown message stays in English. */
export function serverText(lang: Lang, message: string): string {
  if (lang === "en") return message;
  if (message.startsWith("Could not reach")) return "চাৰ্ভাৰৰ লগত সংযোগ নহ’ল। ইণ্টাৰনেট চাওক আৰু আকৌ চেষ্টা কৰক।";
  return SERVER_AS[message] ?? message;
}

/** The message of a failed request, in the student's language. */
export function errorText(lang: Lang, error: unknown, fallback: I18nKey): string {
  return error instanceof Error && error.message ? serverText(lang, error.message) : t(lang, fallback);
}

const MONTHS_EN = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];
const MONTHS_AS = [
  "জানুৱাৰী",
  "ফেব্ৰুৱাৰী",
  "মাৰ্চ",
  "এপ্ৰিল",
  "মে’",
  "জুন",
  "জুলাই",
  "আগষ্ট",
  "ছেপ্টেম্বৰ",
  "অক্টোবৰ",
  "নৱেম্বৰ",
  "ডিচেম্বৰ",
];

const INDIA_MS = 5.5 * 60 * 60 * 1000;

/** Year, month (0 to 11) and day in India, from a day ("2026-12-19") or a full timestamp. */
function indiaDate(value: string) {
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    const [year, month, day] = value.split("-").map(Number);
    return { year, month: month - 1, day };
  }
  const at = new Date(new Date(value).getTime() + INDIA_MS);
  return { year: at.getUTCFullYear(), month: at.getUTCMonth(), day: at.getUTCDate() };
}

export function shortMonth(lang: Lang, value: string): string {
  const { month } = indiaDate(value);
  return lang === "as" ? MONTHS_AS[month] : MONTHS_EN[month].slice(0, 3);
}

export function dayNumber(value: string): string {
  return String(indiaDate(value).day);
}

/** "5 Dec" */
export function shortDay(lang: Lang, value: string): string {
  return `${dayNumber(value)} ${shortMonth(lang, value)}`;
}

/** "5 Dec 2026" */
export function fullDay(lang: Lang, value: string): string {
  return `${shortDay(lang, value)} ${indiaDate(value).year}`;
}

/** "December 2026" */
export function monthYear(lang: Lang, value: string): string {
  const { month, year } = indiaDate(value);
  return `${lang === "as" ? MONTHS_AS[month] : MONTHS_EN[month]} ${year}`;
}

/** The greeting key for the time in India. */
export function greetingKey(now = new Date()): I18nKey {
  const hour = new Date(now.getTime() + INDIA_MS).getUTCHours();
  if (hour < 12) return "morning";
  if (hour < 17) return "afternoon";
  return "evening";
}

export type TimelineMeta = {
  type: "video" | "pdf" | "session" | "mock";
  meta: string;
  durationS?: number;
  chapterCount?: number;
  questionCount?: number;
  minutes?: number;
  opensAt?: string | null;
  startsAt?: string | null;
};

/** The small line on a timeline row. The API writes it in English, so Assamese is built here. */
export function timelineMeta(lang: Lang, item: TimelineMeta): string {
  if (lang === "en") return item.meta;
  const parts: string[] = [];
  if (item.type === "video" && item.durationS != null) {
    parts.push(t(lang, "metaMin", { n: Math.round(item.durationS / 60) }));
    if (item.chapterCount) parts.push(t(lang, "metaChapters", { n: item.chapterCount }));
  }
  if (item.type === "mock" && item.minutes != null) {
    parts.push(t(lang, "metaQuestions", { n: item.questionCount ?? 0 }), t(lang, "metaMin", { n: item.minutes }));
    if (item.opensAt) parts.push(shortDay(lang, item.opensAt));
  }
  if (item.type === "session" && item.startsAt) {
    const at = new Date(new Date(item.startsAt).getTime() + INDIA_MS);
    const hour = at.getUTCHours();
    const clock = `${hour % 12 || 12}:${String(at.getUTCMinutes()).padStart(2, "0")} ${hour < 12 ? "AM" : "PM"}`;
    parts.push(shortDay(lang, item.startsAt), clock);
  }
  return parts.length ? parts.join(" · ") : item.meta;
}
