// ---- tunable constants ----
export const K = 5; // k-NN: koyta nearest sample dekhbe
export const DIST_LIMIT = 1.5; // nearest distance eta boro hole confidence 0
export const MIN_CONFIDENCE = 0.55; // er niche hole "unknown"
export const HOLD_FRAMES = 20; // ek sign eto frame dhore rakhle stable (~0.7 sec)

export const HAND_CONNECTIONS = [
  [0, 1], [1, 2], [2, 3], [3, 4],
  [0, 5], [5, 6], [6, 7], [7, 8],
  [5, 9], [9, 10], [10, 11], [11, 12],
  [9, 13], [13, 14], [14, 15], [15, 16],
  [13, 17], [17, 18], [18, 19], [19, 20],
  [0, 17],
];

// 21 landmark -> 63 number. wrist origin, hand size diye scale (position/size independent)
export function normalize(landmarks) {
  const w = landmarks[0];
  const pts = landmarks.map((p) => [p.x - w.x, p.y - w.y, p.z - w.z]);
  let max = 0;
  for (const p of pts) {
    const d = Math.hypot(p[0], p[1], p[2]);
    if (d > max) max = d;
  }
  if (max === 0) max = 1;
  return pts.flat().map((v) => v / max);
}

// bam/dan hat-er jonno x ulte dei
export function flipX(vec) {
  return vec.map((v, i) => (i % 3 === 0 ? -v : v));
}

function dist(a, b) {
  let s = 0;
  for (let i = 0; i < a.length; i++) {
    const d = a[i] - b[i];
    s += d * d;
  }
  return Math.sqrt(s);
}

// samples: [{ sign: "id", landmarks: [63 numbers] }]
export function classify(vec, samples) {
  if (!samples.length) return null;
  const flipped = flipX(vec);
  const ds = samples.map((s) => ({
    sign: s.sign,
    d: Math.min(dist(vec, s.landmarks), dist(flipped, s.landmarks)),
  }));
  ds.sort((a, b) => a.d - b.d);
  const top = ds.slice(0, K);

  const votes = {};
  let total = 0;
  for (const t of top) {
    const w = 1 / (t.d + 0.05);
    votes[t.sign] = (votes[t.sign] || 0) + w;
    total += w;
  }
  let best = null;
  for (const id in votes) if (best === null || votes[id] > votes[best]) best = id;

  const share = votes[best] / total;
  const closeness = Math.max(0, 1 - top[0].d / DIST_LIMIT);
  return { sign: best, confidence: share * closeness, distance: top[0].d };
}

// camera-r raw landmark (0..1) canvas-e aanka
export function drawRawHand(ctx, landmarks, w, h) {
  ctx.clearRect(0, 0, w, h);
  if (!landmarks) return;
  ctx.lineWidth = 3;
  ctx.strokeStyle = "#22c55e";
  for (const [a, b] of HAND_CONNECTIONS) {
    ctx.beginPath();
    ctx.moveTo(landmarks[a].x * w, landmarks[a].y * h);
    ctx.lineTo(landmarks[b].x * w, landmarks[b].y * h);
    ctx.stroke();
  }
  ctx.fillStyle = "#ef4444";
  for (const p of landmarks) {
    ctx.beginPath();
    ctx.arc(p.x * w, p.y * h, 4, 0, Math.PI * 2);
    ctx.fill();
  }
}

// normalized 63-number vector canvas-e aanka (mirror kore, jate camera-r moto lage)
export function drawNormalizedHand(ctx, vec, w, h) {
  ctx.clearRect(0, 0, w, h);
  if (!vec) return;
  const s = Math.min(w, h) * 0.38;
  const cx = w / 2;
  const cy = h * 0.58;
  const pt = (i) => [cx - vec[i * 3] * s, cy + vec[i * 3 + 1] * s];

  ctx.lineWidth = 6;
  ctx.lineCap = "round";
  ctx.strokeStyle = "#2563eb";
  for (const [a, b] of HAND_CONNECTIONS) {
    const [x1, y1] = pt(a);
    const [x2, y2] = pt(b);
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  }
  ctx.fillStyle = "#f97316";
  for (let i = 0; i < 21; i++) {
    const [x, y] = pt(i);
    ctx.beginPath();
    ctx.arc(x, y, 7, 0, Math.PI * 2);
    ctx.fill();
  }
}

// Bangla text -> sign list (longest match: phrase > word > letter)
export function textToSigns(text, signs) {
  const sorted = [...signs].sort((a, b) => b.bangla.length - a.bangla.length);
  const out = [];
  let i = 0;
  while (i < text.length) {
    const ch = text[i];
    if (/\s/.test(ch)) {
      i++;
      continue;
    }
    const hit = sorted.find((s) => text.startsWith(s.bangla, i));
    if (hit) {
      out.push({ sign: hit, text: hit.bangla });
      i += hit.bangla.length;
    } else {
      out.push({ sign: null, text: ch });
      i++;
    }
  }
  return out;
}