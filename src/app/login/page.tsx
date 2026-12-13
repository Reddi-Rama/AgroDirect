"use client";
import { useState } from "react";
import { Sprout } from "lucide-react";

export default function Login() {
  const [error, setError] = useState(""); const [busy, setBusy] = useState(false);
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); setBusy(true); setError("");
    const f = new FormData(e.currentTarget);
    const r = await fetch("/api/auth/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email: f.get("email"), password: f.get("password") }) });
    if (r.ok) location.href = "/"; else { setError((await r.json()).error ?? "Could not sign in"); setBusy(false); }
  }
  return (
    <div className="grid min-h-screen place-items-center p-4">
      <form onSubmit={submit} className="panel w-full max-w-sm space-y-4">
        <div className="flex items-center gap-2 text-xl font-semibold"><Sprout className="text-field-600" />AgroDirect Enterprise</div>
        <div><label className="label" htmlFor="email">Email</label><input id="email" name="email" type="email" required className="input" /></div>
        <div><label className="label" htmlFor="password">Password</label><input id="password" name="password" type="password" required className="input" /></div>
        {error && <p role="alert" className="err">{error}</p>}
        <button className="btn w-full justify-center" disabled={busy}>{busy ? "Signing in…" : "Sign in"}</button>
        <p className="text-xs opacity-70">Demo data only. Example: procurement@demo.agrodirect.local / Demo@12345</p>
      </form>
    </div>
  );
}
