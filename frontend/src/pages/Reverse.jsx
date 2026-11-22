import { useEffect, useMemo, useState } from "react";
import api from "../api.js";
import SignPlayer from "../components/SignPlayer.jsx";
import { textToSigns } from "../utils/landmarks.js";
import { listenBangla } from "../utils/speech.js";

export default function Reverse() {
  const [signs, setSigns] = useState([]);
  const [samples, setSamples] = useState([]);
  const [input, setInput] = useState("");
  const [tokens, setTokens] = useState([]);
  const [poses, setPoses] = useState([]);
  const [runId, setRunId] = useState(0);
  const [listening, setListening] = useState(false);

  useEffect(() => {
    Promise.all([api.get("/signs"), api.get("/samples")]).then(([a, b]) => {
      setSigns(a.data);
      setSamples(b.data);
    });
  }, []);

  // protyek sign-er sample gulor gorh = representative pose
  const repr = useMemo(() => {
    const acc = {};
    for (const s of samples) {
      if (!acc[s.sign]) acc[s.sign] = { sum: new Array(63).fill(0), n: 0 };
      s.landmarks.forEach((v, i) => (acc[s.sign].sum[i] += v));
      acc[s.sign].n += 1;
    }
    const out = {};
    for (const id in acc) out[id] = acc[id].sum.map((v) => v / acc[id].n);
    return out;
  }, [samples]);

  const translate = () => {
    const t = textToSigns(input, signs);
    setTokens(t);
    setPoses(
      t
        .filter((x) => x.sign)
        .map((x) => ({ label: x.sign.bangla, vec: repr[x.sign._id] || null }))
    );
    setRunId((r) => r + 1);
  };

  return (
    <div className="page">
      <div className="grid">
        <div className="card">
          <h2>লেখা / কথা → সাইন</h2>
          <textarea
            className="sentence"
            rows={4}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="বাংলায় লিখুন, যেমন: আমি অসুস্থ"
          />
          <div className="btns">
            <button onClick={() => listenBangla(setInput, setListening)}>
              {listening ? "🎙️ শুনছি..." : "🎤 কথা বলুন"}
            </button>
            <button onClick={translate}>Translate</button>
            <button
              onClick={() => {
                setInput("");
                setTokens([]);
                setPoses([]);
              }}
            >
              Clear
            </button>
          </div>

          <h3>Sign sequence</h3>
          <div className="chips">
            {tokens.length === 0 && <span className="muted">এখনো কিছু নেই</span>}
            {tokens.map((t, i) => (
              <span key={i} className={t.sign ? "chip" : "chip chip-missing"}>
                {t.text}
              </span>
            ))}
          </div>
          <p className="muted small">
            ধূসর chip মানে ওই অক্ষর/শব্দের জন্য database-এ sign নেই (যেমন কার-চিহ্ন)।
          </p>
        </div>

        <div className="card">
          <h2>Sign Animation</h2>
          <SignPlayer poses={poses} runId={runId} />
          <button onClick={() => setRunId((r) => r + 1)} disabled={!poses.length}>
            ▶ আবার চালান
          </button>
        </div>
      </div>
    </div>
  );
}