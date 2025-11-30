"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function LoginPage() {
  const router = useRouter();
  const [whatsapp, setWhatsapp] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState({ whatsapp: "", password: "" });
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState("");

  const validate = () => {
    const next = { whatsapp: "", password: "" };
    const digits = whatsapp.replace(/\D+/g, "");
    if (digits.length < 8) next.whatsapp = "Numéro WhatsApp invalide";
    if (password.length < 6) next.password = "Mot de passe requis (6 caractères min)";
    setErrors(next);
    return !next.whatsapp && !next.password;
  };

  return (
    <div className="mx-auto w-full max-w-md px-4 py-8">
      <div className="rounded-2xl card-elevated p-5">
        <div className="text-center">
          <h1 className="text-2xl font-extrabold text-accent">Se connecter</h1>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
            Accédez à vos billets et à votre historique d'achats.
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
              fetch(`${API}/api/auth/login`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ whatsapp, password }),
              })
                .then(async (r) => {
                  if (!r.ok) {
                    const data = await r.json().catch(() => ({}));
                    throw new Error(data?.message || "Connexion échouée");
                  }
                  return r.json();
                })
                .then((data) => {
                  try {
                    localStorage.setItem("userProfile", JSON.stringify({ id: data.id, fullName: data.fullName, whatsapp: data.whatsapp }));
                  } catch {}
                  setSubmitted(true);
                  router.push("/profile");
                })
                .catch((err) => setApiError(err.message))
                .finally(() => setLoading(false));
            }}
          >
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
            {apiError ? <p className="text-center text-xs text-red-600">{apiError}</p> : null}
            <button type="submit" className="buy-btn buy-btn--full" disabled={loading}>{loading ? "Connexion..." : "Se connecter"}</button>
            <p className="text-center text-xs text-zinc-600 dark:text-zinc-400">
              Nouveau ? <Link href="/signup" className="text-accent font-semibold">Créer un compte</Link>
            </p>
          </form>
        ) : (
          <div className="mt-4 text-center">
            <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-green-600 text-white">✓</div>
            <h2 className="text-lg font-semibold">Connexion réussie</h2>
            <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
              Vous êtes connecté.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
