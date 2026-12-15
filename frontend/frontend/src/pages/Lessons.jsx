import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api.js";
import SignPlayer from "../components/SignPlayer.jsx";
import { buildRepresentatives } from "../utils/repr.js";

const LEVELS = [
  { key: "beginner", type: "alphabet", label: "বিগিনার", desc: "বর্ণমালা" },
  { key: "intermediate", type: "word", label: "ইন্টারমিডিয়েট", desc: "শব্দ" },
  { key: "advanced", type: "phrase", label: "অ্যাডভান্সড", desc: "বাক্য" },
];

export default function Lessons() {
  const [signs, setSigns] = useState([]);
  const [samples, setSamples] = useState([]);
  const [progress, setProgress] = useState({});
  const [levelKey, setLevelKey] = useState("beginner");
  const [selectedId, setSelectedId] = useState(null);
  const [runId, setRunId] = useState(0);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([api.get("/signs"), api.get("/samples")])
      .then(([a, b]) => {
        setSigns(a.data);
        setSamples(b.data);
      })
      .catch(() => setError("Backend-er sathe connect hocche na. Backend chalu ache to?"));
    // progress na pele-o lesson dekhano jabe
    api
      .get("/progress/me")
      .then(({ data }) => setProgress(Object.fromEntries(data.perSign.map((p) => [p.sign, p]))))
      .catch(() => {});
  }, []);

  const repr = useMemo(() => buildRepresentatives(samples), [samples]);
  const level = LEVELS.find((l) => l.key === levelKey);
  const levelSigns = useMemo(() => signs.filter((s) => s.type === level.type), [signs, level]);
  const idx = levelSigns.findIndex((s) => s._id === selectedId);
  const selected = idx >= 0 ? levelSigns[idx] : null;

  const poses = useMemo(
    () => (selected ? [{ label: selected.bangla, vec: repr[selected._id] || null }] : []),
    [selected, repr]
  );

  const learnedCount = levelSigns.filter((s) => progress[s._id]?.status === "learned").length;
  const pct = levelSigns.length ? Math.round((learnedCount / levelSigns.length) * 100) : 0;

  const tileClass = (s) => {
    const st = progress[s._id]?.status;
    if (st === "learned") return "tile learned";
    if (st === "weak") return "tile weak";
    if (!repr[s._id]) return "tile nodata";
    return "tile";
  };

  const go = (i) => {
    const s = levelSigns[i];
    if (s) {
      setSelectedId(s._id);
      setRunId((r) => r + 1);
    }
  };

  return (
    <div className="page">
      {error && <p className="warn">{error}</p>}

      <div className="tabs">
        {LEVELS.map((l) => (
          <button
            key={l.key}
            className={l.key === levelKey ? "tab active" : "tab"}
            onClick={() => {
              setLevelKey(l.key);
              setSelectedId(null);
            }}
          >
            {l.label} · {l.desc}
          </button>
        ))}
      </div>

      <div className="grid">
        <div className="card">
          <h2>
            {level.label} ({level.desc})
          </h2>
          <div className="muted small">
            শেখা হয়েছে {learnedCount}/{levelSigns.length}
          </div>
          <div className="bar">
            <div style={{ width: `${pct}%` }} />
          </div>

          <div className="tile-grid">
            {levelSigns.map((s) => (
              <button
                key={s._id}
                className={tileClass(s) + (s._id === selectedId ? " selected" : "")}
                onClick={() => {
                  setSelectedId(s._id);
                  setRunId((r) => r + 1);
                }}
                title={s.english}
              >
                {s.bangla}
              </button>
            ))}
          </div>
          {levelSigns.length === 0 && !error && <p className="muted">এই লেভেলে কোনো sign নেই</p>}
          <p className="muted small">
            সবুজ = শেখা · হলুদ = দুর্বল · ধূসর = demo sample নেই
          </p>
        </div>

        <div className="card">
          <h2>Sign Demonstration</h2>
          {selected ? (
            <>
              <div className="muted">{selected.english}</div>
              <SignPlayer poses={poses} runId={runId} />
              <div className="btns">
                <button disabled={idx <= 0} onClick={() => go(idx - 1)}>
                  ← আগের
                </button>
                <button onClick={() => setRunId((r) => r + 1)}>▶ আবার চালান</button>
                <button disabled={idx >= levelSigns.length - 1} onClick={() => go(idx + 1)}>
                  পরের →
                </button>
              </div>
              <Link className="btn-link" to={`/practice?sign=${selected._id}`}>
                🎯 এই sign অনুশীলন করুন
              </Link>
            </>
          ) : (
            <p className="muted">বাঁ দিক থেকে একটি sign বেছে নিন।</p>
          )}
        </div>
      </div>
    </div>
  );
}