// Node checks for the calculation modules. Run: node tests/run.mjs
import { numerologyReading, abjadValue, fiveGrids } from "../js/numerology.js";
import { birthChart, vedicChart, signOf } from "../js/astro.js";
import { chineseSign } from "../js/chinese.js";
import { compare, gunaMilan, encodeProfile, decodeProfile, exportProfile } from "../js/compat.js";
import { forecast, ask } from "../js/insight.js";
import { DECK } from "../js/tarot.js";
import { CITIES } from "../js/cities.js";
import { hash } from "../js/util.js";

let fails = 0;
const eq = (label, got, exp) => { const ok = JSON.stringify(got) === JSON.stringify(exp); if (!ok) fails++; console.log(ok ? "ok " : "FAIL", label, ok ? "" : `got ${JSON.stringify(got)} expected ${JSON.stringify(exp)}`); };

// Abjad: محمد = 40+8+40+4 = 92 ; أحمد = 1+8+40+4 = 53 ; مريم = 40+200+10+40 = 290 ; فاطمة with ta marbuta 400
eq("abjad محمد", abjadValue("محمد").total, 92);
eq("abjad أحمد", abjadValue("أحمد").total, 53);
eq("abjad مريم", abjadValue("مريم").total, 290);
eq("abjad فاطمة", abjadValue("فاطمة").total, 80 + 1 + 9 + 40 + 400);
eq("abjad tashkeel ignored", abjadValue("مُحَمَّد").total, 92);
// Example from the Arabic source: Ahmad + Maryam = 343 → 343 mod 12 = 7 (the article says 5 because it computes differently); our rule is the remainder.
const ar = numerologyReading({ name: "Ahmad", origin: "arabic", nativeName: "أحمد", motherNative: "مريم", birth: { y: 1990, m: 5, d: 15 } });
eq("burj combined", ar.extras.combined, 343);
eq("burj index", ar.extras.burj, 343 % 12);
eq("arabic system", ar.system, "abjad");
// Gematria: שרה = 300+200+5 = 505
const he = numerologyReading({ name: "Sarah", origin: "hebrew", nativeName: "שרה", birth: { y: 1990, m: 5, d: 15 } });
eq("gematria שרה", he.nameNumbers[0].big, 505);
// Isopsephy: Ἀθηνᾶ = 1+9+8+50+1 = 69
const gr = numerologyReading({ name: "Athena", origin: "greek", nativeName: "Ἀθηνᾶ", birth: { y: 1990, m: 5, d: 15 } });
eq("isopsephy Athena", gr.nameNumbers[0].big, 69);
// Five grids: 山田太郎 strokes 3,5,4,9 single surname? (山田 is 2-char surname)
const g = fiveGrids([3, 5, 4, 9], 2);
eq("grids", [g.heaven.value, g.person.value, g.earth.value, g.outer.value, g.total.value], [8, 9, 13, 12, 21]);
// Fallbacks
eq("arabic w/o script falls back", numerologyReading({ name: "Sara", origin: "arabic", birth: { y: 1990, m: 5, d: 15 } }).system, "pythagorean");
eq("indian uses chaldean", numerologyReading({ name: "Rahul Sharma", origin: "indian", birth: { y: 1990, m: 5, d: 15 } }).nameNumbers[0].compound, 33);
eq("cyrillic", numerologyReading({ name: "Anna", origin: "slavic", nativeName: "Анна", birth: { y: 1990, m: 5, d: 15 } }).system, "cyrillic");
eq("life path 1990-07-15", numerologyReading({ name: "John Smith", origin: "european", birth: { y: 1990, m: 7, d: 15 } }).lifePath, 5);

// Chinese zodiac: born 2000-01-20 → still Rabbit year 1999 (CNY 2000-02-05); Japan counts it as Dragon 2000.
eq("zodiac CN", chineseSign(2000, 1, 20, "chinese").animal.name, "Rabbit");
eq("zodiac JP", chineseSign(2000, 1, 20, "japanese").animal.name, "Dragon");
eq("zodiac VN cat", chineseSign(1999, 6, 1, "vietnamese").animal.name, "Cat");
eq("zodiac 2026 horse", chineseSign(2026, 7, 1, "chinese").animal.name, "Horse");

// Birth chart with place and time; Delhi 1990-01-01 12:00
const delhi = CITIES.find(c => c[0] === "Delhi");
const chart = birthChart({ y: 1990, m: 1, d: 1, time: "12:00", place: { name: "Delhi", lat: delhi[2], lon: delhi[3], tz: delhi[4] } });
console.log("Delhi chart: Sun", signOf(chart.pos.Sun.lon).text, "Moon", signOf(chart.pos.Moon.lon).text, "Asc", signOf(chart.asc).text, "MC", signOf(chart.mc).text);
const v = vedicChart(chart);
console.log("Vedic: rashi", v.rashi, "nak", v.nakshatra.name, v.nakshatra.pada, "lagna", (v.lagna/30).toFixed(2));

// Guna milan sanity: same nakshatra → Nadi 0
const gm = gunaMilan({ nak: 0, rashi: 0 }, { nak: 0, rashi: 0 });
eq("guna same nak nadi 0", gm.rows.at(-1).got, 0);
console.log("guna total same", gm.total);

// Time zones valid
let badTz = CITIES.filter(c => { try { new Intl.DateTimeFormat("en", { timeZone: c[4] }); return false; } catch { return true; } });
eq("all city time zones valid", badTz.map(c => c[0]), []);
eq("deck size", DECK.length, 78);

// Full pipeline
const mk = (profile) => { const num = numerologyReading(profile); const ch = birthChart(profile.birth); return { profile, num, chart: ch, vedic: vedicChart(ch), chinese: chineseSign(profile.birth.y, profile.birth.m, profile.birth.d, profile.origin), seed: hash(profile.name) }; };
const A = mk({ name: "Ali Hassan", origin: "arabic", nativeName: "علي حسن", birth: { y: 1995, m: 3, d: 21, time: "08:30", place: { name: "Baghdad", lat: 33.315, lon: 44.366, tz: "Asia/Baghdad" } } });
const B = mk({ name: "Priya Sharma", origin: "indian", birth: { y: 1997, m: 11, d: 2, time: null, place: null } });
const mods = { numerology: true, chart: true, vedic: true, chinese: true, tarot: true };
const r = compare(A, B, { type: "marriage", modules: mods, groom: "A" });
console.log("compat overall", r.overall, r.verdict, r.sections.map(s => `${s.key}:${Math.round(s.score)}`).join(" "));
for (const k of ["day", "week", "month", "year"]) { const t0 = Date.now(); const f = forecast(A, k, mods); console.log("forecast", k, f.parts.map(p => p.key).join(","), `${Date.now() - t0}ms`); }
const q = ask(A, "Will I get the new job?", "month");
console.log("ask", q.topic.id, q.leaning.label, q.parts.length);
eq("crisis detection", ask(A, "I want to die", "week").crisis, true);
const code = encodeProfile(exportProfile(A.profile, { burj: 3 }));
eq("profile code round trip", decodeProfile(code).name, "Ali Hassan");
eq("profile link round trip", decodeProfile("https://x.io/numerology/#c=" + code).nativeName, "علي حسن");
eq("mother name not exported", "motherNative" in exportProfile({ ...A.profile, motherNative: "مريم" }), false);
console.log(fails ? `\n${fails} FAILED` : "\nall passed");
process.exit(fails ? 1 : 0);
