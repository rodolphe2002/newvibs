"use client";

import { useEffect, useMemo, useState } from "react";

export default function StaffDashboard() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [stats, setStats] = useState({
    commandes: 0,
    vendus: 0,
    visites: 0,
    soloVendus: 0,
    coupleVendus: 0,
    vipVendus: 0,
    montantSolo: 0,
    montantCouple: 0,
    montantVip: 0,
    total: 0,
    series: [],
    dist: { solo: 0, couple: 0, vip: 0 },
  });

  useEffect(() => {
    const API = process.env.NEXT_PUBLIC_API_BASE || "http://localhost:4000";
    setLoading(true);
    setError("");
    fetch(`${API}/api/admin/stats`)
      .then(async (r) => {
        if (!r.ok) {
          const d = await r.json().catch(() => ({}));
          throw new Error(d?.message || "Chargement des statistiques échoué");
        }
        return r.json();
      })
      .then((data) => setStats(data))
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  const cards = useMemo(() => ([
    { label: "Tickets commandés", value: stats.commandes },
    { label: "Tickets vendus", value: stats.vendus },
    { label: "Visites", value: stats.visites },
    { label: "Solo vendus", value: stats.soloVendus },
    { label: "Couple vendus", value: stats.coupleVendus },
    { label: "VIP vendus", value: stats.vipVendus },
    { label: "Montant Solo", value: Number(stats.montantSolo || 0).toLocaleString() + " F" },
    { label: "Montant Couple", value: Number(stats.montantCouple || 0).toLocaleString() + " F" },
    { label: "Montant VIP", value: Number(stats.montantVip || 0).toLocaleString() + " F" },
    { label: "Total ventes", value: Number(stats.total || 0).toLocaleString() + " F" },
  ]), [stats]);
  const series = useMemo(() => stats.series || [], [stats.series]);
  const dist = useMemo(() => stats.dist || { solo: 0, couple: 0, vip: 0 }, [stats.dist]);

  // Helpers to render SVG charts
  const SalesCurve = ({ data }) => {
    const w = 600, h = 160, pad = 24;
    const plot = (data && data.length >= 2)
      ? data
      : (data && data.length === 1)
        ? [data[0], { ...data[0] }]
        : [];
    const max = Math.max(1, ...plot.map(d => d.value));
    const x = (i) => pad + (i * (w - 2*pad)) / Math.max(1, plot.length - 1);
    const y = (v) => h - pad - (v / max) * (h - 2*pad);
    const dAttr = plot.map((d,i) => `${i===0? 'M':'L'} ${x(i)} ${y(d.value)}`).join(' ');
    const gradientId = "salesGrad";
    return (
      <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-40">
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--accent)" stopOpacity="0.4" />
            <stop offset="100%" stopColor="var(--accent)" stopOpacity="0" />
          </linearGradient>
        </defs>
        {/* Area */}
        {plot.length > 0 && (
          <path d={`${dAttr} L ${x(plot.length-1)} ${h-pad} L ${x(0)} ${h-pad} Z`} fill={`url(#${gradientId})`} />
        )}
        {/* Line */}
        {plot.length > 0 && (
          <path d={dAttr} fill="none" stroke="var(--accent)" strokeWidth="2" />
        )}
        {/* Dots */}
        {plot.map((d,i)=> (
          <circle key={i} cx={x(i)} cy={y(d.value)} r="3" fill="var(--accent)" />
        ))}
      </svg>
    );
  };

  const TypeBars = ({ values }) => {
    const types = [
      { key: 'solo', label: 'Solo' },
      { key: 'couple', label: 'Couple' },
      { key: 'vip', label: 'VIP' },
    ];
    const max = Math.max(1, ...types.map(t => values[t.key] || 0));
    return (
      <div className="flex w-full items-end gap-3">
        {types.map(t => {
          const v = values[t.key] || 0;
          const pct = (v / max) * 100;
          return (
            <div key={t.key} className="flex flex-1 flex-col items-center">
              <div className="card-elevated flex w-full items-end justify-center rounded-lg" style={{height: 120}}>
                <div className="w-6 rounded-t-lg bg-[color:var(--accent)]" style={{height: `${Math.max(8, pct)}%`}} />
              </div>
              <div className="mt-1 text-xs text-zinc-600 dark:text-zinc-400">{t.label}</div>
              <div className="text-xs font-semibold">{v.toLocaleString()} F</div>
            </div>
          );
        })}
      </div>
    );
  };

  return (
    <div className="flex flex-col gap-4">
      {loading ? <div className="text-sm text-zinc-500">Chargement des statistiques...</div> : null}
      {error ? <div className="text-sm text-red-600">{error}</div> : null}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
        {cards.map((c) => (
          <div key={c.label} className="card-elevated rounded-xl p-3">
            <div className="text-xs text-zinc-500">{c.label}</div>
            <div className="mt-1 text-lg font-extrabold">{c.value}</div>
          </div>
        ))}
      </div>

      <section className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="card-elevated rounded-2xl p-4">
          <h3 className="mb-2 text-sm font-semibold text-zinc-600 dark:text-zinc-300">Courbe des ventes (F)</h3>
          <SalesCurve data={series} />
          <div className="mt-1 flex justify-between text-[11px] text-zinc-500">
            {series.map((d) => (
              <span key={d.date}>{d.date.slice(5)}</span>
            ))}
          </div>
        </div>
        <div className="card-elevated rounded-2xl p-4">
          <h3 className="mb-2 text-sm font-semibold text-zinc-600 dark:text-zinc-300">Répartition par type (F vendus)</h3>
          <TypeBars values={dist} />
        </div>
      </section>
    </div>
  );
}

