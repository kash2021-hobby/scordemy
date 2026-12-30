/**
 * What a new student tells us after the first login (handoff: login, "ask for name + district").
 * apps/web/lib/profile.ts and apps/mobile/src/profile.ts are the same file.
 * Change both together. profile.test.ts fails when they differ.
 */
import type { Lang } from "./i18n";

/** The first name is saved to the account, so reports always group by one spelling. */
const DISTRICTS: Array<[value: string, assamese: string, alsoKnownAs?: string]> = [
  ["Bajali", "বজালী"],
  ["Baksa", "বাক্সা"],
  ["Barpeta", "বৰপেটা"],
  ["Biswanath", "বিশ্বনাথ"],
  ["Bongaigaon", "বঙাইগাঁও"],
  ["Cachar", "কাছাৰ"],
  ["Charaideo", "চৰাইদেউ"],
  ["Chirang", "চিৰাং"],
  ["Darrang", "দৰং"],
  ["Dhemaji", "ধেমাজি"],
  ["Dhubri", "ধুবুৰী"],
  ["Dibrugarh", "ডিব্ৰুগড়"],
  ["Dima Hasao", "ডিমা হাছাও"],
  ["Goalpara", "গোৱালপাৰা"],
  ["Golaghat", "গোলাঘাট"],
  ["Hailakandi", "হাইলাকান্দি"],
  ["Hojai", "হোজাই"],
  ["Jorhat", "যোৰহাট"],
  ["Kamrup", "কামৰূপ"],
  ["Kamrup Metropolitan", "কামৰূপ মহানগৰ (গুৱাহাটী)", "Guwahati"],
  ["Karbi Anglong", "কাৰ্বি আংলং"],
  ["Kokrajhar", "কোকৰাঝাৰ"],
  ["Lakhimpur", "লখিমপুৰ"],
  ["Majuli", "মাজুলী"],
  ["Morigaon", "মৰিগাঁও"],
  ["Nagaon", "নগাঁও"],
  ["Nalbari", "নলবাৰী"],
  ["Sivasagar", "শিৱসাগৰ"],
  ["Sonitpur", "শোণিতপুৰ"],
  ["South Salmara-Mankachar", "দক্ষিণ শালমাৰা-মানকাচৰ"],
  ["Sribhumi", "শ্ৰীভূমি (কৰিমগঞ্জ)", "Karimganj"],
  ["Tamulpur", "তামুলপুৰ"],
  ["Tinsukia", "তিনিচুকীয়া"],
  ["Udalguri", "ওদালগুৰি"],
  ["West Karbi Anglong", "পশ্চিম কাৰ্বি আংলং"],
  ["Outside Assam", "অসমৰ বাহিৰত"],
];

export function districtOptions(lang: Lang) {
  return DISTRICTS.map(([value, assamese, alsoKnownAs]) => ({
    value,
    label: lang === "as" ? assamese : alsoKnownAs ? `${value} (${alsoKnownAs})` : value,
  }));
}

/** True for a student who has not given a name and district yet. Staff are never asked. */
export function needsProfile(user: { role: string; name: string | null; district: string | null }) {
  return user.role === "student" && (!user.name?.trim() || !user.district?.trim());
}
