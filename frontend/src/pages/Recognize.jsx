import { normalize, classify, MIN_CONFIDENCE, HOLD_FRAMES } from "../utils/landmarks.js";
// ...
const [samples, setSamples] = useState([]);
const [prediction, setPrediction] = useState(null);
const [progress, setProgress] = useState(0);
const [autoAdd, setAutoAdd] = useState(true);
const hold = useRef({ key: null, count: 0, locked: false });
// ...
const resetHold = () => {
  hold.current = { key: null, count: 0, locked: false };
  setProgress(0);
};

const handleResult = (lm) => {
  if (!lm) {
    resetHold();
    setPrediction(null);
    return;
  }
  const result = classify(normalize(lm), samples);
  setPrediction(result);
  if (!result || result.confidence < MIN_CONFIDENCE) {
    resetHold();
    return;
  }
  const h = hold.current;
  if (h.key === result.sign) {
    h.count += 1;
  } else {
    h.key = result.sign;
    h.count = 1;
    h.locked = false;
  }
  setProgress(Math.min(h.count / HOLD_FRAMES, 1));
  if (autoAdd && h.count >= HOLD_FRAMES && !h.locked) {
    h.locked = true; // hat na soraale/sign na bodlale abar add hobe na
    const s = signMap[result.sign];
    if (s) addSign(s);
  }
};
// ...
<CameraView onResult={handleResult} />
// ...
<label className="row">
  <input type="checkbox" checked={autoAdd} onChange={(e) => setAutoAdd(e.target.checked)} />
  sign ধরে রাখলে নিজে নিজে বাক্যে যোগ হবে
</label>
// ...
{samples.length === 0 && !loadError && (
  <p className="warn">
    কোনো sample নেই। আগে "ডেটা সংগ্রহ" পেজে sign রেকর্ড করুন।
  </p>
)}