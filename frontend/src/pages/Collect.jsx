import { useEffect, useRef, useState } from "react";
import api from "../api.js";
import CameraView from "../components/CameraView.jsx";
import { normalize } from "../utils/landmarks.js";

const TARGET = 40; // ek recording-e koyta sample

export default function Collect() {
  const [signs, setSigns] = useState([]);
  const [stats, setStats] = useState({});
  const [selected, setSelected] = useState("");
  const [recording, setRecording] = useState(false);
  const [count, setCount] = useState(0);
  const [msg, setMsg] = useState("");
  const [form, setForm] = useState({ bangla: "", english: "", type: "word" });

  const buffer = useRef([]);
  const recRef = useRef(false);
  const lastTs = useRef(0);

  const load = async () => {
    const [a, b] = await Promise.all([api.get("/signs"), api.get("/samples/stats")]);
    setSigns(a.data);
    setStats(b.data);
    if (!selected && a.data.length) setSelected(a.data[0]._id);
  };

  useEffect(() => {
    load().catch(() => setMsg("Backend-er sathe connect hocche na"));
  }, []);

  const finish = async () => {
    recRef.current = false;
    setRecording(false);
    const samples = buffer.current;
    buffer.current = [];
    try {
      const { data } = await api.post("/samples/batch", { sign: selected, samples });
      setMsg(`✅ ${data.inserted}টি sample save হয়েছে`);
      load();
    } catch (e) {
      setMsg("❌ Save hoy ni: " + (e.response?.data?.message || e.message));
    }
  };

  const handleResult = (lm) => {
    if (!recRef.current || !lm) return;
    const now = Date.now();
    if (now - lastTs.current < 100) return; // 100ms por por 1ta sample
    lastTs.current = now;
    buffer.current.push(normalize(lm).map((v) => +v.toFixed(4)));
    setCount(buffer.current.length);
    if (buffer.current.length >= TARGET) finish();
  };

  const startRecording = () => {
    if (!selected) return;
    setMsg("৩ সেকেন্ডের মধ্যে sign-এর ভঙ্গি করুন...");
    setCount(0);
    setTimeout(() => {
      buffer.current = [];
      recRef.current = true;
      setRecording(true);
      setMsg("রেকর্ড হচ্ছে — হাত একটু একটু নাড়ান/ঘোরান");
    }, 3000);
  };

  const deleteSamples = async () => {
    if (!selected || !confirm("এই sign-এর সব sample মুছবেন?")) return;
    await api.delete(`/samples/sign/${selected}`);
    load();
  };

  const addSign = async (e) => {
    e.preventDefault();
    try {
      await api.post("/signs", form);
      setForm({ bangla: "", english: "", type: "word" });
      load();
    } catch (err) {
      setMsg("❌ " + (err.response?.data?.message || err.message));
    }
  };

  return (
    <div className="page">
      <div className="grid">
        <div className="card">
          <h2>Sign রেকর্ড করুন</h2>
          <CameraView onResult={handleResult} />
        </div>

        <div className="card">
          <h2>ডেটা সংগ্রহ</h2>
          <label>Sign বাছাই করুন</label>
          <select value={selected} onChange={(e) => setSelected(e.target.value)}>
            {signs.map((s) => (
              <option key={s._id} value={s._id}>
                {s.bangla} ({s.type}) — {stats[s._id] || 0} sample
              </option>
            ))}
          </select>

          <div className="btns">
            <button disabled={recording} onClick={startRecording}>
              ⏺ {TARGET}টি sample রেকর্ড
            </button>
            <button onClick={deleteSamples}>🗑 এই sign-এর sample মুছুন</button>
          </div>
          {recording && (
            <div className="bar">
              <div style={{ width: `${(count / TARGET) * 100}%` }} />
            </div>
          )}
          {msg && <p className="muted">{msg}</p>}
          <p className="muted small">
            টিপস: প্রতিটি sign কমপক্ষে ২–৩ বার রেকর্ড করুন (একটু দূরে/কাছে, একটু কোণ বদলে)।
            হাত পুরো camera frame-এ রাখুন।
          </p>

          <h3>নতুন sign যোগ করুন</h3>
          <form onSubmit={addSign} className="form">
            <input
              placeholder="বাংলা (যেমন: বাংলাদেশ)"
              value={form.bangla}
              onChange={(e) => setForm({ ...form, bangla: e.target.value })}
              required
            />
            <input
              placeholder="English meaning"
              value={form.english}
              onChange={(e) => setForm({ ...form, english: e.target.value })}
            />
            <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
              <option value="alphabet">alphabet</option>
              <option value="word">word</option>
              <option value="phrase">phrase</option>
            </select>
            <button type="submit">যোগ করুন</button>
          </form>
        </div>
      </div>
    </div>
  );
}