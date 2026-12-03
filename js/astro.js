// Astronomy engine for birth charts and transits.
// Planet positions follow Paul Schlyter's method ("How to compute planetary positions"),
// accurate to a few arcminutes, which is far finer than a zodiac sign (30°).
import { norm360, sind, cosd, deg, rad } from "./util.js";

export const PLANETS = ["Sun", "Moon", "Mercury", "Venus", "Mars", "Jupiter", "Saturn", "Uranus", "Neptune", "Pluto", "Node"];
export const SIGNS = ["Aries", "Taurus", "Gemini", "Cancer", "Leo", "Virgo", "Libra", "Scorpio", "Sagittarius", "Capricorn", "Aquarius", "Pisces"];

export const jdFromMs = ms => ms / 86400000 + 2440587.5;
const dayNum = jd => jd - 2451543.5;

const ELEMENTS = {
  Mercury: d => [48.3313 + 3.24587e-5 * d, 7.0047 + 5.0e-8 * d, 29.1241 + 1.01444e-5 * d, 0.387098, 0.205635 + 5.59e-10 * d, 168.6562 + 4.0923344368 * d],
  Venus: d => [76.6799 + 2.4659e-5 * d, 3.3946 + 2.75e-8 * d, 54.891 + 1.38374e-5 * d, 0.72333, 0.006773 - 1.302e-9 * d, 48.0052 + 1.6021302244 * d],
  Mars: d => [49.5574 + 2.11081e-5 * d, 1.8497 - 1.78e-8 * d, 286.5016 + 2.92961e-5 * d, 1.523688, 0.093405 + 2.516e-9 * d, 18.6021 + 0.5240207766 * d],
  Jupiter: d => [100.4542 + 2.76854e-5 * d, 1.303 - 1.557e-7 * d, 273.8777 + 1.64505e-5 * d, 5.20256, 0.048498 + 4.469e-9 * d, 19.895 + 0.0830853001 * d],
  Saturn: d => [113.6634 + 2.3898e-5 * d, 2.4886 - 1.081e-7 * d, 339.3939 + 2.97661e-5 * d, 9.55475, 0.055546 - 9.499e-9 * d, 316.967 + 0.0334442282 * d],
  Uranus: d => [74.0005 + 1.3978e-5 * d, 0.7733 + 1.9e-8 * d, 96.6612 + 3.0565e-5 * d, 19.18171 - 1.55e-8 * d, 0.047318 + 7.45e-9 * d, 142.5905 + 0.011725806 * d],
  Neptune: d => [131.7806 + 3.0173e-5 * d, 1.77 - 2.55e-7 * d, 272.8461 - 6.027e-6 * d, 30.05826 + 3.313e-8 * d, 0.008606 + 2.15e-9 * d, 260.2471 + 0.005995147 * d]
};

function kepler(M, e) {
  let E = M + deg(e * sind(M) * (1 + e * cosd(M)));
  for (let i = 0; i < 8; i++) {
    const dE = (E - deg(e * sind(E)) - M) / (1 - e * cosd(E));
    E -= dE;
    if (Math.abs(dE) < 1e-6) break;
  }
  return E;
}

// Heliocentric ecliptic rectangular coordinates from orbital elements.
function helio([N, i, w, a, e, M]) {
  M = norm360(M);
  const E = kepler(M, e);
  const xv = a * (cosd(E) - e), yv = a * Math.sqrt(1 - e * e) * sind(E);
  const v = deg(Math.atan2(yv, xv)), r = Math.hypot(xv, yv);
  return [r * (cosd(N) * cosd(v + w) - sind(N) * sind(v + w) * cosd(i)),
    r * (sind(N) * cosd(v + w) + cosd(N) * sind(v + w) * cosd(i)),
    r * sind(v + w) * sind(i)];
}

function sun(d) {
  const w = 282.9404 + 4.70935e-5 * d, e = 0.016709 - 1.151e-9 * d, M = norm360(356.047 + 0.9856002585 * d);
  const E = M + deg(e * sind(M) * (1 + e * cosd(M)));
  const xv = cosd(E) - e, yv = Math.sqrt(1 - e * e) * sind(E);
  const v = deg(Math.atan2(yv, xv)), r = Math.hypot(xv, yv);
  const lon = norm360(v + w);
  return { lon, r, M, L: norm360(M + w), x: r * cosd(lon), y: r * sind(lon) };
}

function moon(d, s) {
  const N = 125.1228 - 0.0529538083 * d, i = 5.1454, w = 318.0634 + 0.1643573223 * d, e = 0.0549, M = norm360(115.3654 + 13.0649929509 * d);
  const [x, y] = helio([N, i, w, 60.2666, e, M]);
  let lon = deg(Math.atan2(y, x));
  const Ms = s.M, Lm = norm360(N + w + M), D = Lm - s.L, F = Lm - N;
  lon += -1.274 * sind(M - 2 * D) + 0.658 * sind(2 * D) - 0.186 * sind(Ms) - 0.059 * sind(2 * M - 2 * D) - 0.057 * sind(M - 2 * D + Ms)
    + 0.053 * sind(M + 2 * D) + 0.046 * sind(2 * D - Ms) + 0.041 * sind(M - Ms) - 0.035 * sind(D) - 0.031 * sind(M + Ms)
    - 0.015 * sind(2 * F - 2 * D) + 0.011 * sind(M - 4 * D);
  return { lon: norm360(lon), node: norm360(N) };
}

function pluto(d, s) {
  const S = 50.03 + 0.033459652 * d, P = 238.95 + 0.003968789 * d;
  const lon = 238.9508 + 0.00400703 * d - 19.799 * sind(P) + 19.848 * cosd(P) + 0.897 * sind(2 * P) - 4.956 * cosd(2 * P) + 0.61 * sind(3 * P) + 1.211 * cosd(3 * P)
    - 0.341 * sind(4 * P) - 0.19 * cosd(4 * P) + 0.128 * sind(5 * P) - 0.034 * cosd(5 * P) - 0.038 * sind(6 * P) + 0.031 * cosd(6 * P) + 0.02 * sind(S - P) - 0.01 * cosd(S - P);
  const lat = -3.9082 - 5.453 * sind(P) - 14.975 * cosd(P) + 3.527 * sind(2 * P) + 1.673 * cosd(2 * P) - 1.051 * sind(3 * P) + 0.328 * cosd(3 * P)
    + 0.179 * sind(4 * P) - 0.292 * cosd(4 * P) + 0.019 * sind(5 * P) + 0.1 * cosd(5 * P) - 0.031 * sind(6 * P) - 0.026 * cosd(6 * P) + 0.011 * cosd(S - P);
  const r = 40.72 + 6.68 * sind(P) + 6.9 * cosd(P) - 1.18 * sind(2 * P) - 0.03 * cosd(2 * P) + 0.15 * sind(3 * P) - 0.14 * cosd(3 * P);
  const x = r * cosd(lon) * cosd(lat), y = r * sind(lon) * cosd(lat);
  // Pluto's formula gives J2000 positions; add general precession to get the ecliptic of date.
  return norm360(deg(Math.atan2(y + s.y, x + s.x)) + 3.82394e-5 * d);
}

// Geocentric ecliptic longitudes (tropical, of date) for one instant.
function rawPositions(jd) {
  const d = dayNum(jd);
  const s = sun(d);
  const out = { Sun: s.lon };
  const m = moon(d, s);
  out.Moon = m.lon; out.Node = m.node;
  const M = { Jupiter: norm360(19.895 + 0.0830853001 * d), Saturn: norm360(316.967 + 0.0334442282 * d), Uranus: norm360(142.5905 + 0.011725806 * d) };
  for (const name of Object.keys(ELEMENTS)) {
    const [x, y] = helio(ELEMENTS[name](d));
    let lonH = deg(Math.atan2(y, x)), r = Math.hypot(x, y);
    // Perturbations from Jupiter and Saturn on each other and on Uranus.
    if (name === "Jupiter") lonH += -0.332 * sind(2 * M.Jupiter - 5 * M.Saturn - 67.6) - 0.056 * sind(2 * M.Jupiter - 2 * M.Saturn + 21) + 0.042 * sind(3 * M.Jupiter - 5 * M.Saturn + 21)
      - 0.036 * sind(M.Jupiter - 2 * M.Saturn) + 0.022 * cosd(M.Jupiter - M.Saturn) + 0.023 * sind(2 * M.Jupiter - 3 * M.Saturn + 52) - 0.016 * sind(M.Jupiter - 5 * M.Saturn - 69);
    if (name === "Saturn") lonH += 0.812 * sind(2 * M.Jupiter - 5 * M.Saturn - 67.6) - 0.229 * cosd(2 * M.Jupiter - 4 * M.Saturn - 2) + 0.119 * sind(M.Jupiter - 2 * M.Saturn - 3)
      + 0.046 * sind(2 * M.Jupiter - 6 * M.Saturn - 69) + 0.014 * sind(M.Jupiter - 3 * M.Saturn + 32);
    if (name === "Uranus") lonH += 0.04 * sind(M.Saturn - 2 * M.Uranus + 6) + 0.035 * sind(M.Saturn - 3 * M.Uranus + 33) - 0.015 * sind(M.Jupiter - M.Uranus + 20);
    const xg = r * cosd(lonH) + s.x, yg = r * sind(lonH) + s.y;
    out[name] = norm360(deg(Math.atan2(yg, xg)));
  }
  out.Pluto = pluto(d, s);
  return out;
}

// Positions plus daily speed (negative speed = retrograde).
export function positions(ms) {
  const jd = jdFromMs(ms);
  const now = rawPositions(jd), next = rawPositions(jd + 0.5), prev = rawPositions(jd - 0.5);
  const res = {};
  for (const p of PLANETS) {
    let speed = (next[p] - prev[p]);
    if (speed > 180) speed -= 360; if (speed < -180) speed += 360;
    res[p] = { lon: now[p], speed, retro: p !== "Node" && speed < 0 };
  }
  return res;
}

export const obliquity = jd => 23.4393 - 3.563e-7 * dayNum(jd);

// Ascendant and Midheaven for a moment and place (east longitude positive).
export function angles(ms, lat, lon) {
  const jd = jdFromMs(ms), T = (jd - 2451545) / 36525;
  const gmst = norm360(280.46061837 + 360.98564736629 * (jd - 2451545) + 0.000387933 * T * T);
  const ramc = norm360(gmst + lon), eps = obliquity(jd);
  const mc = norm360(deg(Math.atan2(sind(ramc), cosd(ramc) * cosd(eps))));
  let asc = norm360(deg(Math.atan2(cosd(ramc), -(sind(ramc) * cosd(eps) + Math.tan(rad(lat)) * sind(eps)))));
  return { asc, mc };
}

export function signOf(lon) {
  const l = norm360(lon), i = Math.floor(l / 30), inSign = l - i * 30;
  return { index: i, name: SIGNS[i], deg: Math.floor(inSign), min: Math.floor((inSign % 1) * 60), text: `${Math.floor(inSign)}°${String(Math.floor((inSign % 1) * 60)).padStart(2, "0")}′ ${SIGNS[i]}` };
}

// Lahiri ayanamsa (sidereal offset used in Vedic astrology).
export const lahiri = jd => 23.85306 + 0.0139689 * ((jd - 2451545) / 365.25);

/* ---------------- Time zones ---------------- */
function tzOffsetMin(ms, tz) {
  const parts = new Intl.DateTimeFormat("en-US", { timeZone: tz, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit" })
    .formatToParts(new Date(ms)).reduce((o, p) => (o[p.type] = p.value, o), {});
  const asUtc = Date.UTC(+parts.year, +parts.month - 1, +parts.day, +parts.hour % 24, +parts.minute, +parts.second);
  return Math.round((asUtc - ms) / 60000);
}
// Convert a local clock time in an IANA time zone to UTC milliseconds.
export function localToUtc(y, m, d, hh, mm, tz) {
  const guess = Date.UTC(y, m - 1, d, hh, mm);
  if (!tz) return guess;
  try {
    let off = tzOffsetMin(guess, tz);
    let utc = guess - off * 60000;
    const off2 = tzOffsetMin(utc, tz);
    if (off2 !== off) utc = guess - off2 * 60000;
    return utc;
  } catch { return guess; }
}
export function utcOffsetLabel(ms, tz) {
  try { const o = tzOffsetMin(ms, tz); const s = o >= 0 ? "+" : "-"; const a = Math.abs(o); return `UTC${s}${Math.floor(a / 60)}${a % 60 ? ":" + String(a % 60).padStart(2, "0") : ""}`; } catch { return "UTC"; }
}

/* ---------------- Searching for events ---------------- */
// Find when the Moon-Sun elongation crosses 0 (new moon) after a start time.
function elong(jd) { const p = rawPositions(jd); return norm360(p.Moon - p.Sun); }
export function nextNewMoon(jd) {
  let a = jd, ea = elong(a);
  for (let i = 0; i < 40; i++) {
    const b = a + 1, eb = elong(b);
    if (eb < ea && ea > 300) { // wrapped past 360 → 0
      let lo = a, hi = b;
      for (let k = 0; k < 30; k++) { const mid = (lo + hi) / 2; if (elong(mid) > 180) lo = mid; else hi = mid; }
      return (lo + hi) / 2;
    }
    a = b; ea = eb;
  }
  return null;
}
// When the Sun reaches a given longitude (e.g. 270 = winter solstice), searching forward.
export function sunAt(target, jdStart) {
  let a = jdStart;
  const diff = j => { let x = norm360(rawPositions(j).Sun - target); return x > 180 ? x - 360 : x; };
  for (let i = 0; i < 400; i++) {
    const b = a + 1;
    if (diff(a) < 0 && diff(b) >= 0) {
      let lo = a, hi = b;
      for (let k = 0; k < 30; k++) { const mid = (lo + hi) / 2; if (diff(mid) < 0) lo = mid; else hi = mid; }
      return (lo + hi) / 2;
    }
    a = b;
  }
  return null;
}

/* ---------------- Aspects ---------------- */
export const ASPECTS = [
  { name: "conjunction", angle: 0, orb: 8, nature: 1 },
  { name: "sextile", angle: 60, orb: 4, nature: 1 },
  { name: "square", angle: 90, orb: 6, nature: -1 },
  { name: "trine", angle: 120, orb: 6, nature: 1 },
  { name: "opposition", angle: 180, orb: 7, nature: -1 }
];
export function aspectBetween(a, b, orbScale = 1) {
  let d = Math.abs(norm360(a - b)); if (d > 180) d = 360 - d;
  for (const asp of ASPECTS) if (Math.abs(d - asp.angle) <= asp.orb * orbScale) return { ...asp, exact: Math.abs(d - asp.angle) };
  return null;
}

/* ---------------- Full chart ---------------- */
// birth: {y,m,d, time:"HH:MM"|null, place:{lat,lon,tz,name}|null}
export function birthChart(birth) {
  const tz = birth.place?.tz || null;
  const timeKnown = !!birth.time;
  const [hh, mm] = timeKnown ? birth.time.split(":").map(Number) : [12, 0];
  const ms = localToUtc(birth.y, birth.m, birth.d, hh, mm, tz);
  const pos = positions(ms);
  const chart = { ms, timeKnown, hasPlace: !!birth.place, pos, tz };
  if (timeKnown && birth.place) {
    const a = angles(ms, birth.place.lat, birth.place.lon);
    chart.asc = a.asc; chart.mc = a.mc;
  }
  // Without a birth time the Moon may change sign during the day.
  if (!timeKnown) {
    const start = positions(localToUtc(birth.y, birth.m, birth.d, 0, 0, tz)).Moon.lon;
    const end = positions(localToUtc(birth.y, birth.m, birth.d, 23, 59, tz)).Moon.lon;
    chart.moonRange = [signOf(start).name, signOf(end).name];
  }
  // Whole Sign houses: the rising sign is house 1. Without a time, the Sun sign is used (solar houses).
  const firstSign = chart.asc != null ? Math.floor(chart.asc / 30) : Math.floor(pos.Sun.lon / 30);
  chart.houseOf = lon => ((Math.floor(norm360(lon) / 30) - firstSign + 12) % 12) + 1;
  chart.firstSign = firstSign;
  chart.houseSystem = chart.asc != null ? "whole" : "solar";
  return chart;
}

/* ---------------- Vedic (sidereal) ---------------- */
export const RASHI = ["Mesha", "Vrishabha", "Mithuna", "Karka", "Simha", "Kanya", "Tula", "Vrishchika", "Dhanu", "Makara", "Kumbha", "Meena"];
export const NAKSHATRAS = ["Ashwini", "Bharani", "Krittika", "Rohini", "Mrigashira", "Ardra", "Punarvasu", "Pushya", "Ashlesha", "Magha", "Purva Phalguni", "Uttara Phalguni",
  "Hasta", "Chitra", "Swati", "Vishakha", "Anuradha", "Jyeshtha", "Mula", "Purva Ashadha", "Uttara Ashadha", "Shravana", "Dhanishta", "Shatabhisha", "Purva Bhadrapada", "Uttara Bhadrapada", "Revati"];
export const NAK_LORD = ["Ketu", "Venus", "Sun", "Moon", "Mars", "Rahu", "Jupiter", "Saturn", "Mercury"];
export function sidereal(lon, jd) { return norm360(lon - lahiri(jd)); }
export function nakshatraOf(sidLon) {
  const span = 360 / 27, i = Math.floor(sidLon / span);
  return { index: i, name: NAKSHATRAS[i], pada: Math.floor((sidLon - i * span) / (span / 4)) + 1, lord: NAK_LORD[i % 9] };
}
export function vedicChart(chart) {
  const jd = jdFromMs(chart.ms);
  const sid = {};
  for (const p of PLANETS) sid[p] = sidereal(chart.pos[p].lon, jd);
  sid.Ketu = norm360(sid.Node + 180);
  const moonSid = sid.Moon;
  return {
    ayanamsa: lahiri(jd), sid,
    lagna: chart.asc != null ? sidereal(chart.asc, jd) : null,
    rashi: Math.floor(moonSid / 30), sunRashi: Math.floor(sid.Sun / 30),
    nakshatra: nakshatraOf(moonSid)
  };
}
