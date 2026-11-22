import { useEffect, useRef, useState } from "react";
import { drawNormalizedHand } from "../utils/landmarks.js";

const SLOT = 1700; // protyek sign koto ms
const MORPH = 500; // ek sign theke arek signe jaoar animation

const lerp = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);

// poses: [{ label, vec | null }]
export default function SignPlayer({ poses, runId }) {
  const canvasRef = useRef(null);
  const [index, setIndex] = useState(-1);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (!poses.length) {
      setIndex(-1);
      return;
    }
    let raf = 0;
    let lastIdx = -2;
    const start = performance.now();

    const tick = (now) => {
      const t = now - start;
      const idx = Math.floor(t / SLOT);
      if (idx >= poses.length) {
        setIndex(poses.length - 1);
        drawNormalizedHand(ctx, poses[poses.length - 1].vec, canvas.width, canvas.height);
        return;
      }
      if (idx !== lastIdx) {
        lastIdx = idx;
        setIndex(idx);
      }
      const local = t % SLOT;
      const cur = poses[idx].vec;
      const prev = idx > 0 ? poses[idx - 1].vec : null;
      const vec = cur && prev && local < MORPH ? lerp(prev, cur, local / MORPH) : cur;
      drawNormalizedHand(ctx, vec, canvas.width, canvas.height);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [poses, runId]);

  const current = index >= 0 ? poses[index] : null;

  return (
    <div className="player">
      <canvas ref={canvasRef} width={360} height={360} />
      <div className="player-label">
        {current ? current.label : "Translate চাপুন"}
        {current && !current.vec && <span className="warn-inline"> (এই sign-এর sample নেই)</span>}
      </div>
    </div>
  );
}