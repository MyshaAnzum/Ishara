import { speakBangla } from "../utils/speech.js";
// ...
const shown =
  prediction && prediction.confidence >= MIN_CONFIDENCE ? signMap[prediction.sign] : null;
// ...
<div className="pred">
  {shown ? (
    <>
      <div className="pred-text">{shown.bangla}</div>
      <div className="muted">
        {shown.english} · {Math.round(prediction.confidence * 100)}%
      </div>
    </>
  ) : (
    <div className="muted">হাত ক্যামেরার সামনে ধরুন...</div>
  )}
  <div className="bar">
    <div style={{ width: `${progress * 100}%` }} />
  </div>
</div>
// ...
<button onClick={() => speakBangla(text)}>🔊 শুনুন</button>
// ...
<p className="muted small">
  Bangla voice না পেলে Microsoft Edge ব্যবহার করুন, অথবা OS-এ Bangla voice install করুন।
</p>