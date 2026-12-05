export function buildRepresentatives(samples) {
  const acc = {};
  for (const s of samples) {
    if (!acc[s.sign]) acc[s.sign] = { sum: new Array(63).fill(0), n: 0 };
    s.landmarks.forEach((v, i) => (acc[s.sign].sum[i] += v));
    acc[s.sign].n += 1;
  }
  const out = {};
  for (const id in acc) out[id] = acc[id].sum.map((v) => v / acc[id].n);
  return out;
}

export function averagePose(vectors) {
  if (!vectors.length) return null;
  const sum = new Array(63).fill(0);
  for (const v of vectors) v.forEach((x, i) => (sum[i] += x));
  return sum.map((x) => x / vectors.length);
}