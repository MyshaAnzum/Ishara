import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api.js";
import SignPlayer from "../components/SignPlayer.jsx";
import { buildRepresentatives } from "../utils/repr.js";
import { speakBangla } from "../utils/speech.js";

const CATS = [
  { key: "hospital", label: "🏥 হাসপাতাল" },
  { key: "police", label: "👮 পুলিশ" },
  { key: "market", label: "🛒 বাজার" },
];

export default function Emergency() {
  const [signs, setSigns] = useState([]);
  const [samples, setSamples] = useState([]);
  const [cat, setCat] = useState("hospital");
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
  }, []);

  const repr = useMemo(() => buildRepresentatives(samples), [samples]);
  const list = useMemo(
    () => signs.filter((s) => (s.emergency || []).includes(cat)),
    [signs, cat]
  );
  const selected = list.find((s) => s._id === selectedId) || null;
  const poses = useMemo(
    () => (selected ? [{ label: selected.bangla, vec: repr[selected._id] || null }] : []),
    [selected, repr]
  );

  const pick = (s) => {
    setSelectedId(s._id);
    setRunId((r) => r + 1);
    speakBangla(s.bangla);
  };

  return (
    <div className="page">
      {error && <p className="warn">{error}</p>}
      <div className="tabs">
        {CATS.map((c) => (
          <button
            key={c.key}
            className={c.key === cat ? "tab active" : "tab"}
            onClick={() => {
              setCat(c.key);
              setSelectedId(null);
            }}
          >
            {c.label}
          </button>
        ))}
      </div>

      <div className="grid">
        <div className="card">
          <h2>জরুরি বাক্য</h2>
          {list.length === 0 && !error && (
            <p className="warn">
              কোনো বাক্য নেই। Backend-এ একবার <code>npm run seed:emergency</code> চালান।
            </p>
          )}
          {list.map((s) => (
            <button
              key={s._id}
              className={"phrase" + (s._id === selectedId ? " selected" : "")}
              onClick={() => pick(s)}
            >
              <span className="phrase-bn">{s.bangla}</span>
              <span className="muted">{s.english}</span>
            </button>
          ))}
        </div>

        <div className="card">
          <h2>Sign Animation</h2>
          {selected ? (
            <>
              <SignPlayer poses={poses} runId={runId} />
              <div className="btns">
                <button onClick={() => setRunId((r) => r + 1)}>▶ আবার চালান</button>
                <button onClick={() => speakBangla(selected.bangla)}>🔊 শুনুন</button>
                <Link className="btn-link" to={`/practice?sign=${selected._id}`}>🎯 অনুশীলন</Link>
              </div>
            </>
          ) : (
            <p className="muted">একটি বাক্য চাপুন — sign দেখা যাবে এবং বাংলায় পড়েও শোনাবে।</p>
          )}
        </div>
      </div>
    </div>
  );
}