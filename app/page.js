import Image from "next/image";
import Link from "next/link";

export default function Home() {
  return (
    <div className="home-pattern min-h-[calc(100vh-64px)] bg-zinc-50 px-4 py-6 dark:bg-black flex justify-center">
      <div className="w-full max-w-md space-y-5">
        <section>
          <div className="rounded-3xl bg-white/85 px-4 py-4 shadow-sm backdrop-blur-sm dark:bg-zinc-900/80">
            <p className="inline-flex items-center rounded-full bg-accent/10 px-3 py-[6px] text-[11px] font-semibold uppercase tracking-[0.12em] text-accent">
              Événement à la une
            </p>
            <h1 className="mt-2 text-xl font-extrabold leading-snug tracking-tight text-zinc-900 sm:text-2xl dark:text-zinc-50">
              New Vib's – Piscine Party Buyo
            </h1>
            <p className="mt-2 text-[13px] leading-relaxed text-zinc-700 dark:text-zinc-300">
              L'événement incontournable de décembre 2025 à Buyo. Rejoignez la jeunesse de la ville pour une soirée piscine mémorable.
            </p>
          </div>
        </section>

        <article className="card-elevated overflow-hidden rounded-3xl">
          <div className="relative h-[520px] w-full md:h-[580px]">
            <Image
              src="/img/CENTRE CULTUREL BUYO.png"
              alt="Affiche de la Piscine Party New Vib's à Buyo"
              fill
              className="object-cover"
              priority
            />
            <div className="pointer-events-none absolute inset-x-0 top-0 flex justify-between px-3 pt-3 text-[11px] font-semibold text-white">
              <span className="pointer-events-auto rounded-full bg-black/50 px-3 py-1 backdrop-blur-sm">
                Places limitées
              </span>
              <span className="pointer-events-auto rounded-full bg-black/40 px-2 py-1 backdrop-blur-sm">
                +18
              </span>
            </div>
          </div>
          <div className="flex flex-col gap-4 p-4">
            <div>
              <h2 className="text-xl font-bold text-zinc-900 dark:text-zinc-50">Piscine Party</h2>
              <p className="mt-1 text-sm font-medium text-zinc-600 dark:text-zinc-300">
                Centre Culturel Buyo • 27 décembre 2025 • 18h00 GMT
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 text-sm text-zinc-700 dark:text-zinc-300">
              <div>
                <p className="text-[11px] uppercase tracking-wide text-zinc-500">Date</p>
                <p className="font-semibold">27 décembre 2025</p>
              </div>
              <div>
                <p className="text-[11px] uppercase tracking-wide text-zinc-500">Heure</p>
                <p className="font-semibold">18h00 GMT</p>
              </div>
              <div>
                <p className="text-[11px] uppercase tracking-wide text-zinc-500">Lieu</p>
                <p className="font-semibold">Centre Culturel Buyo</p>
              </div>
              <div>
                <p className="text-[11px] uppercase tracking-wide text-zinc-500">Tarif</p>
                <p className="font-semibold">À partir de 2000 F</p>
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex flex-wrap gap-2 text-[11px] font-medium text-zinc-600 dark:text-zinc-300">
                <span className="rounded-full bg-accent/10 px-3 py-1 text-accent">Ambiance pool party</span>
                <span className="rounded-full bg-zinc-100 px-3 py-1 dark:bg-zinc-800">DJ & live mix</span>
                <span className="rounded-full bg-zinc-100 px-3 py-1 dark:bg-zinc-800">Dress code : Swim</span>
              </div>
              <div className="rounded-2xl bg-zinc-50 px-3 py-2 text-xs text-zinc-700 shadow-sm dark:bg-zinc-900/60 dark:text-zinc-300">
                Une soirée open-air au bord de la piscine, lumières, danse et vibes New Vib's jusqu'au bout de la nuit.
              </div>
            </div>

            <div className="pt-1">
              <Link href="/ticket" className="buy-btn buy-btn--full" aria-label="Acheter un billet pour la Piscine Party New Vib's">
                <span>Acheter un billet</span>
                <svg className="svgIcon" viewBox="0 0 576 512" aria-hidden="true" focusable="false">
                  <path d="M512 80c8.8 0 16 7.2 16 16v32H48V96c0-8.8 7.2-16 16-16H512zm16 144V416c0 8.8-7.2 16-16 16H64c-8.8 0-16-7.2-16-16V224H528zM64 32C28.7 32 0 60.7 0 96V416c0 35.3 28.7 64 64 64H512c35.3 0 64-28.7 64-64V96c0-35.3-28.7-64-64-64H64zm56 304c-13.3 0-24 10.7-24 24s10.7 24 24 24h48c13.3 0 24-10.7 24-24s-10.7-24-24-24H120zm128 0c-13.3 0-24 10.7-24 24s10.7 24 24 24H360c13.3 0 24-10.7 24-24s-10.7-24-24-24H248z" />
                </svg>
              </Link>
            </div>
          </div>
        </article>
      </div>
    </div>
  );
}
