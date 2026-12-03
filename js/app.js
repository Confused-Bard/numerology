// User interface: the profile form, module choices and every results panel.
import { esc, hash, today, ymdIso, fmtDate } from "./util.js";
import { ORIGINS, originById, numerologyReading, meaningFor, GRIDS, LUCK_TEXT, BURJ, SYSTEMS } from "./numerology.js";
import { birthChart, vedicChart, signOf, SIGNS, PLANETS, RASHI, aspectBetween, utcOffsetLabel } from "./astro.js";
import { SIGN_INFO, PLANET_INFO, HOUSE_INFO, ASPECT_TEXT, BIG_THREE, ELEMENT_TEXT, NAK_TEXT } from "./astrodata.js";
import { chineseSign, yearRelation } from "./chinese.js";
import { spread, SPREADS, symbolFor } from "./tarot.js";
import { forecast, ask, ASK_TOPICS, vedicTransits } from "./insight.js";
import { compare, exportProfile, encodeProfile, decodeProfile } from "./compat.js";
import { CITIES, cityLabel, findCity } from "./cities.js";

const $ = s => document.querySelector(s);
const MODULES = [
  { id: "numerology", label: "Name and numbers", hint: "Numerology in your name's own tradition" },
  { id: "chart", label: "Birth chart (astral map)", hint: "Sun, Moon, Rising sign and planets" },
  { id: "vedic", label: "Vedic chart (Jyotish)", hint: "Indian astrology: Rashi and Nakshatra" },
  { id: "chinese", label: "Chinese zodiac", hint: "Your animal sign and element" },
  { id: "tarot", label: "Tarot", hint: "Card of the day and spreads" },
  { id: "forecast", label: "Forecasts", hint: "Today, this week, month and year" },
  { id: "ask", label: "Ask a question", hint: "Ask about love, work, money and more" },
  { id: "compat", label: "Compatibility", hint: "Couples, friends, family and work" }
];
const TAB_LABEL = { numerology: "Numbers", chart: "Birth chart", vedic: "Vedic", chinese: "Chinese zodiac", tarot: "Tarot", forecast: "Forecast", ask: "Ask", compat: "Compatibility" };
const store = {
  get(k) { try { return JSON.parse(localStorage.getItem("nr." + k)); } catch { return null; } },
  set(k, v) { try { localStorage.setItem("nr." + k, JSON.stringify(v)); } catch { /* storage unavailable */ } }
};
const G = s => s + "︎"; // show symbols as text, not emoji

/* ================= Profile form (used for you and for the other person) ================= */
function profileFormHTML(p) {
  return `
  <div><label class="f" for="${p}_name">Full name (in English letters)</label>
    <input id="${p}_name" type="text" placeholder="e.g. Sara Ahmed Hassan">
    <div class="hint">The full name given at birth.</div></div>
  <div><label class="f" for="${p}_origin">Where does the name come from?</label>
    <select id="${p}_origin">${ORIGINS.map(o => `<option value="${o.id}">${esc(o.label)}</option>`).join("")}</select>
    <div class="hint" id="${p}_sysHint"></div></div>
  <div id="${p}_nativeBox" hidden><label class="f" for="${p}_native" id="${p}_nativeLabel">Name in its own letters</label>
    <input id="${p}_native" type="text" dir="auto"><div class="hint" id="${p}_nativeHint"></div></div>
  <div id="${p}_motherBox" hidden><label class="f" for="${p}_mother">Mother's first name in Arabic letters (optional)</label>
    <input id="${p}_mother" type="text" dir="rtl" placeholder="مثلاً: مريم">
    <div class="hint">Used only for the traditional burj of the name (برج الاسم): your name plus your mother's name, counted by 12. It is never saved in shared files.</div></div>
  <div id="${p}_cjkBox" hidden>
    <label class="f" for="${p}_cjk">Name in characters (漢字 / 汉字 / 한자)</label>
    <input id="${p}_cjk" type="text" placeholder="e.g. 山田太郎">
    <div class="row" style="margin-top:8px"><div><label class="f" for="${p}_surLen">Family name length</label>
      <select id="${p}_surLen"><option value="1">1 character</option><option value="2">2 characters</option></select></div><div></div></div>
    <div class="hint">Type the number of brush strokes for each character. Many naming schools use the traditional (Kangxi) stroke count.</div>
    <div class="strokes" id="${p}_strokes"></div></div>
  <div class="row">
    <div><label class="f" for="${p}_dob">Date of birth</label><input id="${p}_dob" type="date"></div>
    <div><label class="f" for="${p}_tob">Time of birth</label><input id="${p}_tob" type="time">
      <label class="inline"><input type="checkbox" id="${p}_noTime"> I don't know the time</label></div>
  </div>
  <div><label class="f" for="${p}_place">Place of birth</label>
    <input id="${p}_place" type="text" list="cityList" placeholder="Start typing a city, e.g. Baghdad">
    <div class="hint">Needed for the Rising sign and houses. Choose from the list.</div>
    <details id="${p}_manual" style="margin-top:8px"><summary>My city isn't in the list</summary>
      <div class="row3"><div><label class="f" for="${p}_lat">Latitude</label><input id="${p}_lat" type="number" step="0.001" placeholder="33.31"></div>
      <div><label class="f" for="${p}_lon">Longitude</label><input id="${p}_lon" type="number" step="0.001" placeholder="44.37"></div>
      <div><label class="f" for="${p}_tz">Time zone</label><select id="${p}_tz"></select></div></div>
      <div class="hint">North and east are positive; south and west negative. Search your city's coordinates online.</div></details></div>`;
}

function bindProfileForm(p) {
  const tz = $(`#${p}_tz`);
  let zones = []; try { zones = Intl.supportedValuesOf("timeZone"); } catch { zones = ["UTC"]; }
  tz.innerHTML = `<option value="">Choose…</option>` + zones.map(z => `<option>${z}</option>`).join("");
  const update = () => {
    const o = originById($(`#${p}_origin`).value);
    const script = o.script;
    $(`#${p}_sysHint`).textContent = `Uses ${SYSTEMS[o.system].label}. ${SYSTEMS[o.system].about}`;
    const showNative = ["arabic", "hebrew", "greek", "armenian", "cyrillic"].includes(script);
    $(`#${p}_nativeBox`).hidden = !showNative;
    $(`#${p}_motherBox`).hidden = !(script === "arabic" && p === "you");
    $(`#${p}_cjkBox`).hidden = script !== "cjk";
    const labels = { arabic: ["Name in Arabic letters", "e.g. سارة أحمد حسن", "Needed for Abjad. Write it the way it is spelled in Arabic script."],
      hebrew: ["Name in Hebrew letters", "e.g. שרה", "Needed for Gematria."], greek: ["Name in Greek letters", "e.g. Ελένη", "Needed for Isopsephy."],
      armenian: ["Name in Armenian letters", "e.g. Անի", "Needed for the Armenian letter numbers."], cyrillic: ["Name in Cyrillic (optional)", "e.g. Анна Иванова", "With Cyrillic letters the Russian system is used; without them, the Western system."] };
    if (labels[script]) { $(`#${p}_nativeLabel`).textContent = labels[script][0]; $(`#${p}_native`).placeholder = labels[script][1]; $(`#${p}_nativeHint`).textContent = labels[script][2]; $(`#${p}_native`).dir = script === "arabic" || script === "hebrew" ? "rtl" : "ltr"; }
  };
  const strokes = () => {
    const chars = [...$(`#${p}_cjk`).value].filter(c => /[㐀-鿿豈-﫿\u{20000}-\u{2ffff}々]/u.test(c));
    const box = $(`#${p}_strokes`);
    const old = [...box.querySelectorAll("input")].map(i => i.value);
    box.innerHTML = chars.map((c, i) => `<label>${esc(c)}<input type="number" min="1" max="64" inputmode="numeric" value="${esc(old[i] || "")}" aria-label="Strokes in ${esc(c)}"></label>`).join("");
  };
  $(`#${p}_origin`).addEventListener("change", update);
  $(`#${p}_cjk`).addEventListener("input", strokes);
  $(`#${p}_noTime`).addEventListener("change", e => { $(`#${p}_tob`).disabled = e.target.checked; });
  update();
  return { update, strokes };
}

function readProfileForm(p) {
  const errors = [];
  const name = $(`#${p}_name`).value.trim();
  const origin = $(`#${p}_origin`).value;
  const dob = $(`#${p}_dob`).value;
  if (!/[A-Za-z]/.test(name.normalize("NFD"))) errors.push("Please write the name in English letters.");
  if (!dob) errors.push("Please choose the date of birth.");
  const [y, m, d] = (dob || "0-0-0").split("-").map(Number);
  if (dob && (y < 1800 || y > new Date().getFullYear())) errors.push("Please enter a valid birth year.");
  const noTime = $(`#${p}_noTime`).checked;
  const time = noTime ? null : ($(`#${p}_tob`).value || null);
  const placeText = $(`#${p}_place`).value.trim();
  let place = null;
  const city = findCity(placeText);
  const lat = parseFloat($(`#${p}_lat`).value), lon = parseFloat($(`#${p}_lon`).value), tz = $(`#${p}_tz`).value;
  if (!isNaN(lat) && !isNaN(lon) && tz) place = { name: placeText || `${lat}, ${lon}`, lat, lon, tz };
  else if (city) place = { name: cityLabel(city), lat: city[2], lon: city[3], tz: city[4] };
  else if (placeText) errors.push("Choose the birth place from the list, or open “My city isn't in the list” and enter its coordinates.");
  const o = originById(origin);
  const profile = { v: 1, name, origin, nativeName: $(`#${p}_native`).value.trim(), birth: { y, m, d, time, place } };
  if (p === "you") profile.motherNative = $(`#${p}_mother`).value.trim();
  if (o.script === "cjk") {
    const chars = [...$(`#${p}_strokes`).querySelectorAll("label")].map(l => l.firstChild.textContent);
    const strokes = [...$(`#${p}_strokes`).querySelectorAll("input")].map(i => parseInt(i.value, 10));
    profile.cjk = { chars: chars.join(""), strokes, surnameLen: parseInt($(`#${p}_surLen`).value, 10) };
  }
  return { profile, errors };
}

function fillProfileForm(p, prof, binder) {
  if (!prof) return;
  $(`#${p}_name`).value = prof.name || "";
  $(`#${p}_origin`).value = prof.origin || "other";
  $(`#${p}_native`).value = prof.nativeName || "";
  if ($(`#${p}_mother`)) $(`#${p}_mother`).value = prof.motherNative || "";
  const b = prof.birth || {};
  if (b.y) $(`#${p}_dob`).value = ymdIso(b);
  $(`#${p}_tob`).value = b.time || "";
  $(`#${p}_noTime`).checked = !b.time && !!b.y; $(`#${p}_tob`).disabled = $(`#${p}_noTime`).checked;
  if (b.place) {
    const c = findCity(b.place.name);
    $(`#${p}_place`).value = b.place.name;
    if (!c) { $(`#${p}_lat`).value = b.place.lat; $(`#${p}_lon`).value = b.place.lon; $(`#${p}_tz`).value = b.place.tz; $(`#${p}_manual`).open = true; }
  }
  binder.update();
  if (prof.cjk) {
    $(`#${p}_cjk`).value = prof.cjk.chars || ""; $(`#${p}_surLen`).value = String(prof.cjk.surnameLen || 1);
    binder.strokes();
    [...$(`#${p}_strokes`).querySelectorAll("input")].forEach((inp, i) => inp.value = prof.cjk.strokes?.[i] || "");
  }
}

/* ================= Analysis ================= */
function analyze(profile) {
  const num = numerologyReading(profile);
  const chart = birthChart(profile.birth);
  const vedic = vedicChart(chart);
  const chinese = chineseSign(profile.birth.y, profile.birth.m, profile.birth.d, profile.origin);
  const seed = hash(`${profile.name}|${ymdIso(profile.birth)}|${profile.birth.time || ""}`);
  return { profile, num, chart, vedic, chinese, seed };
}

/* ================= Rendering helpers ================= */
function numberCard(n, title, opts = {}) {
  const m = meaningFor(n.value, n.meaningSet || opts.set);
  if (!m) return "";
  const indian = (n.meaningSet || opts.set) === "indian";
  return `<article class="card">
    <div class="card-head"><div class="big-num">${n.value}</div><div><div class="kind">${esc(title)}</div>
      <h3>${esc(m.title)}${m.master ? '<span class="master">Master number</span>' : ""}</h3></div></div>
    <p class="what">${esc(n.what || "")}</p>
    ${indian ? `<p class="note">Ruling planet: ${esc(m.planet)} · Lucky day: ${esc(m.day)} · Colours: ${esc(m.colors)}</p>` : ""}
    <p>${esc(m.text)}</p>
    <div class="traits"><div class="good"><h4>Strengths</h4><ul class="dots">${m.strengths.map(t => `<li>${esc(t)}</li>`).join("")}</ul></div>
    <div class="grow"><h4>Watch out for</h4><ul class="dots">${(m.growth || []).map(t => `<li>${esc(t)}</li>`).join("")}</ul></div></div>
    ${n.steps ? `<details class="steps"><summary>How this was calculated</summary>${n.steps.map(s => `<p>${esc(s)}</p>`).join("")}</details>` : ""}
  </article>`;
}
const scoreBar = (s, label = "") => `<div class="score"><span>${label}</span><div class="bar"><i style="width:${Math.round(s)}%"></i></div><span>${Math.round(s)}%</span></div>`;
function tarotCards(list) {
  return `<div class="cards">${list.map(({ position, card }) => `<div class="tcard${card.reversed ? " rev" : ""}">
    <div class="pos">${esc(position)}</div><div class="face">${esc(symbolFor(card))}</div>
    <div class="name">${esc(card.name)}${card.reversed ? " (reversed)" : ""}</div>
    <div class="kw">${esc(card.reversed ? card.rev : card.up)}</div>
    <div class="txt">${esc(card.reversed ? "Reversed: the lesson is blocked or turned inward. " + card.text : card.text)}</div></div>`).join("")}</div>`;
}

/* ================= Panels ================= */
function panelNumerology(an) {
  const n = an.num;
  const chips = [...n.dateNumbers, ...n.nameNumbers].map(x => `<div class="chip"><div class="num">${x.value}</div><div class="lbl">${esc(x.label.split(" (")[0])}</div></div>`);
  let html = `<div class="card"><div class="kind">Your name's tradition</div><h3>${esc(n.origin.label)} → ${esc(n.systemInfo.label)}</h3><p class="note">${esc(n.systemInfo.about)}</p>
    ${n.notes.map(t => `<div class="notice">${esc(t)}</div>`).join("")}</div>
    <div class="summary">${chips.join("")}</div>`;
  // Show each meaning once; a repeated number gets a short card pointing back to it.
  const seen = new Map();
  for (const x of [...n.dateNumbers, ...n.nameNumbers]) {
    const key = `${x.meaningSet || "western"}:${x.value}`;
    if (seen.has(key)) {
      const m = meaningFor(x.value, x.meaningSet);
      html += `<article class="card"><div class="card-head"><div class="big-num">${x.value}</div><div><div class="kind">${esc(x.label)}</div><h3>${esc(m.title)}, again</h3></div></div>
        <p class="what">${esc(x.what || "")}</p><p>This is the same number as your ${esc(seen.get(key))}, so read its meaning above. A number that repeats in your chart is one of your strongest themes.</p>
        ${x.steps ? `<details class="steps"><summary>How this was calculated</summary>${x.steps.map(s => `<p>${esc(s)}</p>`).join("")}</details>` : ""}</article>`;
    } else { seen.set(key, x.label); html += numberCard(x, x.label); }
  }
  if (n.extras?.type === "burj") {
    const e = n.extras;
    html += `<article class="card"><div class="card-head"><div class="big-num">${e.burj}</div><div><div class="kind">برج الاسم · Burj of the name</div><h3>${e.info.ar} · ${e.info.en}</h3></div></div>
      <p class="what">The traditional Arab method: the abjad value of your name${e.motherTotal != null ? " plus your mother's name" : ""}, divided by 12; the remainder gives the burj (Aries = 1 … Pisces = 12). It is a name sign, separate from your birth-date sign.</p>
      <p>${esc(SIGN_INFO[e.burj - 1].text)} Element: ${e.info.element}. ${ELEMENT_TEXT[e.info.element]}</p>
      ${e.motherTotal == null ? `<p class="notice">Add your mother's first name in Arabic letters above for the full traditional calculation.</p>` : ""}
      <details class="steps"><summary>How this was calculated</summary><p>Name ${e.nameTotal}${e.motherTotal != null ? ` + mother ${e.motherTotal} = ${e.combined}` : ""}</p><p>${e.combined} ÷ 12 leaves ${e.combined % 12} → ${e.burj}</p></details></article>`;
  }
  if (n.extras?.type === "grids") {
    const g = n.extras;
    html += `<article class="card"><div class="kind">${g.japanese ? "姓名判断 · Seimei handan" : "五格 · Five Grids"}</div><h3>${esc(g.chars)} · strokes ${g.strokes.join(" + ")}</h3>
      <table class="t"><tr><th>Grid</th><th>Number</th><th>Fortune</th><th>What it governs</th></tr>
      ${Object.entries(GRIDS).map(([k, info]) => `<tr><td>${info.zh} ${info.label}</td><td>${g.grids[k].value}</td><td><span class="pill ${g.grids[k].cls}">${g.grids[k].cls === "good" ? "Fortunate" : g.grids[k].cls === "mixed" ? "Mixed" : "Difficult"}</span></td><td>${esc(info.what)}</td></tr>`).join("")}</table>
      <p style="margin-top:12px">${esc(LUCK_TEXT[g.grids.person.cls])} This is your Person grid, the most important one. Your Total grid is ${esc(g.grids.total.cls === "good" ? "fortunate" : g.grids.total.cls === "mixed" ? "mixed" : "difficult")}: ${esc(LUCK_TEXT[g.grids.total.cls].toLowerCase())}</p>
      <p class="note">Schools differ on a few of the 81 numbers and on stroke counting; this follows the common classification.</p></article>`;
  }
  return html;
}

function wheelSVG(chart) {
  const S = 440, c = S / 2, R1 = 205, R2 = 172, R3 = 150, R4 = 100;
  const ref = chart.asc != null ? chart.asc : chart.firstSign * 30;
  const pt = (lon, r) => { const a = (180 + (lon - ref)) * Math.PI / 180; return [c + r * Math.cos(a), c - r * Math.sin(a)]; };
  let s = `<svg class="wheel" viewBox="-34 -18 ${S + 68} ${S + 36}" role="img" aria-label="Birth chart wheel"><circle cx="${c}" cy="${c}" r="${R1}" fill="rgba(255,255,255,.03)" stroke="#e8c46888"/><circle cx="${c}" cy="${c}" r="${R2}" fill="none" stroke="#e8c46866"/><circle cx="${c}" cy="${c}" r="${R4}" fill="rgba(0,0,0,.25)" stroke="#e8c46844"/>`;
  for (let i = 0; i < 12; i++) {
    const [x1, y1] = pt(i * 30, R4), [x2, y2] = pt(i * 30, R1);
    s += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#e8c46833"/>`;
    const [gx, gy] = pt(i * 30 + 15, (R1 + R2) / 2);
    s += `<text x="${gx}" y="${gy + 6}" text-anchor="middle" font-size="17" fill="#e8c468">${G(SIGN_INFO[i].glyph)}</text>`;
    const house = chart.houseOf(i * 30 + 1);
    const [hx, hy] = pt(i * 30 + 15, R4 + 12);
    s += `<text x="${hx}" y="${hy + 4}" text-anchor="middle" font-size="10" fill="#a9a3c7">${house}</text>`;
  }
  // Aspect lines between the main planets.
  const main = ["Sun", "Moon", "Mercury", "Venus", "Mars", "Jupiter", "Saturn", "Uranus", "Neptune", "Pluto"];
  for (let i = 0; i < main.length; i++) for (let j = i + 1; j < main.length; j++) {
    const asp = aspectBetween(chart.pos[main[i]].lon, chart.pos[main[j]].lon);
    if (!asp || asp.name === "conjunction") continue;
    const [x1, y1] = pt(chart.pos[main[i]].lon, R4 - 4), [x2, y2] = pt(chart.pos[main[j]].lon, R4 - 4);
    s += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${asp.nature > 0 ? "#8fe0a8" : "#ff9b9b"}" stroke-opacity=".55" stroke-width="1"/>`;
  }
  // Planets, spread apart when they sit close together.
  const items = PLANETS.map(p => ({ p, lon: chart.pos[p].lon })).sort((a, b) => a.lon - b.lon);
  const shown = items.map(x => ({ ...x, at: x.lon }));
  for (let k = 0; k < 3; k++) for (let i = 1; i < shown.length; i++) if (shown[i].at - shown[i - 1].at < 8) shown[i].at = shown[i - 1].at + 8;
  for (const it of shown) {
    const [x, y] = pt(it.at, (R2 + R4) / 2 + 8), [tx, ty] = pt(it.lon, R2);
    const [lx, ly] = pt(it.lon, R2 - 6);
    s += `<line x1="${tx}" y1="${ty}" x2="${lx}" y2="${ly}" stroke="#ece9f7"/>`;
    s += `<text x="${x}" y="${y + 6}" text-anchor="middle" font-size="17" fill="#ece9f7">${G(PLANET_INFO[it.p].glyph)}</text>`;
  }
  if (chart.asc != null) {
    const [ax, ay] = pt(chart.asc, R1 + 2), [mx, my] = pt(chart.mc, R1 + 2);
    s += `<text x="${ax - 4}" y="${ay + 4}" text-anchor="end" font-size="12" fill="#9d7cf2" font-family="system-ui">ASC</text><text x="${mx}" y="${my - 4}" text-anchor="middle" font-size="12" fill="#9d7cf2" font-family="system-ui">MC</text>`;
  }
  return s + `</svg>`;
}

function panelChart(an) {
  const ch = an.chart, b = an.profile.birth;
  const sun = signOf(ch.pos.Sun.lon), moon = signOf(ch.pos.Moon.lon);
  const asc = ch.asc != null ? signOf(ch.asc) : null;
  let html = `<div class="card"><div class="kind">Your astral map</div><h3>${esc(an.profile.name)}</h3>
    <p class="note">${fmtDate(ymdIso(b))}${b.time ? " at " + b.time : " (time unknown, noon used)"}${b.place ? ` · ${esc(b.place.name)} (${utcOffsetLabel(ch.ms, b.place.tz)})` : " · place unknown"}</p>
    ${wheelSVG(ch)}
    <p class="note">Glyphs on the inner ring are planets; green lines are easy aspects, red lines tense ones. Numbers are houses (Whole Sign${ch.houseSystem === "solar" ? ", counted from your Sun sign because the birth time or place is missing" : ""}).</p>
    ${!ch.timeKnown && ch.moonRange && ch.moonRange[0] !== ch.moonRange[1] ? `<div class="notice">The Moon changed sign on your birth day (${ch.moonRange[0]} to ${ch.moonRange[1]}). Your birth time decides which one is yours.</div>` : ""}
    ${!asc ? `<div class="notice">Add your birth time and place to reveal your Rising sign and true houses.</div>` : ""}</div>`;
  const big = [["Sun", sun, BIG_THREE.Sun], ["Moon", moon, BIG_THREE.Moon], ...(asc ? [["Rising", asc, BIG_THREE.Asc]] : [])];
  html += big.map(([k, sg, intro]) => `<article class="card"><div class="card-head"><div class="big-num">${G(SIGN_INFO[sg.index].glyph)}</div><div><div class="kind">${k} sign</div><h3>${sg.name}</h3></div></div>
    <p class="what">${esc(intro)}</p><p>${esc(SIGN_INFO[sg.index].text)}</p><p class="note">${SIGN_INFO[sg.index].element} · ${SIGN_INFO[sg.index].mode} · ruled by ${SIGN_INFO[sg.index].ruler}</p></article>`).join("");

  html += `<div class="card"><h3>Every planet in your chart</h3><table class="t"><tr><th>Planet</th><th>Position</th><th>House</th></tr>
    ${PLANETS.map(p => { const sg = signOf(ch.pos[p].lon); return `<tr><td><span class="glyph">${G(PLANET_INFO[p].glyph)}</span> ${p === "Node" ? "North Node" : p}${ch.pos[p].retro ? " ℞" : ""}</td><td>${sg.text}</td><td>${ch.houseOf(ch.pos[p].lon)}</td></tr>`; }).join("")}
    ${asc ? `<tr><td>Ascendant</td><td>${asc.text}</td><td>1</td></tr><tr><td>Midheaven</td><td>${signOf(ch.mc).text}</td><td>${ch.houseOf(ch.mc)}</td></tr>` : ""}</table></div>`;

  html += `<div class="card lines"><h3>What each placement means</h3>${PLANETS.map(p => {
    const sg = signOf(ch.pos[p].lon), h = ch.houseOf(ch.pos[p].lon), info = PLANET_INFO[p];
    return `<p><strong>${p === "Node" ? "North Node" : p} in ${sg.name}, house ${h}.</strong> ${cap(info.short)} is ${SIGN_INFO[sg.index].key}. This plays out in ${HOUSE_INFO[h - 1].toLowerCase()}.${ch.pos[p].retro ? " Retrograde: this energy works inward first and matures with time." : ""}</p>`;
  }).join("")}</div>`;

  const main = ["Sun", "Moon", "Mercury", "Venus", "Mars", "Jupiter", "Saturn", "Uranus", "Neptune", "Pluto"];
  const asps = [];
  for (let i = 0; i < main.length; i++) for (let j = i + 1; j < main.length; j++) { const a = aspectBetween(ch.pos[main[i]].lon, ch.pos[main[j]].lon); if (a) asps.push({ a: main[i], b: main[j], ...a }); }
  asps.sort((x, y) => x.exact - y.exact);
  html += `<div class="card lines"><h3>Aspects: how your planets talk to each other</h3>${asps.slice(0, 12).map(x => `<p><strong>${x.a} ${x.name} ${x.b}</strong> (orb ${x.exact.toFixed(1)}°): ${PLANET_INFO[x.a].area} and ${PLANET_INFO[x.b].area} ${ASPECT_TEXT[x.name]}.</p>`).join("") || "<p>No close aspects.</p>"}</div>`;

  const counts = { Fire: 0, Earth: 0, Air: 0, Water: 0 };
  ["Sun", "Moon", "Mercury", "Venus", "Mars", "Jupiter", "Saturn"].forEach(p => counts[SIGN_INFO[signOf(ch.pos[p].lon).index].element]++);
  if (asc) counts[SIGN_INFO[asc.index].element]++;
  const top = Object.entries(counts).sort((a, b) => b[1] - a[1]);
  html += `<div class="card"><h3>Element balance</h3>${top.map(([e, n]) => scoreBar(n / (asc ? 8 : 7) * 100, e)).join("")}
    <p style="margin-top:10px">Your strongest element is ${top[0][0]}. ${ELEMENT_TEXT[top[0][0]]}${top[3][1] === 0 ? ` You have no planets in ${top[3][0]}, so ${ELEMENT_TEXT[top[3][0]].toLowerCase().replace(".", "")} may be something you learn from others.` : ""}</p></div>`;
  return html;
}
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);

function panelVedic(an) {
  const v = an.vedic, ch = an.chart;
  const nk = v.nakshatra;
  let html = `<div class="card"><div class="kind">Jyotish (sidereal zodiac)</div><h3>Rashi ${RASHI[v.rashi]} (${SIGNS[v.rashi]} Moon)</h3>
    <p class="what">Vedic astrology measures the zodiac against the stars, about ${v.ayanamsa.toFixed(1)}° behind the Western (tropical) zodiac, and puts the Moon sign (Rashi) at the centre.</p>
    <p>${esc(SIGN_INFO[v.rashi].text)}</p></div>
    <article class="card"><div class="card-head"><div class="big-num">${nk.index + 1}</div><div><div class="kind">Janma Nakshatra (birth star)</div><h3>${nk.name}, pada ${nk.pada}</h3></div></div>
    <p>${esc(NAK_TEXT[nk.index])} Its ruling planet is ${nk.lord}, which also starts your Vimshottari dasha (planetary life periods).</p>
    ${!ch.timeKnown ? `<p class="notice">Without a birth time the Moon's nakshatra may be off by one; it moves about 13° a day.</p>` : ""}</article>`;
  html += `<div class="card"><table class="t"><tr><th>Graha</th><th>Rashi</th><th>Degree</th></tr>
    ${v.lagna != null ? `<tr><td>Lagna (Ascendant)</td><td>${RASHI[Math.floor(v.lagna / 30)]}</td><td>${(v.lagna % 30).toFixed(1)}°</td></tr>` : ""}
    ${["Sun", "Moon", "Mars", "Mercury", "Jupiter", "Venus", "Saturn"].map(p => `<tr><td>${p}</td><td>${RASHI[Math.floor(v.sid[p] / 30)]}</td><td>${(v.sid[p] % 30).toFixed(1)}°</td></tr>`).join("")}
    <tr><td>Rahu</td><td>${RASHI[Math.floor(v.sid.Node / 30)]}</td><td>${(v.sid.Node % 30).toFixed(1)}°</td></tr><tr><td>Ketu</td><td>${RASHI[Math.floor(v.sid.Ketu / 30)]}</td><td>${(v.sid.Ketu % 30).toFixed(1)}°</td></tr></table>
    ${v.lagna == null ? `<p class="note">Add your birth time and place to see your Lagna.</p>` : ""}</div>`;
  html += `<div class="card lines"><h3>Right now (Gochar)</h3>${vedicTransits(v).map(t => `<p>${esc(t)}</p>`).join("")}</div>`;
  return html;
}

function panelChinese(an) {
  const c = an.chinese, t = today();
  const yr = chineseSign(t.y, 7, 1, an.profile.origin);
  const rel = yearRelation(c.index, yr.index);
  return `<article class="card"><div class="card-head"><div class="big-num">${c.animal.zh}</div><div><div class="kind">${c.polarity} ${c.element}</div><h3>${c.element} ${c.animal.name}</h3></div></div>
    <p>People born in the year of the ${c.animal.name} are ${c.animal.traits}. Your element, ${c.element}, adds ${c.elementText}.</p>
    <p class="note">Your zodiac year is ${c.year}. ${an.profile.origin === "japanese" ? "In Japan the zodiac year starts on 1 January." : `It is counted from Lunar New Year (${fmtDate(chineseSign(an.profile.birth.y, 1, 1, "chinese").newYear)} in your birth year).`}</p></article>
    <div class="card"><h3>${t.y}: the year of the ${yr.element} ${yr.animal.name}</h3><p>${esc(rel.text)}</p></div>`;
}

function panelTarot(an) {
  const t = ymdIso(today());
  return `<div class="card"><h3>Your card of the day</h3>${tarotCards(spread("single", `day:${an.seed}:${t}`))}</div>
    <div class="card"><h3>Draw a spread</h3><div class="btns">${Object.entries(SPREADS).filter(([k]) => k !== "ask" && k !== "love").map(([k, s]) => `<button type="button" class="secondary" data-spread="${k}">${esc(s.name)}</button>`).join("")}</div>
    <div id="spreadOut"><p class="note">Think of your question, then choose a spread.</p></div></div>`;
}

function panelForecast() {
  return `<div class="subtabs">${["day", "week", "month", "year"].map((k, i) => `<button type="button" class="tab${i === 1 ? " on" : ""}" data-fc="${k}">${{ day: "Today", week: "This week", month: "This month", year: "This year" }[k]}</button>`).join("")}</div><div id="fcOut"></div>`;
}
function renderForecast(an, kind, mods) {
  const f = forecast(an, kind, mods);
  $("#fcOut").innerHTML = `<h2>${esc(f.period.label)}</h2>` + f.parts.map(p => `<div class="card lines"><h3>${esc(p.title)}</h3>
    ${p.card ? tarotCards([{ position: `Card of the ${kind}`, card: p.card }]) : ""}
    ${(p.lines || []).map(l => `<p>${l.head ? `<strong>${esc(l.head)}.</strong> ` : ""}${esc(l.text)}</p>${(l.events || []).map(e => `<p class="event">→ ${e.date.d}/${e.date.m}: ${esc(e.text)}</p>`).join("")}`).join("")}
    ${p.moon ? `<h4>The Moon this ${kind}</h4>${p.moon.map(x => `<p class="event">${esc(x)}</p>`).join("")}` : ""}
    ${p.note ? `<p class="note">${esc(p.note)}</p>` : ""}</div>`).join("") || `<p class="note">Choose Name and numbers, Birth chart, Chinese zodiac or Tarot above to fill your forecast.</p>`;
}

function panelAsk() {
  return `<div class="card"><h3>Ask about anything in your life</h3>
    <label class="f" for="askQ">Your question</label><textarea id="askQ" placeholder="e.g. Will things work out with my new job?"></textarea>
    <div class="row" style="margin-top:12px"><div><label class="f" for="askTopic">Topic</label><select id="askTopic"><option value="auto">Detect from my question</option>${ASK_TOPICS.map(t => `<option value="${t.id}">${esc(t.label)}</option>`).join("")}</select></div>
    <div><label class="f" for="askWhen">When</label><select id="askWhen"><option value="day">Today</option><option value="week" selected>This week</option><option value="month">This month</option><option value="year">This year</option></select></div></div>
    <button type="button" class="primary" id="askBtn" style="margin-top:14px">Ask ✦</button>
    <p class="note">The same question in the same period gives the same answer, so the cards can't be re-rolled.</p></div><div id="askOut"></div>`;
}
function renderAsk(an) {
  const q = $("#askQ").value;
  if (!q.trim()) { $("#askOut").innerHTML = `<p class="error">Type your question first.</p>`; return; }
  const r = ask(an, q, $("#askWhen").value, $("#askTopic").value);
  if (r.crisis) {
    $("#askOut").innerHTML = `<div class="card"><h3>You matter</h3><p>It sounds like you might be going through something very painful. A reading isn't the right help for this. Please reach out now to someone you trust, or to your local emergency number or a crisis line in your country. You don't have to carry this alone.</p></div>`;
    return;
  }
  $("#askOut").innerHTML = `<div class="card"><div class="kind">${esc(r.topic.label)} · ${esc(r.period.label)}</div><div class="overall"><div class="leaning">${esc(r.leaning.label)}</div></div><p>${esc(r.leaning.text)}</p>
    ${r.careful ? `<div class="notice">${esc(r.careful)}</div>` : ""}</div>
    <div class="card"><h3>The cards</h3>${tarotCards(r.cards)}</div>
    ${r.parts.map(p => `<div class="card"><h3>${esc(p.title)}</h3><p>${esc(p.text)}</p></div>`).join("")}`;
}

function panelCompat() {
  return `<div class="card"><h3>1. Share your profile</h3>
    <p class="note">Send your profile to the other person. They open this site, add their own details, then load your file to see how compatible you are.</p>
    <div class="btns"><button type="button" class="secondary" id="shareFile">Send or download my file</button><button type="button" class="secondary" id="copyLink">Copy invite link</button><button type="button" class="secondary" id="copyCode">Copy my code</button></div>
    <p class="note" id="shareMsg"></p></div>
  <div class="card"><h3>2. Add the other person</h3>
    <div class="btns"><label class="secondary" style="display:inline-block;padding:12px 16px;border-radius:10px;background:var(--card2);border:1px solid var(--border);color:var(--gold-soft);cursor:pointer;font-family:system-ui">Load their file<input type="file" id="themFile" accept=".json,application/json" hidden></label></div>
    <label class="f" for="themCode" style="margin-top:10px">…or paste their code or link</label><textarea id="themCode" placeholder="Paste here"></textarea>
    <details style="margin-top:12px" id="themManual"><summary>…or type in their details</summary><div style="display:grid;gap:14px" id="themFields"></div></details>
    <p class="note" id="themMsg"></p></div>
  <div class="card"><h3>3. Compare</h3>
    <div class="row"><div><label class="f" for="relType">Relationship</label><select id="relType"><option value="love">Couple / love</option><option value="marriage">Marriage</option><option value="friends">Friends</option><option value="family">Family</option><option value="work">Work / business</option></select></div>
    <div id="groomBox"><label class="f" for="groom">For Vedic matching, who is the groom?</label><select id="groom"><option value="A">Me</option><option value="B">The other person</option><option value="">Doesn't apply</option></select></div></div>
    <button type="button" class="primary" id="compareBtn" style="margin-top:14px">Show our compatibility ✦</button></div><div id="compatOut"></div>`;
}

/* ================= App state and wiring ================= */
let state = { me: null, other: null, mods: null, themBinder: null };

function selectedModules() {
  const m = {}; MODULES.forEach(x => m[x.id] = $(`#m_${x.id}`).checked); return m;
}

function showResults() {
  const mods = state.mods, an = state.me;
  const tabs = MODULES.filter(x => mods[x.id]).map(x => x.id);
  $("#tabs").hidden = !tabs.length;
  $("#tabs").innerHTML = tabs.map((t, i) => `<button type="button" class="tab${i === 0 ? " on" : ""}" data-tab="${t}">${TAB_LABEL[t]}</button>`).join("");
  $("#panels").innerHTML = tabs.map((t, i) => `<div class="panel" id="p_${t}" ${i ? "hidden" : ""}></div>`).join("");
  const readMods = { numerology: mods.numerology, chart: mods.chart, vedic: mods.vedic, chinese: mods.chinese, tarot: mods.tarot };
  if (!Object.values(readMods).some(Boolean)) Object.assign(readMods, { numerology: true, chart: true, tarot: true });
  const fill = {
    numerology: () => panelNumerology(an), chart: () => panelChart(an), vedic: () => panelVedic(an), chinese: () => panelChinese(an),
    tarot: () => panelTarot(an), forecast: () => panelForecast(), ask: () => panelAsk(), compat: () => panelCompat()
  };
  for (const t of tabs) { try { $(`#p_${t}`).innerHTML = fill[t](); } catch (e) { console.error(e); $(`#p_${t}`).innerHTML = `<p class="error">Something went wrong in this section: ${esc(e.message)}</p>`; } }

  if (mods.forecast) {
    renderForecast(an, "week", readMods);
    $("#p_forecast").addEventListener("click", e => { const b = e.target.closest("[data-fc]"); if (!b) return; $("#p_forecast").querySelectorAll("[data-fc]").forEach(x => x.classList.toggle("on", x === b)); renderForecast(an, b.dataset.fc, readMods); });
  }
  if (mods.tarot) $("#p_tarot").addEventListener("click", e => { const b = e.target.closest("[data-spread]"); if (!b) return; $("#spreadOut").innerHTML = tarotCards(spread(b.dataset.spread, `${an.seed}:${Date.now()}`)); });
  if (mods.ask) $("#askBtn").addEventListener("click", () => renderAsk(an));
  if (mods.compat) wireCompat(readMods);

  $("#tabs").onclick = e => { const b = e.target.closest("[data-tab]"); if (!b) return; openTab(b.dataset.tab); };
  if (state.other && mods.compat) { openTab("compat"); runCompare(readMods); }
  else $("#tabs").scrollIntoView({ behavior: "smooth" });
}
function openTab(t) {
  document.querySelectorAll("#tabs .tab").forEach(x => x.classList.toggle("on", x.dataset.tab === t));
  document.querySelectorAll("#panels .panel").forEach(x => x.hidden = x.id !== `p_${t}`);
  $("#tabs").scrollIntoView({ behavior: "smooth" });
}

function myExport() {
  const p = state.me.profile;
  return exportProfile(p, state.me.num.extras?.type === "burj" ? { burj: state.me.num.extras.burj } : null);
}
function wireCompat(readMods) {
  const code = () => encodeProfile(myExport());
  const msg = t => { $("#shareMsg").textContent = t; };
  const copy = async (text, ok) => { try { await navigator.clipboard.writeText(text); msg(ok); } catch { window.prompt("Copy this:", text); } };
  $("#shareFile").onclick = async () => {
    const data = JSON.stringify(myExport(), null, 2);
    const fname = `${state.me.profile.name.split(" ")[0] || "my"}-profile.json`;
    const file = new File([data], fname, { type: "application/json" });
    if (navigator.canShare && navigator.canShare({ files: [file] })) { try { await navigator.share({ files: [file], title: "My Numerology Reader profile" }); return; } catch { /* cancelled */ } }
    const a = document.createElement("a"); a.href = URL.createObjectURL(file); a.download = fname; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    msg("Downloaded. Send the file to the other person.");
  };
  $("#copyLink").onclick = () => copy(`${location.origin}${location.pathname}#c=${code()}`, "Link copied. When they open it, your profile loads for them automatically.");
  $("#copyCode").onclick = () => copy(code(), "Code copied. They can paste it in step 2.");
  $("#themFields").innerHTML = profileFormHTML("them");
  state.themBinder = bindProfileForm("them");
  if (state.other) $("#themMsg").textContent = `Loaded: ${state.other.name}.`;
  $("#themFile").onchange = async e => {
    const f = e.target.files[0]; if (!f) return;
    try { state.other = decodeProfile(await f.text()); $("#themMsg").textContent = `Loaded: ${state.other.name}.`; store.set("other", state.other); } catch (err) { $("#themMsg").textContent = err.message; }
  };
  $("#themCode").oninput = e => {
    if (!e.target.value.trim()) return;
    try { state.other = decodeProfile(e.target.value); $("#themMsg").textContent = `Loaded: ${state.other.name}.`; store.set("other", state.other); } catch { $("#themMsg").textContent = "That code isn't complete yet."; }
  };
  const groomVis = () => { $("#groomBox").hidden = !(readMods.vedic && ["love", "marriage"].includes($("#relType").value)); };
  $("#relType").onchange = groomVis; groomVis();
  $("#compareBtn").onclick = () => runCompare(readMods);
}
function runCompare(readMods) {
  let other = state.other;
  if ($("#themManual")?.open && $("#them_name")?.value.trim()) {
    const { profile, errors } = readProfileForm("them");
    if (errors.length) { $("#compatOut").innerHTML = `<p class="error">${errors.map(esc).join("<br>")}</p>`; return; }
    other = profile;
  }
  if (!other) { $("#compatOut").innerHTML = `<p class="error">Add the other person first: load their file, paste their code or type in their details.</p>`; return; }
  const B = analyze(other);
  if (other.burj?.burj && !B.num.extras) B.num.extras = { type: "burj", burj: other.burj.burj, info: BURJ[other.burj.burj - 1] };
  else if (other.burj?.burj && B.num.extras?.type === "burj") { B.num.extras.burj = other.burj.burj; B.num.extras.info = BURJ[other.burj.burj - 1]; }
  const type = $("#relType").value;
  const r = compare(state.me, B, { type, modules: readMods, groom: $("#groom").value || null });
  const A = state.me;
  $("#compatOut").innerHTML = `<div class="card"><div class="overall"><div class="kind">${esc(A.profile.name.split(" ")[0])} + ${esc(other.name.split(" ")[0])}</div><div class="pct">${r.overall ?? "–"}%</div><h3>${esc(r.verdict)}</h3></div>
    <p class="note">The name part of each reading uses that person's own tradition. Everything based on birth dates (Life Path, astrology, Chinese zodiac) works the same for everyone, wherever the names come from.</p></div>
    ${r.sections.map(s => `<div class="card"><h3>${esc(s.title)}</h3>${scoreBar(s.score)}
      ${(s.items || []).map(i => `<p style="margin-top:10px"><strong style="color:var(--gold-soft);font-weight:normal">${esc(i.label)}.</strong> ${esc(i.text)}</p>`).join("")}
      ${s.guna ? `<table class="t">${s.guna.rows.map(g => `<tr><td>${esc(g.name)}${g.note ? " *" : ""}</td><td>${g.got} / ${g.max}</td></tr>`).join("")}<tr><th>Total</th><th>${s.guna.total} / 36</th></tr></table><p style="margin-top:8px">${esc(s.guna.verdict)}.</p>` : ""}
      ${s.cards ? tarotCards(s.cards) : ""}
      ${s.note ? `<p class="note">${esc(s.note)}</p>` : ""}</div>`).join("")}`;
}

/* ================= Start ================= */
function init() {
  $("#cityList").innerHTML = CITIES.map(c => `<option value="${esc(cityLabel(c))}"></option>`).join("");
  $("#youFields").innerHTML = profileFormHTML("you");
  const binder = bindProfileForm("you");
  $("#moduleChecks").innerHTML = MODULES.map(m => `<label class="check"><input type="checkbox" id="m_${m.id}" checked><span>${esc(m.label)}<small>${esc(m.hint)}</small></span></label>`).join("");
  const savedMods = store.get("mods");
  if (savedMods) MODULES.forEach(m => { if (m.id in savedMods) $(`#m_${m.id}`).checked = savedMods[m.id]; });
  const syncAll = () => { $("#m_all").checked = MODULES.every(m => $(`#m_${m.id}`).checked); };
  $("#m_all").onchange = e => { MODULES.forEach(m => $(`#m_${m.id}`).checked = e.target.checked); };
  $("#moduleChecks").onchange = syncAll; syncAll();
  fillProfileForm("you", store.get("profile"), binder);

  if (location.hash.startsWith("#c=")) {
    try {
      state.other = decodeProfile(location.hash);
      store.set("other", state.other);
      $("#sharedBanner").hidden = false;
      $("#sharedBanner").textContent = `${state.other.name} shared their profile with you. Fill in your own details and press Reveal to see how compatible you are.`;
      $("#m_compat").checked = true;
      history.replaceState(null, "", location.pathname);
    } catch { /* ignore broken links */ }
  } else state.other = store.get("other");

  $("#form").addEventListener("submit", e => {
    e.preventDefault();
    const { profile, errors } = readProfileForm("you");
    const mods = selectedModules();
    if (!Object.values(mods).some(Boolean)) errors.push("Choose at least one thing to see.");
    if (errors.length) { $("#error").innerHTML = errors.map(esc).join("<br>"); return; }
    $("#error").textContent = "";
    store.set("profile", profile); store.set("mods", mods);
    try { state.me = analyze(profile); } catch (err) { console.error(err); $("#error").textContent = "Something went wrong with the calculation: " + err.message; return; }
    state.mods = mods;
    showResults();
  });
}
init();
