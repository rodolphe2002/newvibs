"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export default function StaffLayout({ children }) {
  const pathname = usePathname();
  const router = useRouter();
  const isLogin = pathname === "/staff/login";
  const [allowed, setAllowed] = useState(isLogin);

  const tabs = [
    { href: "/staff", label: "Accueil" },
    { href: "/staff/inscrits", label: "Inscrits" },
    { href: "/staff/commandes", label: "Commandes" },
  ];

  useEffect(() => {
    try {
      const ok = typeof window !== "undefined" && localStorage.getItem("adminLogged") === "1";
      if (!ok && !isLogin) {
        setAllowed(false);
        router.replace("/staff/login");
        return;
      }
      if (ok && isLogin) {
        router.replace("/staff");
        return;
      }
      setAllowed(true);
    } catch {
      if (!isLogin) router.replace("/staff/login");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-6">
      <style>{`header{display:none !important}`}</style>
      {!isLogin && allowed && (
        <>
          <div className="mb-4 flex items-center justify-between">
            <h1 className="text-xl font-extrabold text-accent">Interface Staff</h1>
            <button
              type="button"
              onClick={() => { try { localStorage.removeItem("adminLogged"); } catch {}; router.push("/staff/login"); }}
              className="btn-outline-accent"
            >
              Déconnexion
            </button>
          </div>

          <nav className="mb-6 flex gap-2 overflow-x-auto">
            {tabs.map((t) => {
              const active = pathname === t.href;
              return (
                <Link
                  key={t.href}
                  href={t.href}
                  className={`rounded-full px-4 py-2 text-sm font-semibold border ${
                    active ? "bg-accent text-white border-accent" : "border-accent text-accent hover:bg-[rgba(177,42,203,0.08)]"
                  }`}
                >
                  {t.label}
                </Link>
              );
            })}
          </nav>
        </>
      )}

      {allowed ? children : null}
    </div>
  );
}

