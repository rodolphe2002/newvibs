"use client";

import { useEffect, useMemo, useState } from "react";

export default function StaffCommandes() {
  const [orders, setOrders] = useState([]);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const API = process.env.NEXT_PUBLIC_API_BASE || "http://localhost:4000";
    setLoading(true);
    setError("");
    fetch(`${API}/api/admin/orders`)
      .then(async (r) => {
        if (!r.ok) {
          const d = await r.json().catch(() => ({}));
          throw new Error(d?.message || "Chargement échoué");
        }
        return r.json();
      })
      .then((rows) => setOrders(rows))
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return orders.filter((o) => {
      const matchesQ =
        !q || [o.orderId, o.fullName, o.whatsapp, o.type].some((v) => String(v).toLowerCase().includes(q));
      const matchesS = status === "all" || (status === "purchased" ? o.purchased : !o.purchased);
      return matchesQ && matchesS;
    });
  }, [orders, query, status]);

  const markPurchased = async (orderId) => {
    const API = process.env.NEXT_PUBLIC_API_BASE || "http://localhost:4000";
    try {
      const r = await fetch(`${API}/api/admin/orders/${orderId}/confirm`, { method: "POST" });
      if (!r.ok) {
        const d = await r.json().catch(() => ({}));
        throw new Error(d?.message || "Action échouée");
      }
      setOrders((prev) => prev.map((o) => (o.orderId === orderId ? { ...o, purchased: true } : o)));
    } catch (e) {
      alert(e.message);
    }
  };

  const sum = (o) => o.qty * o.price;

  return (
    <div className="card-elevated rounded-2xl p-4">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-lg font-bold">Commandes</h2>
        <div className="flex items-center gap-2">
          <input
            type="search"
            placeholder="Rechercher..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-48 rounded-full border border-zinc-300 bg-transparent px-3 py-1.5 text-sm outline-none focus:border-accent dark:border-zinc-700"
          />
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="rounded-full border border-zinc-300 bg-transparent px-3 py-1.5 text-sm outline-none focus:border-accent dark:border-zinc-700"
          >
            <option value="all">Tous</option>
            <option value="pending">En attente</option>
            <option value="purchased">Achetés</option>
          </select>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-zinc-500">
              <th className="px-2 py-2">ID</th>
              <th className="px-2 py-2">Client</th>
              <th className="px-2 py-2">WhatsApp</th>
              <th className="px-2 py-2">Type</th>
              <th className="px-2 py-2">Qté</th>
              <th className="px-2 py-2">Prix</th>
              <th className="px-2 py-2">Montant</th>
              <th className="px-2 py-2">Date</th>
              <th className="px-2 py-2">Statut</th>
              <th className="px-2 py-2">Action</th>
            </tr>
          </thead>
          <tbody>
            {loading && (
              <tr><td colSpan={10} className="px-2 py-3 text-sm text-zinc-500">Chargement...</td></tr>
            )}
            {error && !loading && (
              <tr><td colSpan={10} className="px-2 py-3 text-sm text-red-600">{error}</td></tr>
            )}
            {!loading && !error && filtered.map((o) => {
              const dateStr = o.createdAt ? new Date(o.createdAt).toISOString().slice(0,10) : "";
              const wa = String(o.whatsapp).replace(/\D+/g, "");
              return (
                <tr key={`${o.orderId}-${o.type}`} className="border-t border-zinc-100 dark:border-zinc-800">
                  <td className="px-2 py-2 font-mono text-xs">{o.orderId}</td>
                  <td className="px-2 py-2">{o.fullName}</td>
                  <td className="px-2 py-2"><a href={`https://wa.me/${wa}`} className="text-accent" target="_blank" rel="noreferrer">{o.whatsapp}</a></td>
                  <td className="px-2 py-2 capitalize">{o.type}</td>
                  <td className="px-2 py-2">{o.qty}</td>
                  <td className="px-2 py-2">{o.price.toLocaleString()} F</td>
                  <td className="px-2 py-2 font-semibold">{sum(o).toLocaleString()} F</td>
                  <td className="px-2 py-2">{dateStr}</td>
                  <td className="px-2 py-2">{o.purchased ? "Acheté" : "En attente"}</td>
                  <td className="px-2 py-2">
                    {o.purchased ? (
                      <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-700">OK</span>
                    ) : (
                      <button className="btn-outline-accent" onClick={() => markPurchased(o.orderId)}>Marquer comme acheté</button>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
