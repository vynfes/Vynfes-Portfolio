"use client";

import { useState } from "react";
import type { FormEvent } from "react";
import { ArrowLeft, LockKeyhole, LogIn } from "lucide-react";

export default function AdminLogin() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault(); setError(""); setLoading(true);
    try {
      const response = await fetch("/api/admin/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ username, password }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Login failed.");
      window.location.href = "/admin";
    } catch (err) { setError(err instanceof Error ? err.message : "Login failed."); }
    finally { setLoading(false); }
  }

  return <main className="admin-login-page"><a className="login-back" href="/"><ArrowLeft size={16} /> Back to website</a><form className="login-card" onSubmit={submit}><div className="login-mark"><LockKeyhole size={21} /></div><span className="eyebrow">VYNFES / PRIVATE AREA</span><h1>Welcome back.</h1><p>Sign in to manage your portfolio.</p><label>Username<input autoComplete="username" value={username} onChange={(e) => setUsername(e.target.value)} required /></label><label>Password<input type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required /></label>{error && <div className="form-error">{error}</div>}<button className="button button-dark login-submit" disabled={loading}>{loading ? "Signing in…" : "Sign in"}<LogIn size={16} /></button><small className="login-footnote">Protected admin access</small></form><span className="login-copyright">VYNFES® · ADMIN</span></main>;
}
