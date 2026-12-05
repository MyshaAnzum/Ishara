import { flipX } from "./landmarks.js";

// ---- tunable constants ----
export const PASS_SCORE = 70; // backend/routes/progress.js-er PASS_SCORE-er sathe same rakho
export const HOLD_FRAMES = 15; // eto frame PASS_SCORE-er upore thakle "pass" (~0.5 sec)
const SCORE_FULL = 0.25; // nearest-sample distance eta ba kom hole 100
const SCORE_ZERO = 1.2; // eta ba beshi hole 0
const NEAR = 3; // nearest koyta sample-er gorh dhorbe
const DEV_LIMIT = 0.15; // finger-er gorh deviation eta boro hole hint dibe
const EXT_DIFF = 0.1; // finger extension-er parthokko eta boro hole "bhanj/shoja" hint

const FINGERS = [
  { name: "বুড়ো আঙুল", base: 2, tip: 4, ids: [1, 2, 3, 4] },
  { name: "তর্জনী", base: 5, tip: 8, ids: [5, 6, 7, 8] },
  { name: "মধ্যমা", base: 9, tip: 12, ids: [9, 10, 11, 12] },
  { name: "অনামিকা", base: 13, tip: 16, ids: [13, 14, 15, 16] },
  { name: "কনিষ্ঠা", base: 17, tip: 20, ids: [17, 18, 19, 20] },
];

const pt = (v, i) => [v[i * 3], v[i * 3 + 1], v[i * 3 + 2]];
const d3 = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const clamp = (x, lo, hi) => Math.max(lo, Math.min(hi, x));

function dist(a, b) {
  let s = 0;
  for (let i = 0; i < a.length; i++) {
    const d = a[i] - b[i];
    s += d * d;
  }
  return Math.sqrt(s);
}

// user vec ar reference vec (dutoi normalized 63-number) tulona kore finger-wise hint
function makeHints(user, ref) {
  const rows = FINGERS.map((f) => {
    const dev = f.ids.reduce((s, i) => s + d3(pt(user, i), pt(ref, i)), 0) / f.ids.length;
    const extUser = d3(pt(user, f.tip), pt(user, f.base));
    const extRef = d3(pt(ref, f.tip), pt(ref, f.base));
    return { f, dev, diff: extUser - extRef };
  })
    .filter((r) => r.dev > DEV_LIMIT)
    .sort((a, b) => b.dev - a.dev)
    .slice(0, 3);

  return rows.map(({ f, diff }) => {
    if (diff > EXT_DIFF) return ${f.name} একটু ভাঁজ করুন;
    if (diff < -EXT_DIFF) return ${f.name} আরও সোজা করুন;
    return ${f.name}-এর দিক/অবস্থান ঠিক করুন;
  });
}

// vec: normalize(landmarks) (63 number), targets: oi sign-er sample landmark gulo ([[63], ...])
// return { score 0-100, distance, hints[] } ba null (sample na thakle)
export function scoreSign(vec, targets) {
  if (!targets.length) return null;
  const flipped = flipX(vec); // bam/dan hat dutoi cholbe

  const rows = targets.map((t) => {
    const d1 = dist(vec, t);
    const d2 = dist(flipped, t);
    return d1 <= d2 ? { d: d1, user: vec, ref: t } : { d: d2, user: flipped, ref: t };
  });
  rows.sort((a, b) => a.d - b.d);

  const top = rows.slice(0, Math.min(NEAR, rows.length));
  const d = top.reduce((s, r) => s + r.d, 0) / top.length;
  const score = Math.round(100 * clamp((SCORE_ZERO - d) / (SCORE_ZERO - SCORE_FULL), 0, 1));

  let hints = [];
  if (score < 90) {
    hints = makeHints(rows[0].user, rows[0].ref);
    if (hints.length === 0 && score < PASS_SCORE) {
      hints = ["পুরো হাত ফ্রেমে রাখুন এবং হাতের কোণ/দূরত্ব ঠিক করুন"];
    }
  }
  return { score, distance: d, hints };
}