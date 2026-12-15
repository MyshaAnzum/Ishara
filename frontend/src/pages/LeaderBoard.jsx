import { useEffect, useState } from "react";
import { api } from "../api.js";

export default function Leaderboard({ classId }) {
  const [rows, setRows] = useState([]);

  useEffect(() => {
    api(
      classId
        ? `/game/leaderboard/class/${classId}`
        : "/game/leaderboard"
    ).then(setRows);
  }, [classId]);

  return (
    <div className="max-w-md mx-auto p-4">
      <h2 className="text-2xl font-bold mb-3">
        🏆 লিডারবোর্ড
      </h2>

      {rows.map((u, idx) => (
        <div
          key={u._id}
          className="flex justify-between p-3 border-b text-lg"
        >
          <span>
            {idx + 1}. {u.name}
          </span>

          <span>
            {u.xp} XP · 🔥{u.streak}
          </span>
        </div>
      ))}
    </div>
  );
}