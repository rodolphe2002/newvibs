"use client";

import { useEffect, useMemo, useState } from "react";
import { apiFetch } from "../lib/apiClient";

const CATEGORIES = [
  {
    id: "solo",
    name: "Ticket Solo",
    description: "Entrée pour 1 personne.",
    price: 2000,
  },
  {
    id: "couple",
    name: "Ticket Couple",
    description: "Entrée pour 2 personnes.",
    price: 3500,
  },
  {
    id: "vip",
    name: "Ticket VIP",
    description: "Accès zone VIP + avantages.",
    price: 8000,
  },
];

export default function TicketSelector() {
  const [quantities, setQuantities] = useState({ solo: 0, couple: 0, vip: 0 });
  const [showModal, setShowModal] = useState(false);
  const [profile, setProfile] = useState(null);
  const [errors, setErrors] = useState({ name: "", whatsapp: "" });
  const [confirmed, setConfirmed] = useState(false);
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState("");

  // Load logged-in user profile from localStorage
  useEffect(() => {
    try {
      const raw = localStorage.getItem("userProfile");
      if (raw) setProfile(JSON.parse(raw));
    } catch {}
  }, []);

  const total = useMemo(() => {
    return CATEGORIES.reduce((sum, c) => sum + c.price * (quantities[c.id] || 0), 0);
  }, [quantities]);

  const updateQty = (id, next) => {
    const safe = Math.max(0, Math.trunc(Number(next) || 0));
    setQuantities((q) => ({ ...q, [id]: safe }));
  };

  return (
    <div className="flex flex-col gap-4">
      {CATEGORIES.map((c) => (
        <div
          key={c.id}
          className="flex items-center justify-between gap-4 rounded-xl border border-zinc-200 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-950"
        >
          <div className="flex min-w-0 flex-col">
            <h3 className="truncate text-sm font-semibold">{c.name}</h3>
            <p className="text-xs text-zinc-600 dark:text-zinc-400">{c.description}</p>
            <p className="mt-1 text-sm font-medium">{c.price.toLocaleString()} F</p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              aria-label={`Diminuer ${c.name}`}
              onClick={() => updateQty(c.id, (quantities[c.id] || 0) - 1)}
              className="flex h-8 w-8 items-center justify-center rounded-full border border-zinc-300 text-lg leading-none dark:border-zinc-700"
            >
              −
            </button>
            <input
              type="number"
              inputMode="numeric"
              min={0}
              step={1}
              value={quantities[c.id] || 0}
              onChange={(e) => updateQty(c.id, e.target.value)}
              className="w-16 rounded-md border border-zinc-300 bg-transparent p-1 text-center text-sm outline-none dark:border-zinc-700"
            />
            <button
              type="button"
              aria-label={`Augmenter ${c.name}`}
              onClick={() => updateQty(c.id, (quantities[c.id] || 0) + 1)}
              className="flex h-8 w-8 items-center justify-center rounded-full border border-zinc-300 text-lg leading-none dark:border-zinc-700"
            >
              +
            </button>
          </div>
        </div>
      ))}

      <div className="mt-2 flex items-center justify-between border-t border-dashed border-zinc-300 pt-3 dark:border-zinc-700">
        <span className="text-sm font-medium">Sous-total</span>
        <span className="text-base font-semibold">{total.toLocaleString()} F</span>
      </div>

      <button
        type="button"
        disabled={total === 0}
        onClick={() => setShowModal(true)}
        className="mt-1 w-full next-btn"
        aria-label="Continuer"
      >
        <span>Continuer</span>
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 66 43" aria-hidden="true" focusable="false">
          <polygon points="39.58,4.46 44.11,0 66,21.5 44.11,43 39.58,38.54 56.94,21.5" />
          <polygon points="19.79,4.46 24.32,0 46.21,21.5 24.32,43 19.79,38.54 37.15,21.5" />
          <polygon points="0,4.46 4.53,0 26.42,21.5 4.53,43 0,38.54 17.36,21.5" />
        </svg>
      </button>

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/60" onClick={() => setShowModal(false)} />
          <div className="relative z-10 w-full max-w-md overflow-hidden rounded-2xl border border-zinc-200 bg-white p-5 shadow-xl dark:border-zinc-800 dark:bg-zinc-950">
            {!confirmed ? (
              <>
                <h3 className="text-lg font-semibold">Finaliser l'achat</h3>
                {!profile ? (
                  <p className="mt-1 text-sm text-red-600">
                    Vous devez créer un compte et vous connecter avant d'acheter un ticket.
                    <span className="block mt-2 text-zinc-600 dark:text-zinc-400">Veuillez vous <a href="/login" className="text-accent font-semibold">connecter</a> ou vous <a href="/signup" className="text-accent font-semibold">inscrire</a>.</span>
                  </p>
                ) : (
                  <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
                    Votre achat sera lié à votre compte.
                  </p>
                )}
                <form
                  className="mt-4 flex flex-col gap-3"
                  onSubmit={(e) => {
                    e.preventDefault();
                    setApiError("");
                    if (!profile?.whatsapp) {
                      setErrors({ name: "", whatsapp: "Connexion requise" });
                      return;
                    }

                    const items = CATEGORIES.map((c) => ({ category: c.id, qty: quantities[c.id] || 0 }))
                      .filter((it) => it.qty > 0);
                    if (items.length === 0) {
                      setApiError("Aucun ticket sélectionné");
                      return;
                    }

                    setLoading(true);
                    apiFetch("/api/purchase", {
                      method: "POST",
                      body: JSON.stringify({ whatsapp: profile.whatsapp, items }),
                    })
                      .then(async (r) => {
                        if (!r.ok) {
                          const data = await r.json().catch(() => ({}));
                          throw new Error(data?.message || "Une erreur est survenue");
                        }
                        return r.json();
                      })
                      .then(() => setConfirmed(true))
                      .catch((err) => setApiError(err.message))
                      .finally(() => setLoading(false));
                  }}
                >
                  {profile ? (
                    <div className="rounded-lg border border-zinc-200 p-3 text-sm dark:border-zinc-800">
                      <div><span className="text-zinc-500">Compte:</span> <span className="font-semibold">{profile.fullName}</span></div>
                      <div className="mt-1"><span className="text-zinc-500">WhatsApp:</span> <span className="font-semibold">{profile.whatsapp}</span></div>
                    </div>
                  ) : null}
                  <div className="mt-1 flex items-center justify-between">
                    <span className="text-sm">Total</span>
                    <span className="text-base font-semibold">{total.toLocaleString()} F</span>
                  </div>
                  {apiError ? <p className="text-xs text-red-600">{apiError}</p> : null}
                  <div className="mt-2 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setShowModal(false)}
                      className="inline-flex flex-1 items-center justify-center rounded-full border border-zinc-300 px-5 py-2 text-sm font-medium text-zinc-900 hover:bg-zinc-100 dark:border-zinc-700 dark:text-white dark:hover:bg-zinc-800"
                    >
                      Annuler
                    </button>
                    <button
                      type="submit"
                      disabled={loading || !profile}
                      className="inline-flex flex-1 items-center justify-center rounded-full bg-zinc-900 px-5 py-2 text-sm font-medium text-white hover:bg-zinc-800 disabled:opacity-70 dark:bg-white dark:text-black dark:hover:bg-zinc-200"
                    >
                      {loading ? "En cours..." : (!profile ? "Connexion requise" : "Valider l'achat")}
                    </button>
                  </div>
                </form>
              </>
            ) : (
              <div className="flex flex-col items-center gap-3 text-center">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-green-600 text-white">✓</div>
                <h3 className="text-lg font-semibold">Achat confirmé</h3>
                <p className="text-sm text-zinc-600 dark:text-zinc-400">
                  Merci {profile?.fullName}. Votre procédure d’achat de ticket est en cours. Vous recevrez un message sur WhatsApp au {profile?.whatsapp} de la part de l’équipe NEW VIB’S pour finaliser votre commande.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setShowModal(false);
                    setConfirmed(false);
                    setErrors({ name: "", whatsapp: "" });
                  }}
                  className="mt-2 inline-flex items-center justify-center rounded-full bg-zinc-900 px-5 py-2 text-sm font-medium text-white hover:bg-zinc-800 dark:bg-white dark:text-black dark:hover:bg-zinc-200"
                >
                  Fermer
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
