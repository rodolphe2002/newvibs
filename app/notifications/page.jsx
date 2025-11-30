"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

export default function NotificationsPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [whatsapp, setWhatsapp] = useState("");

  useEffect(() => {
    try {
      const raw = localStorage.getItem("userProfile");
      if (raw) {
        const p = JSON.parse(raw);
        setWhatsapp(p?.whatsapp || "");
      }
    } catch {}
  }, []);

  const load = async (wh) => {
    if (!wh) {
      setItems([]);
      setLoading(false);
      return;
    }
    const API = process.env.NEXT_PUBLIC_API_BASE || "http://localhost:4000";
    setLoading(true);
    setError("");
    try {
      const r = await fetch(`${API}/api/notifications?whatsapp=${encodeURIComponent(wh)}`);
      if (!r.ok) {
        const d = await r.json().catch(() => ({}));
        throw new Error(d?.message || "Chargement échoué");
      }
      const rows = await r.json();
      setItems(rows);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  const markAllRead = async () => {
    if (!whatsapp) return;
    const API = process.env.NEXT_PUBLIC_API_BASE || "http://localhost:4000";
    try {
      const r = await fetch(`${API}/api/notifications/read`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ whatsapp }),
      });
      if (!r.ok) return;
      setItems((prev) => prev.map((n) => ({ ...n, read: true })));
    } catch {}
  };

  useEffect(() => {
    if (whatsapp) load(whatsapp);
  }, [whatsapp]);

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-6">
      <div className="mb-4 flex items-center justify-between">
        <Link href="/" className="btn-outline-accent">← Retour</Link>
        {items.some((n) => !n.read) ? (
          <button onClick={markAllRead} className="btn-outline-accent">Tout marquer comme lu</button>
        ) : null}
      </div>

      <div className="rounded-2xl card-elevated p-4">
        <h1 className="text-lg font-extrabold">Notifications</h1>
        {loading ? <p className="mt-2 text-sm text-zinc-500">Chargement...</p> : null}
        {error ? <p className="mt-2 text-sm text-red-600">{error}</p> : null}
        {!loading && !error && items.length === 0 ? (
          <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">Aucune notification.</p>
        ) : null}

        <ul className="mt-3 space-y-2">
          {items.map((n) => {
            const dateStr = n.createdAt ? new Date(n.createdAt).toLocaleString() : "";
            return (
              <li key={n.id} className={`rounded-xl border px-3 py-2 ${n.read ? 'border-zinc-200 dark:border-zinc-800' : 'border-accent/40 ring-1 ring-accent/10'}`}>
                <div className="flex items-start justify-between">
                  <div>
                    <div className="text-sm font-semibold">{n.title}</div>
                    <div className="text-xs text-zinc-600 dark:text-zinc-400">{n.message}</div>
                  </div>
                  <div className="text-[11px] text-zinc-500">{dateStr}</div>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
