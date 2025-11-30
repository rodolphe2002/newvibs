import Image from "next/image";
import Link from "next/link";
import TicketSelector from "./TicketSelector";

export const metadata = {
  title: "Billetterie – New Vib's Piscine Party | 27 Décembre 2025",
  description:
    "Choisissez vos tickets pour la Piscine Party New Vib's à Buyo : Solo, Couple et VIP. 27 décembre 2025, 18h00 GMT, Centre Culturel Buyo.",
  alternates: {
    canonical: "/ticket",
  },
};

export default function TicketPage() {
  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-8">
      <div className="mb-4">
        <Link href="/" className="btn-outline-accent">
          ← Retour
        </Link>
      </div>
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <section className="overflow-hidden rounded-2xl card-elevated">
          <div className="relative h-64 w-full">
            <Image
              src="/img/CENTRE CULTUREL BUYO.png"
              alt="Affiche de la Piscine Party New Vib's à Buyo"
              fill
              className="object-cover"
              priority
            />
          </div>
          <div className="flex flex-col gap-3 p-4">
            <h1 className="text-2xl font-extrabold">New Vib's – Piscine Party Buyo</h1>
            <div className="grid grid-cols-1 gap-2 text-base text-zinc-700 dark:text-zinc-300">
              <div>
                <span className="font-semibold">Date</span>: 27 décembre 2025
              </div>
              <div>
                <span className="font-semibold">Heure</span>: 18h00 GMT
              </div>
              <div>
                <span className="font-semibold">Lieu</span>: Centre Culturel Buyo
              </div>
              <div>
                <span className="font-semibold">Prix</span>: à partir de 2000 F
              </div>
            </div>
          </div>
        </section>

        <section className="rounded-2xl card-elevated p-4">
          <h2 className="mb-2 text-xl font-bold">Choisissez vos tickets</h2>
          <p className="mb-4 text-base text-zinc-600 dark:text-zinc-400">
            Sélectionnez la quantité par catégorie.
          </p>
          <TicketSelector />
        </section>
      </div>
    </div>
  );
}
