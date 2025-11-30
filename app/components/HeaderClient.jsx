"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { apiFetch } from "../lib/apiClient";

export default function HeaderClient() {
  const [unread, setUnread] = useState(0);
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

  useEffect(() => {
    let timer;
    const load = async () => {
      if (!whatsapp) { setUnread(0); return; }
      try {
        const r = await apiFetch(`/api/notifications/count?whatsapp=${encodeURIComponent(whatsapp)}`);
        if (!r.ok) return;
        const d = await r.json();
        setUnread(Number(d?.count || 0));
      } catch {}
    };
    load();
    const onFocus = () => load();
    window.addEventListener("focus", onFocus);
    timer = window.setInterval(load, 20000);
    return () => { window.removeEventListener("focus", onFocus); if (timer) window.clearInterval(timer); };
  }, [whatsapp]);

  return (
    <header className="w-full border-b border-zinc-200 bg-white/80 backdrop-blur dark:border-zinc-800 dark:bg-black/60">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-3 py-3 md:gap-4 md:px-4 md:py-4">
        <div className="flex items-center gap-2">
          <span className="text-2xl md:text-3xl font-extrabold tracking-tight text-accent">New Vib's</span>
        </div>
        <div className="flex items-center gap-2">
          <a
            href="https://wa.me/"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="WhatsApp"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-accent text-accent hover:bg-[rgba(177,42,203,0.08)]"
          >
            <svg viewBox="0 0 32 32" width="18" height="18" fill="currentColor" aria-hidden="true" focusable="false">
              <path d="M19.11 17.18c-.26-.13-1.55-.76-1.79-.84-.24-.09-.41-.13-.59.13-.18.26-.68.84-.83 1.02-.15.18-.31.2-.57.07-.26-.13-1.07-.39-2.04-1.25-.75-.67-1.25-1.5-1.4-1.75-.15-.26-.02-.4.11-.53.11-.11.26-.29.39-.44.13-.15.17-.26.26-.44.09-.18.04-.33-.02-.46-.07-.13-.59-1.42-.81-1.95-.21-.51-.43-.44-.59-.45-.15-.01-.33-.01-.5-.01-.18 0-.46.07-.7.33-.24.26-.92.9-.92 2.2s.95 2.55 1.08 2.73c.13.18 1.86 2.84 4.5 3.98.63.27 1.12.43 1.5.55.63.2 1.2.17 1.65.1.5-.08 1.55-.63 1.77-1.24.22-.61.22-1.13.15-1.24-.06-.11-.24-.18-.5-.31z"/>
              <path d="M27.1 4.9C24.2 2 20.3.5 16.1.5 7.8.5 1.1 7.2 1.1 15.5c0 2.6.7 5.1 2 7.3L1 31l8.4-2.1c2.1 1.1 4.5 1.7 6.8 1.7h0c8.3 0 15-6.7 15-15 0-4-1.6-7.9-4.7-10.9zM16.2 28.2h0c-2.1 0-4.3-.6-6.1-1.6l-.4-.2-5 1.2 1.3-4.9-.2-.4c-1.2-2-1.8-4.2-1.8-6.5 0-7 5.7-12.7 12.7-12.7 3.4 0 6.6 1.3 9 3.7 2.4 2.4 3.7 5.6 3.7 9 0 7-5.7 12.7-12.7 12.7z"/>
            </svg>
          </a>
          <Link
            href="/notifications"
            aria-label="Notifications"
            className="relative flex h-9 w-9 items-center justify-center rounded-full border border-accent text-accent hover:bg-[rgba(177,42,203,0.08)]"
          >
            <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true" focusable="false">
              <path d="M12 22c1.1 0 2-.9 2-2h-4a2 2 0 0 0 2 2zm6-6V11c0-3.07-1.64-5.64-4.5-6.32V4a1.5 1.5 0 1 0-3 0v.68C7.64 5.36 6 7.92 6 11v5l-2 2v1h16v-1l-2-2z"/>
            </svg>
            {unread > 0 && (
              <span className="absolute -right-1 -top-1 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-red-600 px-1 text-[10px] font-bold text-white">{unread}</span>
            )}
          </Link>
          <Link
            href="/profile"
            aria-label="Créer un compte"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-accent text-accent hover:bg-[rgba(177,42,203,0.08)]"
          >
            <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true" focusable="false">
              <path d="M12 12c2.761 0 5-2.239 5-5s-2.239-5-5-5-5 2.239-5 5 2.239 5 5 5zm0 2c-3.866 0-7 3.134-7 7 0 .552.448 1 1 1h12c.552 0 1-.448 1-1 0-3.866-3.134-7-7-7z"/>
            </svg>
          </Link>
        </div>
      </div>
    </header>
  );
}
