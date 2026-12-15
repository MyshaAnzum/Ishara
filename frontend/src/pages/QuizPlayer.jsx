import { useEffect, useRef, useState } from "react";
import { useParams } from "react-router-dom";
import { api } from "../api.js";

export default function QuizPlayer({ adaptive }) {
  const { id } = useParams();

  const [quiz, setQuiz] = useState(null);
  const [i, setI] = useState(0);
  const [answers, setAnswers] = useState([]);
  const [timeLeft, setTimeLeft] = useState(0);
  const [result, setResult] = useState(null);

  const startRef = useRef(Date.now());

  useEffect(() => {
    api(
      adaptive
        ? "/quiz/challenge/adaptive"
        : /quiz/${id}
    ).then((d) => {
      setQuiz(d);
      setTimeLeft(d.timeLimit);
    });
  }, [id, adaptive]);

  // Countdown Timer
  useEffect(() => {
    if (!quiz || result) return;

    if (timeLeft <= 0) {
      submit(answers);
      return;
    }

    const t = setTimeout(
      () => setTimeLeft((s) => s - 1),
      1000
    );

    return () => clearTimeout(t);

  }, [timeLeft, quiz, result]);

  const next = (ans) => {
    const q = quiz.questions[i];

    const entry = {
      questionId: q._id,
      timeMs: Date.now() - startRef.current,
      ...ans
    };

    const all = [...answers, entry];

    setAnswers(all);

    startRef.current = Date.now();

    i + 1 < quiz.questions.length
      ? setI(i + 1)
      : submit(all);
  };

  const submit = async (all) => {
    const res = await api(
      "/quiz/submit",
      "POST",
      {
        quizId: adaptive ? undefined : id,
        mode: adaptive ? "CHALLENGE" : "QUIZ",
        answers: all
      }
    );

    setResult(res);
  };

  if (!quiz) {
    return (
      <p className="p-6 text-xl">
        লোড হচ্ছে...
      </p>
    );
  }

  if (!quiz.questions.length) {
    return (
      <p className="p-6 text-xl">
        কোনো প্রশ্ন নেই।
      </p>
    );
  }

  if (result) {
    return (
      <div className="max-w-md mx-auto p-6 text-center space-y-3">

        <h2 className="text-3xl font-bold">
          স্কোর: {result.score}/{result.total}
        </h2>

        <p className="text-xl">
          +{result.xpEarned} XP 🎉
          | 🔥 {result.streak} দিন
          | লেভেল {result.level}
        </p>

        {result.newBadges?.map((b) => (
          <p
            key={b}
            className="bg-yellow-200 rounded p-2 text-lg"
          >
            🏅 নতুন ব্যাজ: {b}
          </p>
        ))}

      </div>
    );
  }

  const q = quiz.questions[i];

  return (
    <div className="max-w-xl mx-auto p-6 space-y-4">

      <div className="flex justify-between text-lg font-semibold">

        <span>
          প্রশ্ন {i + 1}/{quiz.questions.length}
        </span>

        <span className={timeLeft < 10 ? "text-red-600" : ""}>
          ⏱️ {timeLeft}s
        </span>

      </div>

      {q.type === "MCQ" ? (
        <>
          <img
            src={q.mediaUrl}
            alt="sign"
            className="w-full max-h-64 object-contain rounded"
          />

          <p className="text-xl">
            এই সাইনটি কী?
          </p>

          <div className="grid grid-cols-2 gap-3">

            {q.options.map((o) => (
              <button
                key={o}
                onClick={() => next({ selected: o })}
                className="p-4 text-xl border-2 rounded-lg hover:bg-blue-100"
              >
                {o}
              </button>
            ))}

          </div>
        </>
      ) : (
        <CameraQuestion
          word={q.signLabel}
          onResult={next}
        />
      )}

    </div>
  );
}

// Module 1 recognizer integration placeholder
function CameraQuestion({ word, onResult }) {

  // TODO: Module 1 er useSignRecognizer() hook diye replace koro

  return (
    <div className="space-y-3 text-center">

      <p className="text-3xl font-bold">
        "{word}" সাইন করুন
      </p>

      <video
        className="w-full rounded bg-black"
        autoPlay
        muted
      />

      <button
        className="px-6 py-3 bg-green-600 text-white rounded-lg text-lg"
        onClick={() =>
          onResult({
            predictedLabel: word,
            confidence: 0.9
          })
        }
      >
        চেক করুন
      </button>

    </div>
  );
}