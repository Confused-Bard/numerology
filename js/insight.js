// Forecasts (week, month, year) and answers to personal questions.
// Both combine the same sources: personal numbers, planets moving through the
// person's chart (transits), the Chinese year and a tarot draw.
import { positions, signOf, SIGNS, jdFromMs, sidereal } from "./astro.js";
import { HOUSE_INFO, PLANET_INFO } from "./astrodata.js";
import { personalYear, personalMonth, personalDay, PERSONAL_DAY, PERSONAL_MONTH } from "./numerology.js";
import { YEAR_MEANINGS } from "./meanings.js";
import { chineseSign, yearRelation } from "./chinese.js";
import { draw, spread } from "./tarot.js";
import { addDays, ymdIso, today, MONTHS } from "./util.js";

const DAY = 86400000;
const noonUtc = ({ y, m, d }) => Date.UTC(y, m - 1, d, 12);

export function periodOf(kind, ref = today()) {
  if (kind === "day") return { kind, start: ref, days: 1, label: "Today", id: ymdIso(ref) };
  if (kind === "week") {
    const dow = (new Date(Date.UTC(ref.y, ref.m - 1, ref.d)).getUTCDay() + 6) % 7;
    const start = addDays(ref, -dow);
    return { kind, start, days: 7, label: `Week of ${start.d} ${MONTHS[start.m - 1]}`, id: `w${ymdIso(start)}` };
  }
  if (kind === "month") {
    const days = new Date(Date.UTC(ref.y, ref.m, 0)).getUTCDate();
    return { kind, start: { y: ref.y, m: ref.m, d: 1 }, days, label: `${MONTHS[ref.m - 1]} ${ref.y}`, id: `m${ref.y}-${ref.m}` };
  }
  // A rolling 12 months from the start of this month, so the forecast never runs out in December.
  const end = { y: ref.m === 1 ? ref.y : ref.y + 1, m: ref.m === 1 ? 12 : ref.m - 1 };
  return { kind: "year", start: { y: ref.y, m: ref.m, d: 1 }, days: 365, label: `The next 12 months (${MONTHS[ref.m - 1]} ${ref.y} to ${MONTHS[end.m - 1]} ${end.y})`, id: `y${ref.y}` };
}

// Which planets matter for each length of time.
const FOCUS = { day: ["Moon", "Sun", "Mercury", "Venus", "Mars"], week: ["Sun", "Mercury", "Venus", "Mars"], month: ["Sun", "Mercury", "Venus", "Mars", "Jupiter"], year: ["Jupiter", "Saturn", "Uranus", "Neptune", "Pluto"] };
const PLANET_TONE = { Sun: 1, Moon: 0, Mercury: 0, Venus: 1, Mars: 0, Jupiter: 2, Saturn: -1, Uranus: 0, Neptune: 0, Pluto: -1 };

// Transits: where planets move through the person's houses during the period, with sign changes and retrogrades.
export function transits(chart, period, planets = FOCUS[period.kind]) {
  const step = period.days > 60 ? 4 : 1;
  const out = [];
  const daily = [];
  for (let i = 0; i < period.days; i += step) { const date = addDays(period.start, i); daily.push({ date, pos: positions(noonUtc(date)) }); }
  for (const p of planets) {
    const samples = daily.map(x => ({ date: x.date, ...x.pos[p] }));
    const first = samples[0];
    const events = [];
    for (let i = 1; i < samples.length; i++) {
      const a = samples[i - 1], b = samples[i];
      if (Math.floor(a.lon / 30) !== Math.floor(b.lon / 30)) events.push({ date: b.date, text: `enters ${signOf(b.lon).name} (your house ${chart.houseOf(b.lon)}: ${HOUSE_INFO[chart.houseOf(b.lon) - 1].toLowerCase()})` });
      if (a.retro !== b.retro) events.push({ date: b.date, text: b.retro ? "turns retrograde: review, redo and reconnect rather than start new things" : "turns direct again: things move forward" });
    }
    const house = chart.houseOf(first.lon);
    out.push({ planet: p, sign: signOf(first.lon).name, house, area: HOUSE_INFO[house - 1], retro: first.retro, events, tone: PLANET_TONE[p] - (first.retro ? 1 : 0) });
  }
  return out;
}

function transitLine(t) {
  const p = PLANET_INFO[t.planet];
  return `${t.planet}${t.retro ? " (retrograde)" : ""} in ${t.sign} lights up your house ${t.house}: ${t.area.toLowerCase()}. It brings ${p.area} to this part of life.`;
}

// Vedic: Saturn and Jupiter counted from the natal Moon sign (Gochar), including Sade Sati.
export function vedicTransits(vedic, ms = Date.now()) {
  const jd = jdFromMs(ms), now = positions(ms);
  const fromMoon = p => ((Math.floor(sidereal(now[p].lon, jd) / 30) - vedic.rashi + 12) % 12) + 1;
  const sat = fromMoon("Saturn"), jup = fromMoon("Jupiter");
  const lines = [];
  if ([12, 1, 2].includes(sat)) lines.push(`Sade Sati is active: Saturn is in house ${sat} from your Moon sign. A 7½-year period of responsibility, hard lessons and maturity. Patience and discipline bring lasting rewards.`);
  else if ([4, 8].includes(sat)) lines.push(`Saturn is in house ${sat} from your Moon (Dhaiya): a testing phase for home and health. Keep routines steady.`);
  else lines.push(`Saturn is in house ${sat} from your Moon sign: ${[3, 6, 11].includes(sat) ? "a strong position that rewards effort and defeats obstacles." : "steady, ordinary pressure; keep working consistently."}`);
  lines.push(`Jupiter is in house ${jup} from your Moon sign: ${[2, 5, 7, 9, 11].includes(jup) ? "a favourable transit for growth, family blessings and good fortune." : "a quieter transit; growth comes through learning and patience."}`);
  return lines;
}

/* ---------------- Forecast ---------------- */
export function forecast(an, kind, modules) {
  const period = periodOf(kind);
  const { m, d } = an.profile.birth;
  const ref = today();
  const res = { period, parts: [] };
  const pYear = personalYear(m, d, ref.y), pMonth = personalMonth(pYear, ref.m);

  if (modules.numerology) {
    const lines = [];
    if (kind === "year") {
      lines.push({ head: `Personal Year ${pYear} (${ref.y})`, text: YEAR_MEANINGS[pYear] });
      if (ref.m >= 10) { const next = personalYear(m, d, ref.y + 1); lines.push({ head: `Personal Year ${next} (${ref.y + 1})`, text: YEAR_MEANINGS[next] }); }
    }
    if (kind === "month" || kind === "year") lines.push({ head: `Personal Month ${pMonth}`, text: PERSONAL_MONTH[pMonth] });
    if (kind === "week" || kind === "day") {
      for (let i = 0; i < period.days; i++) {
        const dt = addDays(period.start, i);
        const pm = personalMonth(personalYear(m, d, dt.y), dt.m), pd = personalDay(pm, dt.d);
        lines.push({ head: `${new Date(Date.UTC(dt.y, dt.m - 1, dt.d)).toLocaleDateString("en-GB", { weekday: "short", timeZone: "UTC" })} ${dt.d} · day ${pd}`, text: PERSONAL_DAY[pd] });
      }
    }
    res.parts.push({ key: "numerology", title: "Numerology", lines });
  }
  if (modules.chart) {
    const tr = transits(an.chart, period);
    res.parts.push({ key: "chart", title: "Astrology: planets moving through your chart", lines: tr.map(t => ({ head: `${t.planet}${period.days > 1 ? " starts in" : " in"} ${t.sign}`, text: transitLine(t), events: t.events })), note: an.chart.houseSystem === "solar" ? "Houses are counted from your Sun sign because your birth time or place is missing." : null });
    if (kind === "day" || kind === "week") {
      const moonDays = [];
      for (let i = 0; i < period.days; i++) { const dt = addDays(period.start, i); const lon = positions(noonUtc(dt)).Moon.lon; moonDays.push(`${dt.d}/${dt.m}: Moon in ${signOf(lon).name} (house ${an.chart.houseOf(lon)})`); }
      res.parts.at(-1).moon = moonDays;
    }
  }
  if (modules.vedic && an.vedic && (kind === "month" || kind === "year")) res.parts.push({ key: "vedic", title: "Vedic transits (Gochar)", lines: vedicTransits(an.vedic).map(t => ({ text: t })) });
  if (modules.chinese && kind === "year") {
    const years = ref.m >= 11 ? [ref.y, ref.y + 1] : [ref.y];
    const lines = years.map(Y => { const yr = chineseSign(Y, 7, 1, an.profile.origin); return { head: `${Y}: the ${yr.element} ${yr.animal.name} year`, text: yearRelation(an.chinese.index, yr.index).text }; });
    res.parts.push({ key: "chinese", title: "Chinese zodiac year", lines });
  }
  if (modules.tarot) {
    const c = draw(`fc:${an.seed}:${period.id}`, 1)[0];
    res.parts.push({ key: "tarot", title: `Tarot card of the ${kind}`, card: c });
  }
  return res;
}

/* ---------------- Ask a question ---------------- */
const TOPICS = [
  { id: "love", label: "Love and relationships", planet: "Venus", house: 7, words: ["love", "relationship", "partner", "boyfriend", "girlfriend", "husband", "wife", "marry", "marriage", "crush", "ex", "date", "dating", "حب", "زواج", "خطيب", "حبيب", "زوج", "زوجة"] },
  { id: "work", label: "Work and career", planet: "Saturn", house: 10, words: ["job", "work", "career", "boss", "promotion", "interview", "business", "project", "company", "عمل", "وظيفة", "شغل", "مشروع"] },
  { id: "money", label: "Money", planet: "Jupiter", house: 2, words: ["money", "salary", "debt", "invest", "buy", "sell", "rich", "loan", "price", "فلوس", "مال", "راتب", "دين"] },
  { id: "study", label: "Study and exams", planet: "Mercury", house: 9, words: ["exam", "study", "school", "university", "college", "test", "degree", "scholarship", "امتحان", "دراسة", "جامعة"] },
  { id: "family", label: "Family and home", planet: "Moon", house: 4, words: ["family", "mother", "father", "home", "house", "parents", "brother", "sister", "child", "kids", "عائلة", "أم", "أب", "بيت", "أهل"] },
  { id: "travel", label: "Travel and moving", planet: "Jupiter", house: 9, words: ["travel", "trip", "move", "abroad", "visa", "flight", "سفر", "هجرة", "فيزا"] },
  { id: "friends", label: "Friends and people", planet: "Mercury", house: 11, words: ["friend", "friends", "people", "colleague", "صديق", "أصدقاء"] },
  { id: "health", label: "Health and wellbeing", planet: "Sun", house: 6, words: ["health", "sick", "ill", "doctor", "pain", "pregnant", "صحة", "مرض", "طبيب"] },
  { id: "general", label: "General", planet: "Sun", house: 1, words: [] }
];
export const ASK_TOPICS = TOPICS.map(({ id, label }) => ({ id, label }));
const CRISIS = ["suicide", "kill myself", "end my life", "self harm", "self-harm", "hurt myself", "want to die", "انتحار", "اقتل نفسي", "أنهي حياتي"];

export function detectTopic(q) {
  const s = q.toLowerCase();
  let best = TOPICS.at(-1), bestHits = 0;
  for (const t of TOPICS) { const hits = t.words.filter(w => s.includes(w)).length; if (hits > bestHits) { best = t; bestHits = hits; } }
  return best;
}

export function ask(an, question, kind = "week", topicId = null) {
  const q = (question || "").trim();
  if (CRISIS.some(w => q.toLowerCase().includes(w))) return { crisis: true };
  const topic = topicId && topicId !== "auto" ? TOPICS.find(t => t.id === topicId) : detectTopic(q);
  const period = periodOf(kind);
  const cards = spread("ask", `ask:${an.seed}:${q.toLowerCase()}:${period.id}`);
  let score = cards.reduce((a, c) => a + c.card.score, 0);
  const parts = [];

  const { m, d } = an.profile.birth, ref = today();
  const pYear = personalYear(m, d, ref.y), pMonth = personalMonth(pYear, ref.m), pDay = personalDay(pMonth, ref.d);
  const num = kind === "year" ? pYear : kind === "month" ? pMonth : kind === "week" ? pMonth : pDay;
  const good = { love: [2, 6, 3, 9], work: [1, 4, 8, 22], money: [8, 4, 1], study: [7, 3, 5, 4], family: [6, 2, 4], travel: [5, 9, 3], friends: [3, 2, 11], health: [6, 4, 7], general: [1, 3, 5, 6, 8, 9] }[topic.id];
  if (good.includes(num)) score += 1;
  parts.push({ title: "Your numbers", text: `Your personal ${kind === "day" ? "day" : kind === "year" ? "year" : "month"} number is ${num}. ${kind === "year" ? YEAR_MEANINGS[num] : kind === "day" ? PERSONAL_DAY[num] : PERSONAL_MONTH[num]} ${good.includes(num) ? "This number supports your question." : "This number asks you to focus on its theme first."}` });

  const tr = transits(an.chart, period, [topic.planet]);
  const t = tr[0];
  score += t.tone > 0 ? 1 : t.tone < 0 ? -1 : 0;
  const houseNow = an.chart.houseOf(positions(noonUtc(period.start))[topic.planet].lon);
  parts.push({ title: "The planets", text: `${topic.planet}, the planet of ${PLANET_INFO[topic.planet].area}, is in ${t.sign}${t.retro ? " and retrograde, so expect delays or second chances rather than quick answers" : ""}. It is moving through your house ${houseNow} (${HOUSE_INFO[houseNow - 1].toLowerCase()})${houseNow === topic.house ? ", exactly the area your question is about, which makes this a live issue right now" : ""}.${t.events.length ? " During this period it " + t.events.map(e => `${e.text} on ${e.date.d}/${e.date.m}`).join("; ") + "." : ""}` });

  if (kind === "year" && an.chinese) {
    const yr = chineseSign(ref.y, 7, 1, an.profile.origin);
    const r = yearRelation(an.chinese.index, yr.index);
    score += r.tone === "good" ? 1 : r.tone === "hard" ? -1 : 0;
    parts.push({ title: "The Chinese year", text: r.text });
  }

  const leaning = score >= 3 ? { label: "Favourable", text: "The signs lean towards yes. Move ahead with confidence, and keep doing your part." }
    : score >= 0 ? { label: "Mixed", text: "Not a clear yes or no. Things can go well if you are patient and handle the challenge card's lesson." }
      : { label: "Not yet", text: "The signs suggest waiting or changing your approach. Use the advice card before deciding." };
  const careful = topic.id === "health" ? "For anything about health, please also talk to a doctor. A reading can support you, but it can't replace medical advice." : (topic.id === "money" ? "For big money decisions, check the facts with someone you trust as well." : null);
  return { topic, period, cards, parts, leaning, careful };
}
