"use client";

import { useState } from "react";
import Link from "next/link";

export default function SignupPage() {
  const [fullName, setFullName] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [errors, setErrors] = useState({ name: "", whatsapp: "", password: "", confirm: "" });
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState("");

  const validate = () => {
    const next = { name: "", whatsapp: "", password: "", confirm: "" };
    if (!fullName.trim()) next.name = "Nom requis";
    const digits = whatsapp.replace(/\D+/g, "");
    if (digits.length < 8) next.whatsapp = "Numéro WhatsApp invalide";
    if (password.length < 6) next.password = "6 caractères minimum";
    if (confirm !== password) next.confirm = "Les mots de passe ne correspondent pas";
    setErrors(next);
    return !next.name && !next.whatsapp && !next.password && !next.confirm;
  };

  return (
    <div className="mx-auto w-full max-w-md px-4 py-8">
      <div className="mb-4">
        <Link href="/" className="btn-outline-accent">← Retour</Link>
      </div>
      <div className="rounded-2xl card-elevated p-5">
        <div className="text-center">
          <h1 className="text-2xl font-extrabold text-accent">Créer un compte</h1>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
            Inscrivez-vous pour sauvegarder vos billets en toute sécurité.
          </p>
        </div>

        {!submitted ? (
          <form
            className="mt-4 flex flex-col gap-3"
            onSubmit={(e) => {
              e.preventDefault();
              setApiError("");
              if (!validate()) return;
              const API = process.env.NEXT_PUBLIC_API_BASE || "http://localhost:4000";
              setLoading(true);
              fetch(`${API}/api/auth/signup`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ fullName, whatsapp, password }),
              })
                .then(async (r) => {
                  if (!r.ok) {
                    const data = await r.json().catch(() => ({}));
                    throw new Error(data?.message || "Une erreur est survenue");
                  }
                  return r.json();
                })
                .then((data) => {
                  try {
                    const payload = data && data.whatsapp ? data : { fullName, whatsapp };
                    localStorage.setItem("userProfile", JSON.stringify({
                      id: payload.id,
                      fullName: payload.fullName,
                      whatsapp: payload.whatsapp,
                    }));
                  } catch {}
                  setSubmitted(true);
                })
                .catch((err) => setApiError(err.message))
                .finally(() => setLoading(false));
            }}
          >
            <div>
              <label className="mb-1 block text-sm font-medium">Nom complet</label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Ex: Kouadio Yao"
                className="w-full rounded-lg border border-zinc-300 bg-transparent px-3 py-2 text-sm outline-none focus:border-accent dark:border-zinc-700"
              />
              {errors.name ? <p className="mt-1 text-xs text-red-600">{errors.name}</p> : null}
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium">Numéro WhatsApp</label>
              <input
                type="tel"
                inputMode="tel"
                value={whatsapp}
                onChange={(e) => setWhatsapp(e.target.value)}
                placeholder="Ex: +225 07 00 00 00 00"
                className="w-full rounded-lg border border-zinc-300 bg-transparent px-3 py-2 text-sm outline-none focus:border-accent dark:border-zinc-700"
              />
              {errors.whatsapp ? <p className="mt-1 text-xs text-red-600">{errors.whatsapp}</p> : null}
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-sm font-medium">Mot de passe</label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="******"
                  className="w-full rounded-lg border border-zinc-300 bg-transparent px-3 py-2 text-sm outline-none focus:border-accent dark:border-zinc-700"
                />
                {errors.password ? <p className="mt-1 text-xs text-red-600">{errors.password}</p> : null}
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium">Confirmer</label>
                <input
                  type="password"
                  value={confirm}
                  onChange={(e) => setConfirm(e.target.value)}
                  placeholder="******"
                  className="w-full rounded-lg border border-zinc-300 bg-transparent px-3 py-2 text-sm outline-none focus:border-accent dark:border-zinc-700"
                />
                {errors.confirm ? <p className="mt-1 text-xs text-red-600">{errors.confirm}</p> : null}
              </div>
            </div>
            {apiError ? <p className="text-center text-xs text-red-600">{apiError}</p> : null}
            <button type="submit" className="buy-btn buy-btn--full" disabled={loading}>
              {loading ? "En cours..." : "S'inscrire"}
            </button>
            <p className="text-center text-xs text-zinc-600 dark:text-zinc-400">
              Déjà membre ? <a href="#" className="text-accent font-semibold">Se connecter</a>
            </p>
          </form>
        ) : (
          <div className="mt-4 text-center">
            <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-green-600 text-white">✓</div>
            <h2 className="text-lg font-semibold">Inscription réussie</h2>
            <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
              Merci {fullName}. Vérifiez votre email pour confirmer votre compte.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
