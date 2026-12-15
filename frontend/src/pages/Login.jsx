import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../api.js";

export default function Login() {
  const [isRegister, setIsRegister] = useState(false);

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    role: "LEARNER"
  });

  const [error, setError] = useState("");

  const navigate = useNavigate();

  const set = (k) => (e) =>
    setForm({
      ...form,
      [k]: e.target.value
    });

  const submit = async () => {
    try {
      const data = await api(
        isRegister ? "/auth/register" : "/auth/login",
        "POST",
        form
      );

      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));

      navigate("/");

    } catch (e) {
      setError(e.message);
    }
  };

  const input =
    "w-full border-2 rounded p-3 text-lg";

  return (
    <div className="max-w-sm mx-auto mt-10 p-6 space-y-3 border rounded-xl">

      <h1 className="text-2xl font-bold text-center">
        {isRegister ? "রেজিস্ট্রেশন" : "লগইন"}
      </h1>

      {isRegister && (
        <input
          className={input}
          placeholder="নাম"
          onChange={set("name")}
        />
      )}

      <input
        className={input}
        placeholder="ইমেইল"
        onChange={set("email")}
      />

      <input
        className={input}
        type="password"
        placeholder="পাসওয়ার্ড"
        onChange={set("password")}
      />

      {isRegister && (
        <select
          className={input}
          onChange={set("role")}
        >
          <option value="LEARNER">শিক্ষার্থী</option>
          <option value="TEACHER">শিক্ষক</option>
        </select>
      )}

      {error && (
        <p className="text-red-600">{error}</p>
      )}

      <button
        onClick={submit}
        className="w-full bg-blue-600 text-white p-3 rounded text-lg"
      >
        {isRegister ? "রেজিস্টার" : "লগইন"}
      </button>

      <button
        onClick={() => setIsRegister(!isRegister)}
        className="w-full text-blue-600"
      >
        {isRegister
          ? "আগে থেকেই অ্যাকাউন্ট আছে?"
          : "নতুন অ্যাকাউন্ট খুলুন"}
      </button>

    </div>
  );
}