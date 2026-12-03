// Compatibility between two people, plus the shareable profile file.
import { numberPair, BURJ } from "./numerology.js";
import { aspectBetween, signOf, SIGNS } from "./astro.js";
import { SIGN_INFO, ASPECT_TEXT } from "./astrodata.js";
import { animalPair } from "./chinese.js";
import { spread } from "./tarot.js";

const ELEMENT_OF = i => SIGN_INFO[i].element;
export function elementPair(a, b) {
  if (a === b) return { score: 85, text: `Both ${a}: you share the same temperament.` };
  const good = [["Fire", "Air"], ["Earth", "Water"]];
  if (good.some(([x, y]) => (x === a && y === b) || (x === b && y === a))) return { score: 80, text: `${a} and ${b} feed each other: a naturally supportive mix.` };
  return { score: 50, text: `${a} and ${b} work differently, so you need patience to understand each other.` };
}

/* ---------------- Vedic Guna Milan (Ashtakoota, 36 points) ---------------- */
const VARNA = [3, 2, 1, 4, 3, 2, 1, 4, 3, 2, 1, 4];
const GANA = "DMRMDMDDRRMMDRDRDRRMMDRRMMD".split("");
const NADI = [0, 1, 2, 2, 1, 0, 0, 1, 2, 2, 1, 0, 0, 1, 2, 2, 1, 0, 0, 1, 2, 2, 1, 0, 0, 1, 2];
const YONI = ["Horse", "Elephant", "Goat", "Serpent", "Serpent", "Dog", "Cat", "Goat", "Cat", "Rat", "Rat", "Cow", "Buffalo", "Tiger", "Buffalo", "Tiger", "Deer", "Deer", "Dog", "Monkey", "Mongoose", "Monkey", "Lion", "Horse", "Lion", "Cow", "Elephant"];
const YONI_ENEMY = [["Horse", "Buffalo"], ["Elephant", "Lion"], ["Goat", "Monkey"], ["Serpent", "Mongoose"], ["Dog", "Deer"], ["Cat", "Rat"], ["Cow", "Tiger"]];
const VASHYA = i => [0, 1].includes(i) ? "quad" : [2, 5, 6, 10].includes(i) ? "human" : [3, 11].includes(i) ? "water" : i === 4 ? "wild" : i === 7 ? "insect" : i === 8 ? "human" : "quad";
const LORD = ["Mars", "Venus", "Mercury", "Moon", "Sun", "Mercury", "Venus", "Mars", "Jupiter", "Saturn", "Saturn", "Jupiter"];
const FRIENDS = { Sun: [["Moon", "Mars", "Jupiter"], ["Mercury"]], Moon: [["Sun", "Mercury"], ["Mars", "Jupiter", "Venus", "Saturn"]], Mars: [["Sun", "Moon", "Jupiter"], ["Venus", "Saturn"]],
  Mercury: [["Sun", "Venus"], ["Mars", "Jupiter", "Saturn"]], Jupiter: [["Sun", "Moon", "Mars"], ["Saturn"]], Venus: [["Mercury", "Saturn"], ["Mars", "Jupiter"]], Saturn: [["Mercury", "Venus"], ["Jupiter"]] };
const rel = (a, b) => FRIENDS[a][0].includes(b) ? "f" : FRIENDS[a][1].includes(b) ? "n" : "e";

// groom and bride: { nak: 0-26, rashi: 0-11 } from the sidereal Moon.
export function gunaMilan(groom, bride) {
  const rows = [];
  rows.push({ name: "Varna (work and values)", max: 1, got: VARNA[groom.rashi] >= VARNA[bride.rashi] ? 1 : 0 });
  const vg = VASHYA(groom.rashi), vb = VASHYA(bride.rashi);
  rows.push({ name: "Vashya (mutual attraction)", max: 2, got: vg === vb ? 2 : (vg === "insect" || vb === "insect" || vg === "wild" || vb === "wild") ? 0.5 : 1, note: "simplified" });
  const tara = (from, to) => { const c = ((to - from + 27) % 27) + 1; return [3, 5, 7].includes(c % 9) ? 0 : 1.5; };
  rows.push({ name: "Tara (destiny and health)", max: 3, got: tara(bride.nak, groom.nak) + tara(groom.nak, bride.nak) });
  const yg = YONI[groom.nak], yb = YONI[bride.nak];
  rows.push({ name: "Yoni (intimacy)", max: 4, got: yg === yb ? 4 : YONI_ENEMY.some(([x, y]) => (x === yg && y === yb) || (x === yb && y === yg)) ? 0 : 2, note: "simplified" });
  const lg = LORD[groom.rashi], lb = LORD[bride.rashi];
  let gm;
  if (lg === lb) gm = 5; else {
    const r = [rel(lg, lb), rel(lb, lg)].sort().join("");
    gm = { ff: 5, fn: 4, nn: 3, ef: 1, en: 0.5, ee: 0 }[r];
  }
  rows.push({ name: "Graha Maitri (friendship of minds)", max: 5, got: gm });
  const ga = GANA[groom.nak], gb = GANA[bride.nak];
  const gk = [ga, gb].sort().join("");
  rows.push({ name: "Gana (temperament)", max: 6, got: ga === gb ? 6 : { DM: 5, DR: 1, MR: 0 }[gk] });
  const dist = ((bride.rashi - groom.rashi + 12) % 12) + 1;
  rows.push({ name: "Bhakoot (family and wealth)", max: 7, got: [2, 12, 5, 9, 6, 8].includes(dist) ? 0 : 7 });
  rows.push({ name: "Nadi (health and children)", max: 8, got: NADI[groom.nak] === NADI[bride.nak] ? 0 : 8 });
  const total = rows.reduce((a, r) => a + r.got, 0);
  return { rows, total, verdict: total >= 28 ? "Excellent match" : total >= 18 ? "Acceptable match" : "Below the traditional minimum of 18" };
}

/* ---------------- Full comparison ---------------- */
// A and B are analyses: { profile, num, chart, vedic, chinese }
export function compare(A, B, { type = "love", modules, groom = null }) {
  const sections = [];

  if (modules.numerology) {
    const lp = numberPair(A.num.lifePath, B.num.lifePath);
    const nm = numberPair(A.num.compatDigit, B.num.compatDigit);
    const items = [{ label: `Life Paths ${lp.a} and ${lp.b}`, text: lp.text, score: lp.score }, { label: `Name numbers ${nm.a} and ${nm.b}`, text: nm.text, score: nm.score }];
    if (A.num.extras?.type === "burj" && B.num.extras?.type === "burj") {
      const e = elementPair(A.num.extras.info.element, B.num.extras.info.element);
      items.push({ label: `Abjad burj: ${BURJ[A.num.extras.burj - 1].ar} and ${BURJ[B.num.extras.burj - 1].ar}`, text: e.text, score: e.score });
    }
    const note = A.num.system !== B.num.system ? `Each name is read in its own tradition (${A.num.systemInfo.label} and ${B.num.systemInfo.label}), then both are compared on the shared 1 to 9 scale.` : null;
    sections.push({ key: "numerology", title: "Numerology", items, note, score: avg(items.map(i => i.score)) });
  }

  if (modules.chart) {
    const items = [];
    const sA = Math.floor(A.chart.pos.Sun.lon / 30), sB = Math.floor(B.chart.pos.Sun.lon / 30);
    const se = elementPair(ELEMENT_OF(sA), ELEMENT_OF(sB));
    items.push({ label: `Sun signs: ${SIGNS[sA]} and ${SIGNS[sB]}`, text: se.text, score: se.score });
    const mA = Math.floor(A.chart.pos.Moon.lon / 30), mB = Math.floor(B.chart.pos.Moon.lon / 30);
    const me = elementPair(ELEMENT_OF(mA), ELEMENT_OF(mB));
    items.push({ label: `Moon signs: ${SIGNS[mA]} and ${SIGNS[mB]}`, text: `${me.text} The Moon shows emotional needs, so this matters for daily life together.`, score: me.score });
    const pairs = type === "work" ? [["Sun", "Sun"], ["Mercury", "Mercury"], ["Mars", "Mars"], ["Saturn", "Sun"], ["Sun", "Saturn"]]
      : type === "friends" || type === "family" ? [["Sun", "Moon"], ["Moon", "Sun"], ["Moon", "Moon"], ["Mercury", "Mercury"], ["Venus", "Venus"]]
      : [["Sun", "Moon"], ["Moon", "Sun"], ["Venus", "Mars"], ["Mars", "Venus"], ["Venus", "Venus"], ["Moon", "Moon"]];
    let aspectScore = 0;
    const found = [];
    for (const [p, q] of pairs) {
      const asp = aspectBetween(A.chart.pos[p].lon, B.chart.pos[q].lon, 0.8);
      if (asp) { aspectScore += asp.nature * (asp.name === "conjunction" ? 1.2 : 1); found.push(`${A.profile.name.split(" ")[0]}'s ${p} ${asp.name} ${B.profile.name.split(" ")[0]}'s ${q}: these ${ASPECT_TEXT[asp.name]}.`); }
    }
    if (A.chart.asc != null && B.chart.asc != null) {
      const ae = elementPair(ELEMENT_OF(Math.floor(A.chart.asc / 30)), ELEMENT_OF(Math.floor(B.chart.asc / 30)));
      items.push({ label: `Rising signs: ${signOf(A.chart.asc).name} and ${signOf(B.chart.asc).name}`, text: ae.text, score: ae.score });
    }
    items.push({ label: "Planet contacts between your charts", text: found.length ? found.join(" ") : "No close contacts between your main planets: the bond depends more on shared choices than on instant chemistry.", score: Math.max(30, Math.min(97, 62 + aspectScore * 9)) });
    sections.push({ key: "chart", title: "Astrology (synastry)", items, score: avg(items.map(i => i.score)), note: (!A.chart.timeKnown || !B.chart.timeKnown) ? "Without both birth times the Moon may be off by a sign and Rising signs are left out." : null });
  }

  if (modules.vedic && (type === "love" || type === "marriage") && groom) {
    const gr = groom === "A" ? A : B, br = groom === "A" ? B : A;
    const g = gunaMilan({ nak: gr.vedic.nakshatra.index, rashi: gr.vedic.rashi }, { nak: br.vedic.nakshatra.index, rashi: br.vedic.rashi });
    sections.push({ key: "vedic", title: "Vedic Guna Milan (Kundli matching)", guna: g, score: Math.round(g.total / 36 * 100), note: "Traditional Indian marriage matching from the Moon's nakshatra. Vashya and Yoni use simplified tables." });
  }

  if (modules.chinese) {
    const p = animalPair(A.chinese.index, B.chinese.index);
    sections.push({ key: "chinese", title: "Chinese zodiac", items: [{ label: `${A.chinese.animal.name} and ${B.chinese.animal.name}: ${p.label}`, text: p.text, score: p.score }], score: p.score });
  }

  if (modules.tarot) {
    const ids = [A, B].map(x => `${x.profile.name}|${x.profile.birth.y}-${x.profile.birth.m}-${x.profile.birth.d}`).sort().join("+");
    const now = new Date();
    const cards = spread("love", `pair:${ids}:${type}:${now.getFullYear()}-${now.getMonth()}`);
    const score = Math.max(20, Math.min(98, 60 + cards.reduce((a, c) => a + c.card.score, 0) * 7));
    sections.push({ key: "tarot", title: "Tarot relationship reading (this month)", cards, score });
  }

  const overall = sections.length ? Math.round(avg(sections.map(s => s.score))) : null;
  return { sections, overall, verdict: overall == null ? "" : overall >= 80 ? "A naturally strong match" : overall >= 65 ? "A good match with some work" : overall >= 50 ? "A mixed match: real potential, real differences" : "A challenging match that needs patience" };
}
const avg = a => a.reduce((x, y) => x + y, 0) / a.length;

/* ---------------- Profile file ---------------- */
export const FILE_TAG = "numerology-reader-profile";
export function exportProfile(p, burj) {
  const data = { app: FILE_TAG, v: 1, name: p.name, origin: p.origin, nativeName: p.nativeName || "", cjk: p.cjk || null, birth: p.birth, burj: burj || null };
  return data;
}
export function encodeProfile(data) {
  const bytes = new TextEncoder().encode(JSON.stringify(data));
  let bin = ""; bytes.forEach(b => bin += String.fromCharCode(b));
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
export function decodeProfile(text) {
  text = (text || "").trim();
  let obj;
  if (text.startsWith("{")) obj = JSON.parse(text);
  else {
    const code = text.includes("#c=") ? text.split("#c=")[1] : text;
    const b64 = code.replace(/-/g, "+").replace(/_/g, "/");
    const bin = atob(b64 + "===".slice((b64.length + 3) % 4));
    obj = JSON.parse(new TextDecoder().decode(Uint8Array.from(bin, c => c.charCodeAt(0))));
  }
  if (obj.app !== FILE_TAG || !obj.name || !obj.birth?.y) throw new Error("This is not a Numerology Reader profile.");
  return obj;
}
