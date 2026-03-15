'use client';

import { useState } from "react";
import { apiFetch } from "@/lib/api";
import { AuthResponse } from "@/lib/types";

type Props = {
  onAuth: (value: AuthResponse) => void;
};

export default function AuthForm({ onAuth }: Props) {
  const [mode, setMode] = useState<"login" | "register">("register");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    try {
      const payload =
        mode === "register"
          ? { name, email, password }
          : { email, password };

      const data = await apiFetch<AuthResponse>(`/api/auth/${mode}`, {
        method: "POST",
        body: JSON.stringify(payload)
      });

      localStorage.setItem("devtrack_token", data.token);
      localStorage.setItem("devtrack_user", JSON.stringify(data.user));
      onAuth(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Authentication failed");
    }
  };

  return (
    <div className="mx-auto max-w-md rounded-3xl border border-slate-800 bg-slate-900/70 p-8">
      <h2 className="text-2xl font-bold text-white">{mode === "register" ? "Create account" : "Login"}</h2>
      <p className="mt-2 text-sm text-slate-400">Use the sample values or replace them.</p>
      <form onSubmit={submit} className="mt-6 space-y-4">
        {mode === "register" && (
          <input
            className="w-full rounded-2xl border border-slate-700 bg-slate-950 px-4 py-3"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Name"
          />
        )}
        <input
          className="w-full rounded-2xl border border-slate-700 bg-slate-950 px-4 py-3"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Email"
        />
        <input
          type="password"
          className="w-full rounded-2xl border border-slate-700 bg-slate-950 px-4 py-3"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Password"
        />
        {error && <div className="rounded-xl bg-rose-500/10 p-3 text-sm text-rose-300">{error}</div>}
        <button className="w-full rounded-full bg-blue-600 px-5 py-3 font-semibold text-white">
          {mode === "register" ? "Create account" : "Login"}
        </button>
      </form>
      <button
        className="mt-4 text-sm text-blue-300"
        onClick={() => setMode(mode === "register" ? "login" : "register")}
      >
        {mode === "register" ? "Already have an account? Login" : "Need an account? Register"}
      </button>
    </div>
  );
}
