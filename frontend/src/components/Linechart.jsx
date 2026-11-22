export default function LineChart({ data, height = 220 }) {
  if (!data.length) return <p className="muted">এখনো কোনো ডেটা নেই। অনুশীলন শুরু করুন।</p>;

  const W = 600;
  const H = height;
  const P = { l: 34, r: 14, t: 14, b: 30 };
  const iw = W - P.l - P.r;
  const ih = H - P.t - P.b;
  const x = (i) => P.l + (data.length === 1 ? iw / 2 : (i / (data.length - 1)) * iw);
  const y = (v) => P.t + ih - (clamp(v) / 100) * ih;
  const step = Math.ceil(data.length / 7);

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="chart" role="img" aria-label="Accuracy graph">
      {[0, 25, 50, 75, 100].map((g) => (
        <g key={g}>
          <line x1={P.l} x2={W - P.r} y1={y(g)} y2={y(g)} stroke="#e2e8f0" />
          <text x={P.l - 6} y={y(g) + 4} textAnchor="end" fontSize="11" fill="#64748b">
            {g}
          </text>
        </g>
      ))}
      <polyline
        points={data.map((d, i) => `${x(i)},${y(d.value)}`).join(" ")}
        fill="none"
        stroke="#2563eb"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      {data.map((d, i) => (
        <g key={i}>
          <circle cx={x(i)} cy={y(d.value)} r="4.5" fill="#2563eb" />
          <text x={x(i)} y={y(d.value) - 9} textAnchor="middle" fontSize="11" fill="#1e3a8a">
            {Math.round(d.value)}
          </text>
          {i % step === 0 && (
            <text x={x(i)} y={H - 8} textAnchor="middle" fontSize="11" fill="#64748b">
              {d.label}
            </text>
          )}
        </g>
      ))}
    </svg>
  );
}

function clamp(v) {
  return Math.max(0, Math.min(100, v));
}