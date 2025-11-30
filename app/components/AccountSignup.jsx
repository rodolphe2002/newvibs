"use client";

import { useState } from "react";

export default function AccountSignup() {
  const [open, setOpen] = useState(false);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [errors, setErrors] = useState({ name: "", email: "", password: "", confirm: "" });

  const validate = () => {
    const next = { name: "", email: "", password: "", confirm: "" };
    if (!fullName.trim()) next.name = "Nom requis";
    const mailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    if (!mailOk) next.email = "Email invalide";
    if (password.length < 6) next.password = "6 caractères minimum";
    if (confirm !== password) next.confirm = "Les mots de passe ne correspondent pas";
    setErrors(next);
    return !next.name && !next.email && !next.password && !next.confirm;
  };

  return (
    <>
      <button
        aria-label="Compte"
        className="flex h-9 w-9 items-center justify-center rounded-full border border-zinc-300 text-sm dark:border-zinc-700"
        onClick={() => setOpen(true)}
      >
        <span className="text-lg">👤</span>
      </button>

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/60" onClick={() => setOpen(false)} />
          <div className="relative z-10 w-full max-w-md overflow-hidden rounded-2xl card-elevated p-5">
            <div className="mb-3 text-center">
              <h3 className="text-xl font-extrabold text-accent">Rejoignez-nous</h3>
              <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">Créez un compte pour réserver vos billets plus rapidement.</p>
            </div>
            <form
              className="flex flex-col gap-3"
              onSubmit={(e) => {
                e.preventDefault();
                if (!validate()) return;
                // TODO: intégrer l'API d'inscription si nécessaire
                setOpen(false);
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
                <label className="mb-1 block text-sm font-medium">Email</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="exemple@mail.com"
                  className="w-full rounded-lg border border-zinc-300 bg-transparent px-3 py-2 text-sm outline-none focus:border-accent dark:border-zinc-700"
                />
                {errors.email ? <p className="mt-1 text-xs text-red-600">{errors.email}</p> : null}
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
              <button type="submit" className="buy-btn buy-btn--full">
                Créer mon compte
              </button>
              <p className="text-center text-xs text-zinc-600 dark:text-zinc-400">
                Déjà membre ? <a href="#" className="text-accent font-semibold">Se connecter</a>
              </p>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
