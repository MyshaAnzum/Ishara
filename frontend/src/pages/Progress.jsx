import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api.js";
import LineChart from "../components/LineChart.jsx";

const fmt = (d) =>
  new Date(d).toLocaleString("bn-BD", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });

export default function Progress() {
  const [data, setData] = useState(null);
  const [signs, setSigns] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([api.get("/progress/me"), api.get("/signs")])
      .then(([a, b]) => {
        setData(a.data);
        setSigns(b.data);
      })
      .catch(() => setError("Backend-er sathe connect hocche na. Backend chalu ache to?"));
  }, []);

  const signMap = useMemo(() => Object.fromEntries(signs.map((s) => [s._id, s])), [signs]);

  if (error) return <div className="page"><p className="warn">{error}</p></div>;
  if (!data) return <div className="page"><p className="muted">লোড হচ্ছে...</p></div>;

  const { summary, perSign, daily, recent } = data;
  const learned = perSign.filter((p) => p.status === "learned");
  const weak = perSign
    .filter((p) => p.status === "weak")
    .sort((a, b) => a.recentAvg - b.recentAvg);

  const chip = (p, cls) => {
    const s = signMap[p.sign];
    if (!s) return null;
    return (
      <Link key={p.sign} to={`/practice?sign=${p.sign}`} className={`chip ${cls}`}>
        {s.bangla} · {p.recentAvg}
      </Link>
    );
  };

  return (
    <div className="page">
      <div className="stat-grid">
        <div className="stat"><b>{summary.totalAttempts}</b><span>মোট অনুশীলন</span></div>
        <div className="stat"><b>{summary.avgScore}</b><span>গড় স্কোর</span></div>
        <div className="stat"><b>{summary.learned}</b><span>শেখা sign</span></div>
        <div className="stat"><b>{summary.weak}</b><span>দুর্বল sign</span></div>
      </div>

      <div className="grid">
        <div className="card">
          <h2>Accuracy graph (শেষ ১৪ দিন, দৈনিক গড়)</h2>
          <LineChart data={daily.map((d) => ({ label: d.date.slice(5), value: d.avg }))} />
        </div>

        <div className="card">
          <h2>শেখা sign</h2>
          <div className="chips">
            {learned.length === 0 && <span className="muted">এখনো কোনো sign শেখা হয়নি (২ বার পাস করলে শেখা ধরা হয়)</span>}
            {learned.map((p) => chip(p, "chip-ok"))}
          </div>

          <h2 style={{ marginTop: 20 }}>দুর্বল sign</h2>
          <div className="chips">
            {weak.length === 0 && <span className="muted">কোনো দুর্বল sign নেই 🎉</span>}
            {weak.map((p) => chip(p, "chip-weak"))}
          </div>
          <p className="muted small">chip-এ ক্লিক করলে ওই sign অনুশীলনে যাবে। সংখ্যা = শেষ ৫ বারের গড়।</p>
        </div>
      </div>

      <div className="card" style={{ marginTop: 20 }}>
        <h2>Quiz ও অনুশীলনের ইতিহাস</h2>
        {recent.length === 0 ? (
          <p className="muted">এখনো কিছু নেই। <Link to="/practice">অনুশীলন শুরু করুন →</Link></p>
        ) : (
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr><th>সময়</th><th>Sign</th><th>ধরন</th><th>স্কোর</th><th>ফলাফল</th></tr>
              </thead>
              <tbody>
                {recent.map((r) => (
                  <tr key={r._id}>
                    <td>{fmt(r.createdAt)}</td>
                    <td>{r.sign ? r.sign.bangla : "(মুছে গেছে)"}</td>
                    <td>{r.mode === "quiz" ? "কুইজ" : "অনুশীলন"}</td>
                    <td>{r.score}</td>
                    <td>{r.passed ? "✅" : "❌"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}