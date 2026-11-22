import { useEffect, useRef, useState } from "react";
import { FilesetResolver, HandLandmarker } from "@mediapipe/tasks-vision";
import { drawRawHand } from "../utils/landmarks.js";

const WASM = "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm";
const MODEL =
  "https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task";

// onResult(landmarks | null) protyek notun frame-e call hoy
export default function CameraView({ onResult }) {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const onResultRef = useRef(onResult);
  const [status, setStatus] = useState("loading");
  const [error, setError] = useState("");

  useEffect(() => {
    onResultRef.current = onResult;
  });

  useEffect(() => {
    let cancelled = false;
    let raf = 0;
    let stream = null;
    let landmarker = null;

    async function start() {
      try {
        const vision = await FilesetResolver.forVisionTasks(WASM);
        const make = (delegate) =>
          HandLandmarker.createFromOptions(vision, {
            baseOptions: { modelAssetPath: MODEL, delegate },
            runningMode: "VIDEO",
            numHands: 1,
          });
        try {
          landmarker = await make("GPU");
        } catch {
          landmarker = await make("CPU");
        }
        if (cancelled) {
          landmarker.close();
          return;
        }

        stream = await navigator.mediaDevices.getUserMedia({
          video: { width: 640, height: 480, facingMode: "user" },
          audio: false,
        });
        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }

        const video = videoRef.current;
        video.srcObject = stream;
        await video.play();
        setStatus("ready");

        let lastTime = -1;
        const loop = () => {
          if (cancelled) return;
          if (video.readyState >= 2 && video.currentTime !== lastTime) {
            lastTime = video.currentTime;
            const res = landmarker.detectForVideo(video, performance.now());
            const lm = res.landmarks && res.landmarks.length ? res.landmarks[0] : null;

            const canvas = canvasRef.current;
            if (canvas) {
              if (canvas.width !== video.videoWidth) {
                canvas.width = video.videoWidth;
                canvas.height = video.videoHeight;
              }
              drawRawHand(canvas.getContext("2d"), lm, canvas.width, canvas.height);
            }
            if (onResultRef.current) onResultRef.current(lm);
          }
          raf = requestAnimationFrame(loop);
        };
        loop();
      } catch (e) {
        console.error(e);
        setError(
          e && e.name === "NotAllowedError"
            ? "ক্যামেরার permission দেওয়া হয়নি। Browser-এ Allow করুন।"
            : "ক্যামেরা/মডেল লোড হয়নি: " + (e && e.message ? e.message : "unknown error")
        );
        setStatus("error");
      }
    }

    start();
    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
      if (stream) stream.getTracks().forEach((t) => t.stop());
      if (landmarker) landmarker.close();
    };
  }, []);

  return (
    <div className="camera-box">
      <div className="mirror">
        <video ref={videoRef} playsInline muted />
        <canvas ref={canvasRef} />
      </div>
      {status === "loading" && <div className="overlay">ক্যামেরা ও মডেল লোড হচ্ছে...</div>}
      {status === "error" && <div className="overlay error">{error}</div>}
    </div>
  );
}