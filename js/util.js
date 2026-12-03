// Shared helpers used by every module.

export const MASTER = new Set([11, 22, 33]);

export function digitSum(n) {
  return String(Math.abs(n)).split("").reduce((a, d) => a + Number(d), 0);
}

// Reduce to a single digit, optionally keeping master numbers 11, 22, 33.
export function reduce(n, keepMaster = true) {
  n = Math.abs(n);
  while (n > 9 && !(keepMaster && MASTER.has(n))) n = digitSum(n);
  return n;
}

export const norm360 = x => ((x % 360) + 360) % 360;
export const rad = d => d * Math.PI / 180;
export const deg = r => r * 180 / Math.PI;
export const sind = d => Math.sin(rad(d));
export const cosd = d => Math.cos(rad(d));

// Escape text before putting it in HTML.
export function esc(s) {
  return String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
}

// Stable string hash (cyrb53) used to seed card draws.
export function hash(str) {
  let h1 = 0xdeadbeef, h2 = 0x41c6ce57;
  for (let i = 0; i < str.length; i++) {
    const ch = str.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return 4294967296 * (2097151 & h2) + (h1 >>> 0);
}

// Seeded random generator (mulberry32): same seed, same sequence.
export function rng(seed) {
  let a = typeof seed === "number" ? seed >>> 0 : hash(String(seed)) >>> 0;
  return () => {
    a |= 0; a = a + 0x6D2B79F5 | 0;
    let t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}

export const pad = n => String(n).padStart(2, "0");
export const isoDate = d => `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`;
export const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

export function fmtDate(iso) {
  const [y, m, d] = iso.split("-").map(Number);
  return `${d} ${MONTHS[m - 1].slice(0, 3)} ${y}`;
}

// Today's date in the visitor's own time zone, as {y, m, d}.
export function today() {
  const n = new Date();
  return { y: n.getFullYear(), m: n.getMonth() + 1, d: n.getDate() };
}

// Add days to a {y,m,d} date.
export function addDays({ y, m, d }, n) {
  const t = new Date(Date.UTC(y, m - 1, d + n));
  return { y: t.getUTCFullYear(), m: t.getUTCMonth() + 1, d: t.getUTCDate() };
}

export const ymdIso = ({ y, m, d }) => `${y}-${pad(m)}-${pad(d)}`;
