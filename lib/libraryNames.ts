import { pick, type Lang } from "./lang";

// The backend has no name_malayalam / name_urdu for these library categories, so they showed in English next to translated ones.
// Each text below is the backend's own translated title of the article inside the category. Once the backend has real names, those win.
type Names = { english?: string; malayalam?: string; urdu?: string };
const NAMES: Record<string, Names> = {
  withr: { english: "Witr Prayer", malayalam: "വിത്ർ നമസ്കാരം", urdu: "نمازِ وتر" },
  "Sunnah Fasts": { malayalam: "സുന്നത് നോമ്പുകൾ", urdu: "سنت روزے" },
  "Istikhara Prayer": { malayalam: "ഇസ്തിഖാറ നമസ്കാരം", urdu: "نمازِ استخارہ" },
  "Surah:Yaseen": { malayalam: "സൂറതുൽ യാസീൻ: വിശ്വാസത്തെ ഹൃദയത്തിൽ ജീവിപ്പിക്കുന്നു", urdu: "سورۂ یٰسین: ایمان کو دلوں میں زندہ کرنے والی سورت" },
  "Surah al-Kahf": { malayalam: "സൂറതുൽ കഹ്ഫ് പാരായണവും വിശ്വാസിയുടെ ജീവിതവും", urdu: "سورۂ کہف کی تلاوت اور مومن کی زندگی" },
  "Qunut in the Witr Prayer": { malayalam: "വിത്ർ നമസ്കാരത്തിലെ ഖുനൂത്", urdu: "وتر کی نماز میں دعائے قنوت" },
  "Surah al-Ikhlas, al-Falaq, and an-Nas": { malayalam: "സൂറത്തുൽ ഇഖ്‌ലാസ്, ഫലഖ്, നാസ്", urdu: "سورۂ اخلاص، فلق اور ناس" },
  "Hijri Calendar": { malayalam: "ഹിജ്‌റി കലണ്ടർ", urdu: "ہجری کیلنڈر" },
  "The Tasbih of the Prophet": { malayalam: "നബി ﷺയുടെ തസ്ബീഹ്", urdu: "تسبیح رسول اللہ ﷺ" },
  "The Significance of Surah al-Fatihah": { malayalam: "സൂറതുൽ ഫാതിഹയുടെ പ്രാധാന്യം", urdu: "سورۂ الفاتحہ کی اہمیت" },
  "The Significance of Surah al-Mulk": { malayalam: "സൂറതുൽ മുൽകിന്റെ പ്രാധാന്യം", urdu: "سورۂ الملک کی اہمیت" },
  "The Significance of Surah ar-Rahman": { malayalam: "സൂറതുർ റഹ്മാന്റെ പ്രാധാന്യം", urdu: "سورۂ الرحمٰن کی اہمیت" },
  "The Significance of Surah az-Zumar": { malayalam: "സൂറതുസ്സുമറിന്റെ പ്രാധാന്യം", urdu: "سورۂ الزمر کی اہمیت" },
  "The Noble Birth of the Prophet ﷺ; An Even Nobler Life": { urdu: "نبی اکرم ﷺ کی مبارک ولادت؛ اور ایک انتہائی باوقار زندگی" },
  "Dhikr Importance": { malayalam: "ദിക്റിന്റെ പ്രാധാന്യം", urdu: "ذکر کی اہمیت" },
  "Quran and Sunnah Importance": { malayalam: "ഖുർആനിന്റെയും സുന്നത്തിന്റെയും പ്രാധാന്യം", urdu: "قرآن و سنت کی اہمیت" },
};

/** A library category's name in the chosen language. */
export function libraryName(lang: Lang, c: { name?: string; name_malayalam?: string; name_urdu?: string }) {
  const f = NAMES[c.name ?? ""];
  return pick(lang, { english: f?.english ?? c.name, malayalam: c.name_malayalam || f?.malayalam, urdu: c.name_urdu || f?.urdu });
}
