import { useEffect, useMemo, useRef, useState } from "react";
import api from "../api.js";
import CameraView from "../components/CameraView.jsx";
import SignPlayer from "../components/SignPlayer.jsx";
import { normalize } from "../utils/landmarks.js";
import { averagePose } from "../utils/repr.js";

const TARGET = 40; // ek recording-e koyta sample

export default function Contribute() {
  const [signs, setSigns] = useState([]);
  const [selected, setSelected] = useState("");
  const [signer, setSigner] = useState("");
  const [consent, setConsent] = useState(false);
  const [recording, setRecording] = useState(false);
  const [count, setCount] = useState(0);
  const [recorded, setRecorded] = useState([]);
  const [msg, setMsg] = useState("");
  const [runId, setRunId] = useState(0);

  const buffer = useRef([]);
  const recRef = useRef(false);
  const lastTs = useRef(0);
  const timer = useRef(0);

  useEffect(() => {
    api
      .get("/signs")
      .then(({ data }) => {
        setSigns(data);
        if (data.length) setSelected(data[0]._id);
      })
      .catch(() => setMsg("Backend-er sathe connect hocche na"));
    return () => clearTimeout(timer.current);
  }, []);

  const sign = signs.find((s) => s._id === selected);
  const pose = useMemo(() => averagePose(recorded), [recorded]);
  const poses = useMemo(
    () => (pose && sign ? [{ label: sign.bangla, vec: pose }] : []),
    [pose, sign]
  );

  const finish = () => {
    recRef.current = false;
    setRecording(false);
    setRecorded(buffer.current);
    buffer.current = [];
    setRunId((r) => r + 1);
    setMsg("রেকর্ড শেষ। নিচের animation ঠিক মনে হলে জমা দিন, নইলে আবার রেকর্ড করুন।");
  };

  const handleResult = (lm) => {
    if (!recRef.current || !lm) return;
    const now = Date.now();
    if (now - lastTs.current < 100) return;
    lastTs.current = now;
    buffer.current.push(normalize(lm).map((v) => +v.toFixed(4)));
    setCount(buffer.current.length);
    if (buffer.current.length >= TARGET) finish();
  };

  const start = () => {
    if (!selected) return;
    setRecorded([]);
    setCount(0);
    setMsg("৩ সেকেন্ডের মধ্যে sign-এর ভঙ্গি করুন...");
    timer.current = setTimeout(() => {
      buffer.current = [];
      recRef.current = true;
      setRecording(true);
      setMsg("রেকর্ড হচ্ছে — হাত একটু একটু নাড়ান/ঘোরান");
    }, 3000);
  };

  const submit = async () => {
    try {
      const { data } = await api.post("/samples/contribute", {
        sign: selected,
        samples: recorded,
        signer,
        consent,
      });
      setMsg(`✅ ধন্যবাদ! ${data.inserted}টি sample জমা হয়েছে। Admin approve করলে recognition-এ যোগ হবে।`);
      setRecorded([]);
    } catch (e) {
      setMsg("❌ জমা হয়নি: " + (e.response?.data?.message || e.message));
    }
  };

  return (
    <div className="page">
      <div className="grid">
        <div className="card">
          <h2>Community Contribution</h2>
          <p className="muted small">
            Deaf community-র সদস্যরা এখানে sign রেকর্ড করে জমা দিতে পারেন। শুধু হাতের landmark সংখ্যা
            পাঠানো হয়, ক্যামেরার ছবি/ভিডিও সার্ভারে যায় না।
          </p>
          <CameraView onResult={handleResult} />
          {recording && (
            <div className="bar">
              <div style={{ width: `${(count / TARGET) * 100}%` }} />
            </div>
          )}
        </div>

        <div className="card">
          <label>Sign বাছাই করুন</label>
          <select value={selected} onChange={(e) => { setSelected(e.target.value); setRecorded([]); }}>
            {signs.map((s) => (
              <option key={s._id} value={s._id}>
                {s.bangla} ({s.type})
              </option>
            ))}
          </select>

          <label>আপনার নাম (ঐচ্ছিক)</label>
          <input value={signer} maxLength={60} onChange={(e) => setSigner(e.target.value)} placeholder="যেমন: রহিম" />

          <label className="row">
            <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} />
            আমি সম্মতি দিচ্ছি যে আমার হাতের landmark ডেটা Ishara-র মডেল training-এ ব্যবহার করা যাবে
          </label>

          <div className="btns">
            <button disabled={recording || !selected} onClick={start}>
              ⏺ {TARGET}টি sample রেকর্ড
            </button>
            <button disabled={!recorded.length || !consent} onClick={submit}>
              📤 জমা দিন
            </button>
          </div>
          {!consent && recorded.length > 0 && <p className="muted small">জমা দিতে সম্মতির বক্স টিক দিন।</p>}
          {msg && <p className="muted">{msg}</p>}

          {recorded.length > 0 && (
            <>
              <h3>Preview</h3>
              <SignPlayer poses={poses} runId={runId} />
            </>
          )}
        </div>
      </div>
    </div>
  );
}
