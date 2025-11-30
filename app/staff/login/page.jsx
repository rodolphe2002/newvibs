"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function StaffLoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!username.trim() || !password) {
      setError("Identifiants requis");
      return;
    }
    const API = process.env.NEXT_PUBLIC_API_BASE || "http://localhost:4000";
    setLoading(true);
    try {
      const r = await fetch(`${API}/api/admin/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      if (!r.ok) {
        const data = await r.json().catch(() => ({}));
        throw new Error(data?.message || "Connexion échouée");
      }
      await r.json();
      try { localStorage.setItem("adminLogged", "1"); } catch {}
      router.push("/staff");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-md p-4">
      <div className="mb-3">
        <Link href="/" className="text-sm text-accent hover:underline">← Retour</Link>
      </div>
      <div className="rounded-2xl bg-white p-6 shadow-card dark:bg-zinc-950">
        <h1 className="text-xl font-bold">Connexion Staff</h1>
        <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">Accédez au tableau de bord de l’événement.</p>
        <form className="mt-4 flex flex-col gap-3" onSubmit={onSubmit}>
          <div>
            <label className="mb-1 block text-sm font-medium">Nom d'utilisateur</label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full rounded-lg border border-zinc-300 bg-transparent px-3 py-2 text-sm outline-none focus:border-zinc-500 dark:border-zinc-700"
              placeholder="admin"
            />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium">Mot de passe</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-lg border border-zinc-300 bg-transparent px-3 py-2 text-sm outline-none focus:border-zinc-500 dark:border-zinc-700"
              placeholder="••••••••"
            />
          </div>
          {error ? <p className="text-xs text-red-600">{error}</p> : null}
          <button type="submit" disabled={loading} className="buy-btn buy-btn--full disabled:opacity-70">
            {loading ? "Connexion..." : "Se connecter"}
          </button>
        </form>
      </div>
    </div>
  );
}
