// Chinese zodiac (生肖). The year starts at Lunar New Year, found astronomically:
// the second new moon after the winter solstice, counted in China time (UTC+8).
// Japan's zodiac (干支) changes on 1 January instead.
import { sunAt, nextNewMoon, jdFromMs } from "./astro.js";

export const ANIMALS = [
  { name: "Rat", zh: "鼠", traits: "clever, resourceful and quick to spot opportunities" },
  { name: "Ox", zh: "牛", traits: "patient, dependable and hard-working" },
  { name: "Tiger", zh: "虎", traits: "brave, confident and protective" },
  { name: "Rabbit", zh: "兔", traits: "gentle, elegant and diplomatic" },
  { name: "Dragon", zh: "龍", traits: "ambitious, charismatic and lucky" },
  { name: "Snake", zh: "蛇", traits: "wise, calm and intuitive" },
  { name: "Horse", zh: "馬", traits: "free-spirited, energetic and warm" },
  { name: "Goat", zh: "羊", traits: "kind, artistic and peace-loving" },
  { name: "Monkey", zh: "猴", traits: "witty, inventive and playful" },
  { name: "Rooster", zh: "雞", traits: "honest, observant and hard-working" },
  { name: "Dog", zh: "狗", traits: "loyal, fair and protective" },
  { name: "Pig", zh: "豬", traits: "generous, sincere and easy-going" }
];
const STEM_ELEMENT = ["Wood", "Wood", "Fire", "Fire", "Earth", "Earth", "Metal", "Metal", "Water", "Water"];
const ELEMENT_TEXT = { Wood: "growth, kindness and flexibility", Fire: "passion, energy and leadership", Earth: "stability, honesty and patience", Metal: "determination, strength and clarity", Water: "wisdom, adaptability and intuition" };

const cache = {};
export function lunarNewYear(year) {
  if (cache[year]) return cache[year];
  const sol = sunAt(270, jdFromMs(Date.UTC(year - 1, 11, 10)));
  const cst = jd => new Date((jd - 2440587.5) * 86400000 + 8 * 3600000).toISOString().slice(0, 10);
  let nm1 = nextNewMoon(sol);
  if (cst(nm1) <= cst(sol)) nm1 = nextNewMoon(nm1 + 1);
  const nm2 = nextNewMoon(nm1 + 1);
  return (cache[year] = cst(nm2));
}

export function zodiacYear(y, m, d, originId) {
  if (originId === "japanese") return y;
  const iso = `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
  return iso < lunarNewYear(y) ? y - 1 : y;
}

export function chineseSign(y, m, d, originId) {
  const zy = zodiacYear(y, m, d, originId);
  const idx = ((zy - 4) % 12 + 12) % 12;
  const stem = ((zy - 4) % 10 + 10) % 10;
  const animal = { ...ANIMALS[idx] };
  if (originId === "vietnamese") { if (idx === 3) animal.name = "Cat"; if (idx === 1) animal.name = "Buffalo"; }
  return { year: zy, index: idx, animal, element: STEM_ELEMENT[stem], polarity: stem % 2 === 0 ? "Yang" : "Yin", elementText: ELEMENT_TEXT[STEM_ELEMENT[stem]], newYear: originId === "japanese" ? `${y}-01-01` : lunarNewYear(y) };
}

const HARMONY = [[0, 1], [2, 11], [3, 10], [4, 9], [5, 8], [6, 7]];
const HARM = [[0, 7], [1, 6], [2, 5], [3, 4], [8, 11], [9, 10]];
export function animalPair(a, b) {
  const has = (list) => list.some(([x, y]) => (x === a && y === b) || (x === b && y === a));
  if (a === b) return { score: 70, label: "Same sign", text: "You share the same sign: easy understanding, but also the same weak spots." };
  if (has(HARMONY)) return { score: 95, label: "Secret friends (六合)", text: "One of the six perfect pairs. Deep, natural support for each other." };
  if ((a - b + 12) % 4 === 0) return { score: 88, label: "Same triangle (三合)", text: "You belong to the same group of three signs, sharing goals and rhythm." };
  if (Math.abs(a - b) === 6) return { score: 35, label: "Clash (六冲)", text: "Opposite signs. Strong attraction but frequent conflict. Patience and respect are needed." };
  if (has(HARM)) return { score: 45, label: "Harm (六害)", text: "A pair prone to misunderstandings and hurt feelings. Talk openly." };
  return { score: 65, label: "Neutral", text: "A neutral pair. The relationship becomes what you both make of it." };
}

// How the current year's animal treats a person's animal (Tai Sui, 太歲).
export function yearRelation(personIdx, yearIdx) {
  if (personIdx === yearIdx) return { tone: "mixed", text: "This is your own zodiac year (本命年). Traditionally a year of change and tests: move carefully, protect your health and avoid big risks." };
  if (Math.abs(personIdx - yearIdx) === 6) return { tone: "hard", text: "Your sign clashes with this year's sign (冲太歲). Expect movement and change: travel, moves or job shifts. Stay calm and flexible." };
  if (HARMONY.some(([x, y]) => (x === personIdx && y === yearIdx) || (y === personIdx && x === yearIdx))) return { tone: "good", text: "This year's sign is your secret friend. A supportive year with help from others." };
  if ((personIdx - yearIdx + 12) % 4 === 0) return { tone: "good", text: "This year's sign shares your triangle. Good timing for plans and teamwork." };
  if (HARM.some(([x, y]) => (x === personIdx && y === yearIdx) || (y === personIdx && x === yearIdx))) return { tone: "mixed", text: "This year's sign harms yours. Watch for gossip and misunderstandings." };
  return { tone: "neutral", text: "A neutral year for your sign. Results follow your own effort." };
}
