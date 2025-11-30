"use client";

import { useEffect, useMemo, useState } from "react";

export default function StaffInscrits() {
  const [query, setQuery] = useState("");
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const API = process.env.NEXT_PUBLIC_API_BASE || "http://localhost:4000";
    setLoading(true);
    setError("");
    fetch(`${API}/api/admin/users`)
      .then(async (r) => {
        if (!r.ok) {
          const d = await r.json().catch(() => ({}));
          throw new Error(d?.message || "Chargement échoué");
        }
        return r.json();
      })
      .then((users) => setData(users))
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return data;
    return data.filter((u) =>
      [u.fullName, u.whatsapp, u.id].some((v) => String(v).toLowerCase().includes(q))
    );
  }, [query, data]);

  return (
    <div className="card-elevated rounded-2xl p-4">
      <div className="mb-3 flex items-center justify-between gap-2">
        <h2 className="text-lg font-bold">Inscrits</h2>
        <input
          type="search"
          placeholder="Rechercher..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="w-48 rounded-full border border-zinc-300 bg-transparent px-3 py-1.5 text-sm outline-none focus:border-accent dark:border-zinc-700"
        />
      </div>
      {loading ? <p className="text-sm text-zinc-500">Chargement...</p> : null}
      {error ? <p className="text-sm text-red-600">{error}</p> : null}
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-zinc-500">
              <th className="px-2 py-2">ID</th>
              <th className="px-2 py-2">Nom</th>
              <th className="px-2 py-2">WhatsApp</th>
              <th className="px-2 py-2">Inscrit le</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((u) => {
              const dateStr = u.createdAt ? new Date(u.createdAt).toISOString().slice(0, 10) : "";
              return (
                <tr key={u.id} className="border-t border-zinc-100 dark:border-zinc-800">
                  <td className="px-2 py-2 font-mono text-xs">{u.id}</td>
                  <td className="px-2 py-2">{u.fullName}</td>
                  <td className="px-2 py-2"><a href={`https://wa.me/${String(u.whatsapp).replace(/\D+/g, "")}`} className="text-accent" target="_blank" rel="noreferrer">{u.whatsapp}</a></td>
                  <td className="px-2 py-2">{dateStr}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
