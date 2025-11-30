"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";

export default function ProfilePage() {
  const [stored, setStored] = useState(null);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const API = process.env.NEXT_PUBLIC_API_BASE || "http://localhost:4000";

  useEffect(() => {
    try {
      const raw = localStorage.getItem("userProfile");
      if (raw) setStored(JSON.parse(raw));
    } catch {}
  }, []);

  const loadProfile = (wh) => {
    if (!wh) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError("");
    fetch(`${API}/api/profile?whatsapp=${encodeURIComponent(wh)}`)
      .then(async (r) => {
        if (!r.ok) {
          const d = await r.json().catch(() => ({}));
          throw new Error(d?.message || "Chargement du profil échoué");
        }
        return r.json();
      })
      .then((res) => setData(res))
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadProfile(stored?.whatsapp);
  }, [stored?.whatsapp]);

  useEffect(() => {
    const onFocus = () => {
      if (stored?.whatsapp) loadProfile(stored.whatsapp);
    };
    window.addEventListener("focus", onFocus);
    return () => window.removeEventListener("focus", onFocus);
  }, [stored?.whatsapp]);

  const grouped = useMemo(() => {
    if (!data?.tickets) return [];
    const m = new Map();
    for (const t of data.tickets) {
      const k = `${t.orderId}|${t.category}`;
      const g = m.get(k) || { orderId: t.orderId, category: t.category, items: [], status: t.status, createdAt: t.createdAt };
      g.items.push(t);
      // if any still en_cours, mark as en_cours
      g.status = g.items.every((x) => x.status === "achete") ? "achete" : "en_cours";
      m.set(k, g);
    }
    return Array.from(m.values());
  }, [data]);

  if (!stored?.whatsapp) {
    return (
      <div className="mx-auto max-w-3xl p-4">
        <div className="overflow-hidden rounded-3xl bg-white shadow-[0_10px_40px_rgba(177,42,203,0.15)] ring-1 ring-[rgba(177,42,203,0.15)] dark:bg-zinc-950">
          <div className="bg-gradient-to-r from-[rgba(177,42,203,0.08)] to-transparent px-6 py-8 text-center">
            <h1 className="text-2xl font-extrabold tracking-tight text-accent">Mon profil</h1>
            <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">Vous n'êtes pas connecté.</p>
            <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
              <Link href="/signup" className="buy-btn">Créer un compte</Link>
              <Link href="/login" className="btn-outline-accent">Se connecter</Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl p-4">
      <div className="mb-4 flex items-center justify-between">
        <Link href="/" className="btn-outline-accent">← Retour</Link>
        <div className="flex items-center gap-2">
          <button onClick={() => loadProfile(stored.whatsapp)} className="btn-outline-accent">Rafraîchir</button>
          <Link href="/ticket" className="buy-btn">Acheter des tickets</Link>
        </div>
      </div>

      <div className="overflow-hidden rounded-3xl bg-white shadow-[0_10px_40px_rgba(177,42,203,0.15)] ring-1 ring-[rgba(177,42,203,0.15)] dark:bg-zinc-950">
        {/* Header */}
        <div className="relative">
          <div className="h-28 w-full bg-gradient-to-r from-[rgba(177,42,203,0.18)] via-[rgba(177,42,203,0.10)] to-transparent" />
          <div className="px-6 pb-6">
            <div className="-mt-10 flex items-end gap-4">
              <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-white shadow-[0_8px_24px_rgba(177,42,203,0.25)] ring-1 ring-[rgba(177,42,203,0.25)] dark:bg-zinc-900">
                <span className="text-2xl font-extrabold text-accent">
                  {data?.user?.fullName?.[0] || stored.fullName?.[0] || "U"}
                </span>
              </div>
              <div className="flex flex-col">
                <h1 className="text-2xl font-extrabold tracking-tight">
                  {data?.user?.fullName || stored.fullName}
                </h1>
                <div className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">WhatsApp: {data?.user?.whatsapp || stored.whatsapp}</div>
              </div>
            </div>

            {/* Quick stats */}
            <div className="mt-5 grid gap-3 sm:grid-cols-3">
              <div className="rounded-xl border border-[rgba(177,42,203,0.25)] bg-[rgba(177,42,203,0.05)] px-4 py-3">
                <div className="text-xs text-zinc-500">Total billets</div>
                <div className="text-lg font-extrabold">{data?.tickets?.length || 0}</div>
              </div>
              <div className="rounded-xl border border-zinc-200 px-4 py-3 dark:border-zinc-800">
                <div className="text-xs text-zinc-500">En cours</div>
                <div className="text-lg font-extrabold">{(data?.tickets || []).filter(t => t.status !== "achete").length}</div>
              </div>
              <div className="rounded-xl border border-zinc-200 px-4 py-3 dark:border-zinc-800">
                <div className="text-xs text-zinc-500">Achetés</div>
                <div className="text-lg font-extrabold">{(data?.tickets || []).filter(t => t.status === "achete").length}</div>
              </div>
            </div>
          </div>
        </div>

        {/* Tickets */}
        <div className="border-t border-zinc-100 px-6 py-6 dark:border-zinc-800">
          <h2 className="text-lg font-semibold">Mes billets</h2>
          {loading && <p className="mt-2 text-sm text-zinc-500">Chargement...</p>}
          {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
          {!loading && !error && grouped.length === 0 && (
            <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">Aucun billet pour le moment.</p>
          )}

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            {grouped.map((g) => {
              const dateStr = g.createdAt ? new Date(g.createdAt).toISOString().slice(0,10) : "";
              const montant = g.items.length * (g.items[0]?.unitPrice || 0);
              const badge = g.status === "achete" ? "bg-green-100 text-green-700" : "bg-yellow-100 text-yellow-700";
              return (
                <div key={`${g.orderId}-${g.category}`} className="relative overflow-hidden rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm hover:shadow-md dark:border-zinc-800 dark:bg-zinc-950">
                  <div className="absolute -right-10 -top-10 h-24 w-24 rounded-full bg-[rgba(177,42,203,0.08)]" />
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="text-sm font-semibold capitalize">{g.category}</div>
                      <div className="text-xs text-zinc-500">Commande #{g.orderId.slice(-6)} • {dateStr}</div>
                    </div>
                    <span className={`rounded-full px-2 py-1 text-xs font-semibold ${badge}`}>
                      {g.status === "achete" ? "Acheté" : "En cours"}
                    </span>
                  </div>
                  <div className="mt-3 flex items-center justify-between text-sm">
                    <div>Qté: <span className="font-semibold">{g.items.length}</span></div>
                    <div>Montant: <span className="font-semibold">{montant.toLocaleString()} F</span></div>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {g.items.map((t) => (
                      <a key={t.code} href={t.pdfPath} target="_blank" rel="noreferrer" className="btn-outline-accent">
                        Télécharger ({t.code})
                      </a>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
