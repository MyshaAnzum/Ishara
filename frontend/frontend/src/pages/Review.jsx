import { useMemo, useState } from "react";
import api from "../api.js";
import SignPlayer from "../components/SignPlayer.jsx";


function PendingCard({ item, onApprove, onReject }) {
  const poses = useMemo(() => [{ label: item.sign.bangla, vec: item.pose }], [item]);
  return (
    <div className="card pending-card">
      <SignPlayer poses={poses} runId={0} />
      <div>
        <b>{item.sign.bangla}</b> <span className="muted">({item.sign.type})</span>
      </div>
      <div className="muted small">
        {item.signer} · {item.count}টি sample · {new Date(item.createdAt).toLocaleString("bn-BD")}
      </div>
      <div className="btns">
        <button onClick={() => onApprove(item.batch)}>✅ Approve</button>
        <button className="danger" onClick={() => onReject(item.batch)}>🗑 Reject</button>
      </div>
    </div>
  );
}

export default function Review() {
  const [key, setKey] = useState(() => sessionStorage.getItem("ishara_admin_key") || "");
  const [items, setItems] = useState(null);
  const [msg, setMsg] = useState("");

  const headers = { "x-admin-key": key };

  const load = async () => {
    try {
      sessionStorage.setItem("ishara_admin_key", key);
      const { data } = await api.get("/samples/pending", { headers });
      setItems(data);
      setMsg(data.length ? "" : "কোনো pending contribution নেই");
    } catch (e) {
      setItems(null);
      setMsg("❌ " + (e.response?.data?.message || e.message));
    }
  };

  const approve = async (batch) => {
    await api.patch(`/samples/batch/${batch}/approve`, null, { headers });
    load();
  };
  const reject = async (batch) => {
    if (!confirm("এই contribution মুছে ফেলবেন?")) return;
    await api.delete(`/samples/batch/${batch}`, { headers });
    load();
  };

  return (
    <div className="page">
      <div className="card">
        <h2>Contribution Review (Admin)</h2>
        <div className="btns">
          <input
            type="password"
            style={{ maxWidth: 320 }}
            placeholder="Admin key (.env-er ADMIN_KEY)"
            value={key}
            onChange={(e) => setKey(e.target.value)}
          />
          <button onClick={load}>Pending দেখুন</button>
        </div>
        {msg && <p className="muted">{msg}</p>}
      </div>

      <div className="grid" style={{ marginTop: 20 }}>
        {(items || []).map((it) => (
          <PendingCard key={it.batch} item={it} onApprove={approve} onReject={reject} />
        ))}
      </div>
    </div>
  );
}