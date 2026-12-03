// Numerology: picks the right name system from the origin of the person's name.
// Date-based numbers (Life Path, Personal Year...) are the same in every tradition.
import { reduce, digitSum } from "./util.js";
import { MEANINGS, INDIAN, YEAR_MEANINGS } from "./meanings.js";

/* ---------------- Name origins → system ---------------- */
export const ORIGINS = [
  { id: "arabic", label: "Arabic", system: "abjad", script: "arabic" },
  { id: "persian", label: "Persian (Farsi, Dari)", system: "abjad", script: "arabic" },
  { id: "urdu", label: "Urdu / Pakistani", system: "abjad", script: "arabic" },
  { id: "kurdish", label: "Kurdish", system: "abjad", script: "arabic" },
  { id: "indian", label: "Indian or South Asian (Sanskrit, Hindi, Tamil, Bengali...)", system: "chaldean" },
  { id: "hebrew", label: "Hebrew", system: "gematria", script: "hebrew" },
  { id: "greek", label: "Greek", system: "isopsephy", script: "greek" },
  { id: "armenian", label: "Armenian", system: "armenian", script: "armenian" },
  { id: "chinese", label: "Chinese", system: "strokes", script: "cjk" },
  { id: "japanese", label: "Japanese", system: "strokes", script: "cjk" },
  { id: "korean", label: "Korean (with hanja)", system: "strokes", script: "cjk" },
  { id: "slavic", label: "Russian / Slavic", system: "cyrillic", script: "cyrillic" },
  { id: "vietnamese", label: "Vietnamese", system: "pythagorean" },
  { id: "turkish", label: "Turkish / Turkic", system: "pythagorean" },
  { id: "european", label: "English / European / Latin American", system: "pythagorean" },
  { id: "african", label: "African", system: "pythagorean" },
  { id: "other", label: "Other / not sure", system: "pythagorean" }
];
export const originById = id => ORIGINS.find(o => o.id === id) || ORIGINS.at(-1);

export const SYSTEMS = {
  pythagorean: { label: "Western (Pythagorean)", about: "The most widely used modern system. Each Latin letter gets a value from 1 to 9 in alphabet order." },
  chaldean: { label: "Indian / Vedic (Chaldean)", about: "An older Babylonian letter system used widely in India. Letters only go to 8, because 9 is sacred, and each number is ruled by a planet." },
  abjad: { label: "Abjad (حساب الجُمّل)", about: "The Arabic letter-number system, also used for Persian and Urdu. Letters run from 1 to 1000 in the old abjad order (أبجد هوز حطي كلمن...)." },
  gematria: { label: "Hebrew Gematria", about: "The Jewish tradition of reading Hebrew letters as numbers (Mispar Hechrachi, the standard method)." },
  isopsephy: { label: "Greek Isopsephy", about: "The ancient Greek practice of adding the number values of Greek letters, older than Hebrew gematria." },
  armenian: { label: "Armenian letter numbers", about: "Armenian letters were also numerals, from 1 to 9000, so a name has a number value." },
  cyrillic: { label: "Russian numerology (Cyrillic)", about: "The 33 letters of the Russian alphabet are numbered 1 to 9 in order, repeating, the way Pythagorean numerology treats Latin letters." },
  strokes: { label: "Five Grids by brush strokes (五格)", about: "Used for Chinese, Japanese (姓名判断) and Korean (성명학) names. The number of brush strokes in each character is combined into five grids, each read against the traditional 81 numbers." }
};

/* ---------------- Letter tables ---------------- */
const PY = {}; "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("").forEach((c, i) => PY[c] = (i % 9) + 1);
const CH = {}; Object.entries({ 1: "AIJQY", 2: "BKR", 3: "CGLS", 4: "DMT", 5: "EHNX", 6: "UVW", 7: "OZ", 8: "FP" })
  .forEach(([v, s]) => s.split("").forEach(c => CH[c] = Number(v)));

// Abjad (Mashriqi order). Ta marbuta = 400 and hamza = 0, as in common Arab practice.
const ABJAD = { "ا": 1, "أ": 1, "إ": 1, "آ": 1, "ٱ": 1, "ب": 2, "پ": 2, "ج": 3, "چ": 3, "د": 4, "ه": 5, "ھ": 5, "ۀ": 5, "و": 6, "ؤ": 6, "ز": 7, "ژ": 7,
  "ح": 8, "ط": 9, "ي": 10, "ی": 10, "ى": 10, "ئ": 10, "ۍ": 10, "ے": 10, "ك": 20, "ک": 20, "گ": 20, "ل": 30, "م": 40, "ن": 50, "ں": 50, "س": 60, "ع": 70,
  "ف": 80, "ص": 90, "ق": 100, "ر": 200, "ڕ": 200, "ش": 300, "ت": 400, "ة": 400, "ٹ": 400, "ث": 500, "خ": 600, "ذ": 700, "ڈ": 4, "ڑ": 200, "ض": 800, "ظ": 900, "غ": 1000, "ء": 0 };
const HEBREW = { "א": 1, "ב": 2, "ג": 3, "ד": 4, "ה": 5, "ו": 6, "ז": 7, "ח": 8, "ט": 9, "י": 10, "כ": 20, "ך": 20, "ל": 30, "מ": 40, "ם": 40, "נ": 50, "ן": 50,
  "ס": 60, "ע": 70, "פ": 80, "ף": 80, "צ": 90, "ץ": 90, "ק": 100, "ר": 200, "ש": 300, "ת": 400 };
const GREEK = { "α": 1, "β": 2, "γ": 3, "δ": 4, "ε": 5, "ϛ": 6, "ϝ": 6, "ζ": 7, "η": 8, "θ": 9, "ι": 10, "κ": 20, "λ": 30, "μ": 40, "ν": 50, "ξ": 60, "ο": 70, "π": 80,
  "ϙ": 90, "ϟ": 90, "ρ": 100, "σ": 200, "ς": 200, "τ": 300, "υ": 400, "φ": 500, "χ": 600, "ψ": 700, "ω": 800, "ϡ": 900 };
const ARMENIAN = {}; "ԱԲԳԴԵԶԷԸԹԺԻԼԽԾԿՀՁՂՃՄՅՆՇՈՉՊՋՌՍՎՏՐՑՒՓՔ".split("").forEach((c, i) => ARMENIAN[c] = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100, 200, 300, 400, 500, 600, 700, 800, 900, 1000, 2000, 3000, 4000, 5000, 6000, 7000, 8000, 9000].at(i));
const CYR = {}; "АБВГДЕЁЖЗИЙКЛМНОПРСТУФХЦЧШЩЪЫЬЭЮЯ".split("").forEach((c, i) => CYR[c] = (i % 9) + 1);
const CYR_VOWELS = new Set("АЕЁИОУЫЭЮЯ".split(""));

export const BURJ = [
  { ar: "الحمل", en: "Aries", element: "Fire" }, { ar: "الثور", en: "Taurus", element: "Earth" }, { ar: "الجوزاء", en: "Gemini", element: "Air" },
  { ar: "السرطان", en: "Cancer", element: "Water" }, { ar: "الأسد", en: "Leo", element: "Fire" }, { ar: "العذراء", en: "Virgo", element: "Earth" },
  { ar: "الميزان", en: "Libra", element: "Air" }, { ar: "العقرب", en: "Scorpio", element: "Water" }, { ar: "القوس", en: "Sagittarius", element: "Fire" },
  { ar: "الجدي", en: "Capricorn", element: "Earth" }, { ar: "الدلو", en: "Aquarius", element: "Air" }, { ar: "الحوت", en: "Pisces", element: "Water" }
];

/* ---------------- 81 numbers of the Five Grids ---------------- */
// Traditional classification; schools differ on a few numbers.
const GOOD = new Set([1, 3, 5, 6, 7, 8, 11, 13, 15, 16, 17, 18, 21, 23, 24, 25, 29, 31, 32, 33, 35, 37, 39, 41, 45, 47, 48, 52, 57, 58, 61, 63, 65, 67, 68, 81]);
const MIXED = new Set([19, 22, 27, 28, 30, 38, 40, 49, 50, 51, 53, 55, 71, 73, 75, 77, 78]);
export function luck81(n) {
  const k = ((n - 1) % 80) + 1;
  return { n: k, cls: GOOD.has(k) ? "good" : MIXED.has(k) ? "mixed" : "hard" };
}
export const LUCK_TEXT = {
  good: "Traditionally a fortunate number: steady growth, support from others and success that lasts.",
  mixed: "A mixed number: real ability and chances, but with ups and downs that ask for patience.",
  hard: "Traditionally a difficult number: more obstacles or instability, so effort and good choices matter more."
};
export const GRIDS = {
  heaven: { zh: "天格", label: "Heaven grid", what: "Comes from the family name. It shows what you inherit from your family line and has little effect on you personally." },
  person: { zh: "人格", label: "Person grid", what: "The core of the name. It shows your main character and fortune, especially from your 20s to 40s." },
  earth: { zh: "地格", label: "Earth grid", what: "From the given name. It shows childhood, youth and the foundation you build before about 35." },
  outer: { zh: "外格", label: "Outer grid", what: "Shows your social life, friends and help from outside." },
  total: { zh: "総格", label: "Total grid", what: "All strokes together. It shows later life and your overall direction." }
};

/* ---------------- Calculations ---------------- */
const VOW = new Set("AEIOU".split(""));
function pyVowel(w, i) {
  const c = w[i];
  if (VOW.has(c)) return true;
  if (c !== "Y" || i === 0) return false;
  return !VOW.has(w[i - 1]) && !(w[i + 1] && VOW.has(w[i + 1]));
}

export function latinClean(name) {
  return (name || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toUpperCase().replace(/[^A-Z\s]/g, " ").split(/\s+/).filter(Boolean);
}

function pythagoreanPart(name, filter) {
  const steps = []; let total = 0;
  for (const w of latinClean(name)) {
    let sum = 0; const used = [];
    for (let i = 0; i < w.length; i++) {
      const v = pyVowel(w, i);
      if (filter === "vowels" && !v) continue;
      if (filter === "consonants" && v) continue;
      sum += PY[w[i]]; used.push(`${w[i]}=${PY[w[i]]}`);
    }
    if (!used.length) continue;
    const r = reduce(sum); total += r;
    steps.push(`${w}: ${used.join(" + ")} = ${sum}${sum !== r ? " → " + r : ""}`);
  }
  const value = reduce(total);
  steps.push(`Total ${total}${total !== value ? " → " + value : ""}`);
  return { value, steps };
}

function tableSum(chars, table, label) {
  const used = []; let total = 0;
  for (const c of chars) if (c in table) { total += table[c]; used.push(`${c}=${table[c]}`); }
  return { total, steps: [`${label}: ${used.join(" + ")} = ${total}`], count: used.length };
}

export function cleanArabic(s) {
  return (s || "").replace(/[ً-ٰٟـ\s]/g, "");
}

export function abjadValue(s) { return tableSum([...cleanArabic(s)], ABJAD, "Letters"); }

function cyrillicPart(name, filter) {
  const words = (name || "").toUpperCase().split(/\s+/).filter(Boolean);
  const steps = []; let total = 0;
  for (const w of words) {
    const used = []; let sum = 0;
    for (const c of w) {
      if (!(c in CYR)) continue;
      const v = CYR_VOWELS.has(c);
      if (filter === "vowels" && !v) continue;
      if (filter === "consonants" && v) continue;
      sum += CYR[c]; used.push(`${c}=${CYR[c]}`);
    }
    if (!used.length) continue;
    const r = reduce(sum); total += r;
    steps.push(`${w}: ${used.join(" + ")} = ${sum}${sum !== r ? " → " + r : ""}`);
  }
  const value = reduce(total);
  steps.push(`Total ${total}${total !== value ? " → " + value : ""}`);
  return { value, steps };
}

export function fiveGrids(strokes, surnameLen) {
  const s = strokes.slice(0, surnameLen), g = strokes.slice(surnameLen);
  if (!s.length || !g.length || strokes.some(x => !(x > 0))) return null;
  const sum = a => a.reduce((x, y) => x + y, 0);
  const heaven = s.length === 1 ? s[0] + 1 : sum(s);
  const person = s.at(-1) + g[0];
  const earth = g.length === 1 ? g[0] + 1 : sum(g);
  const total = sum(strokes);
  const outer = (s.length === 1 ? 1 : s[0]) + (g.length === 1 ? 1 : g.at(-1));
  const out = { heaven, person, earth, outer, total };
  return Object.fromEntries(Object.entries(out).map(([k, v]) => [k, { value: v, ...luck81(v) }]));
}

/* ---------------- Date numbers (universal) ---------------- */
export function lifePath(y, m, d) {
  const rm = reduce(m), rd = reduce(d), ry = reduce(digitSum(y));
  const sum = rm + rd + ry, value = reduce(sum);
  return { value, steps: [`Month ${m} → ${rm}`, `Day ${d} → ${rd}`, `Year ${y} → ${ry}`, `${rm} + ${rd} + ${ry} = ${sum}${sum !== value ? " → " + value : ""}`] };
}
export const personalYear = (m, d, year) => reduce(reduce(m, false) + reduce(d, false) + reduce(digitSum(year), false), false);
export const personalMonth = (py, month) => reduce(py + month, false);
export const personalDay = (pm, day) => reduce(pm + reduce(day, false), false);
export const moolank = d => reduce(d, false);
export const bhagyank = (y, m, d) => reduce(digitSum(`${d}${m}${y}`), false);

export const PERSONAL_DAY = {
  1: "Start something. Take the lead and act on your own ideas.",
  2: "Be patient and cooperative. Listen, partner up, don't force things.",
  3: "Express yourself. Talk, create, socialise and enjoy.",
  4: "Get organised. Steady work and practical tasks pay off.",
  5: "Expect change. Stay flexible, try something new, avoid rash moves.",
  6: "Care for home and people close to you. Responsibilities come first.",
  7: "Slow down and reflect. Study, rest and trust your intuition.",
  8: "Handle money, work and decisions. Be confident and businesslike.",
  9: "Finish and let go. Clear out, forgive and help others."
};
export const PERSONAL_MONTH = Object.fromEntries(Object.entries(YEAR_MEANINGS).map(([k, v]) => [k, v.replace("A year", "A month").replace("the next nine years", "the coming months")]));

/* ---------------- Full reading ---------------- */
// profile: { name, origin, nativeName, motherNative, cjk:{chars, strokes[], surnameLen}, birth:{y,m,d} }
export function numerologyReading(p) {
  const origin = originById(p.origin);
  let system = origin.system;
  const notes = [];
  const { y, m, d } = p.birth;
  const nameNumbers = [];
  let extras = null;
  let compatDigit = null;

  // Fall back to the Western system when the native spelling needed is missing.
  const native = (p.nativeName || "").trim();
  if (system === "abjad" && !abjadValue(native).count) { system = "pythagorean"; notes.push("Add your name in Arabic letters to get the Abjad reading. Until then the Western system is used."); }
  if (system === "gematria" && !tableSum([...native], HEBREW, "").count) { system = "pythagorean"; notes.push("Add your name in Hebrew letters to get the Gematria reading. Until then the Western system is used."); }
  if (system === "isopsephy" && !tableSum([...native.normalize("NFD").toLowerCase()], GREEK, "").count) { system = "pythagorean"; notes.push("Add your name in Greek letters to get the Isopsephy reading. Until then the Western system is used."); }
  if (system === "armenian" && !tableSum([...native.toUpperCase()], ARMENIAN, "").count) { system = "pythagorean"; notes.push("Add your name in Armenian letters for the Armenian reading. Until then the Western system is used."); }
  if (system === "cyrillic" && !/[Ѐ-ӿ]/.test(native)) { system = "pythagorean"; }
  let grids = null;
  if (system === "strokes") {
    grids = p.cjk ? fiveGrids(p.cjk.strokes || [], p.cjk.surnameLen || 1) : null;
    if (!grids) { system = "pythagorean"; notes.push("Add your name in characters with the stroke count of each one to get the Five Grids reading. Until then the Western system is used on the Latin spelling."); }
  }

  const add = (key, label, res, what, meaningSet = "western") => nameNumbers.push({ key, label, value: res.value, steps: res.steps, what, meaningSet });

  if (system === "pythagorean") {
    const dest = pythagoreanPart(p.name, "all");
    add("destiny", "Destiny (Expression)", dest, "From all the letters of your name: your natural talents and what you are meant to do.");
    add("soul", "Soul Urge", pythagoreanPart(p.name, "vowels"), "From the vowels: what your heart truly wants.");
    add("personality", "Personality", pythagoreanPart(p.name, "consonants"), "From the consonants: the first impression you give.");
    compatDigit = reduce(dest.value, false);
  } else if (system === "chaldean") {
    let total = 0; const steps = [];
    for (const w of latinClean(p.name)) { const s = [...w].reduce((a, c) => a + CH[c], 0); total += s; steps.push(`${w}: ${[...w].map(c => `${c}=${CH[c]}`).join(" + ")} = ${s}`); }
    const value = reduce(total, false); steps.push(`Total ${total}${total !== value ? " → " + value : ""}`);
    add("namank", "Namank (Name number)", { value, steps }, `From the Chaldean values of your name. Compound number ${total}.`, "indian");
    nameNumbers.at(-1).compound = total;
    compatDigit = value;
  } else if (system === "abjad") {
    const n = abjadValue(native);
    const root = reduce(n.total, false);
    add("abjad", "Abjad name number", { value: root, steps: [...n.steps, `${n.total} → ${root}`] }, `Your name's full abjad value is ${n.total}. Its root number ${root} carries the meaning below.`);
    nameNumbers.at(-1).big = n.total;
    const mother = (p.motherNative || "").trim();
    const mv = mother ? abjadValue(mother) : null;
    const combined = n.total + (mv ? mv.total : 0);
    const idx = (combined % 12) || 12;
    extras = { type: "burj", nameTotal: n.total, motherTotal: mv ? mv.total : null, combined, burj: idx, info: BURJ[idx - 1] };
    compatDigit = root;
  } else if (system === "gematria") {
    const n = tableSum([...native.replace(/[֑-ׇ]/g, "")], HEBREW, "Letters");
    const root = reduce(n.total, false);
    add("gematria", "Gematria name number", { value: root, steps: [...n.steps, `${n.total} → ${root}`] }, `Your name's gematria is ${n.total}. Its root number ${root} carries the meaning below.`);
    nameNumbers.at(-1).big = n.total; compatDigit = root;
  } else if (system === "isopsephy") {
    const n = tableSum([...native.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase()], GREEK, "Letters");
    const root = reduce(n.total, false);
    add("isopsephy", "Isopsephy name number", { value: root, steps: [...n.steps, `${n.total} → ${root}`] }, `Your name's isopsephy is ${n.total}. Its root number ${root} carries the meaning below.`);
    nameNumbers.at(-1).big = n.total; compatDigit = root;
  } else if (system === "armenian") {
    const n = tableSum([...native.toUpperCase()], ARMENIAN, "Letters");
    const root = reduce(n.total, false);
    add("armenian", "Armenian name number", { value: root, steps: [...n.steps, `${n.total} → ${root}`] }, `Your name's number value is ${n.total}. Its root number ${root} carries the meaning below.`);
    nameNumbers.at(-1).big = n.total; compatDigit = root;
  } else if (system === "cyrillic") {
    const dest = cyrillicPart(native, "all");
    add("destiny", "Destiny (Expression)", dest, "From all the letters of your name in Cyrillic: your talents and path.");
    add("soul", "Soul Urge", cyrillicPart(native, "vowels"), "From the vowels: what your heart truly wants.");
    add("personality", "Personality", cyrillicPart(native, "consonants"), "From the consonants: how others see you.");
    compatDigit = reduce(dest.value, false);
  } else if (system === "strokes") {
    extras = { type: "grids", grids, chars: p.cjk.chars, strokes: p.cjk.strokes, surnameLen: p.cjk.surnameLen, japanese: origin.id === "japanese" };
    compatDigit = reduce(grids.total.value, false);
  }

  const lp = lifePath(y, m, d);
  const dateNumbers = [
    { key: "lifePath", label: "Life Path", value: lp.value, steps: lp.steps, what: "From your full birth date. Your main path, purpose and life lessons. It is the same in every tradition." },
    { key: "birthday", label: "Birthday", value: reduce(d), steps: [`Day ${d}${d > 9 ? " → " + reduce(d) : ""}`], what: "From your day of birth: a special talent you carry." }
  ];
  if (system === "chaldean" || origin.id === "indian") {
    dateNumbers.push({ key: "moolank", label: "Moolank (Psychic number)", value: moolank(d), steps: [`Day ${d} → ${moolank(d)}`], what: "Indian numerology: your basic nature and how you act day to day.", meaningSet: "indian" });
    dateNumbers.push({ key: "bhagyank", label: "Bhagyank (Destiny number)", value: bhagyank(y, m, d), steps: [`All digits of ${d}/${m}/${y} → ${bhagyank(y, m, d)}`], what: "Indian numerology: your fate and the direction life guides you toward.", meaningSet: "indian" });
  }

  return { origin, system, systemInfo: SYSTEMS[system], notes, nameNumbers, dateNumbers, extras, compatDigit, lifePath: lp.value };
}

export function meaningFor(value, set = "western") {
  if (set === "indian") return INDIAN[reduce(value, false)];
  return MEANINGS[value] || MEANINGS[reduce(value, false)];
}

/* ---------------- Number compatibility ---------------- */
const GROUP = n => [1, 5, 7].includes(n) ? "mind" : [2, 4, 8].includes(n) ? "practical" : "heart";
const GROUP_TEXT = { mind: "independent thinkers (1, 5, 7)", practical: "builders who value security (2, 4, 8)", heart: "creative, emotional givers (3, 6, 9)" };
export function numberPair(a, b) {
  a = reduce(a, false); b = reduce(b, false);
  const ga = GROUP(a), gb = GROUP(b);
  let score, text;
  if (a === b) { score = 80; text = `Both are ${a}s: you understand each other instantly, but you also share the same blind spots.`; }
  else if (ga === gb) { score = 88; text = `${a} and ${b} are both ${GROUP_TEXT[ga]}, so your values line up naturally.`; }
  else if ((ga === "heart" && gb === "practical") || (gb === "heart" && ga === "practical")) { score = 66; text = `${a} and ${b} complement each other: one brings warmth, the other structure. It works when you respect the difference.`; }
  else if ((ga === "mind" && gb === "heart") || (gb === "mind" && ga === "heart")) { score = 60; text = `${a} and ${b} are an inspiring but demanding mix: freedom and ideas meet feelings and devotion.`; }
  else { score = 50; text = `${a} and ${b} see life differently: independence meets the need for security. Clear agreements help.`; }
  return { a, b, score, text };
}
