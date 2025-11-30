import { Geist, Geist_Mono } from "next/font/google";
import Link from "next/link";
import HeaderClient from "./components/HeaderClient.jsx";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata = {
  metadataBase: new URL("https://new-vibs.example.com"),
  title: "New Vib's – Piscine Party Buyo | 27 Décembre 2025",
  description:
    "Billetterie officielle pour New Vib's, la Piscine Party à Buyo (Côte d'Ivoire) le 27 décembre 2025 à 18h00 GMT au Centre Culturel de Buyo. Places à partir de 2000 F.",
  keywords: [
    "New Vib's",
    "Piscine Party Buyo",
    "piscine party",
    "Buyo",
    "Côte d'Ivoire",
    "billetterie",
    "événement",
    "décembre 2025",
  ],
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    url: "https://new-vibs.example.com/",
    title: "New Vib's – Piscine Party Buyo | 27 Décembre 2025",
    description:
      "Rejoignez la Piscine Party New Vib's à Buyo, le 27 décembre 2025. Billets dès 2000 F. Centre Culturel Buyo, 18h00 GMT.",
    siteName: "New Vib's",
    images: [
      {
        url: "/img/CENTRE CULTUREL BUYO.png",
        width: 1200,
        height: 630,
        alt: "New Vib's – Piscine Party Buyo",
      },
    ],
    locale: "fr_FR",
  },
  twitter: {
    card: "summary_large_image",
    title: "New Vib's – Piscine Party Buyo | 27 Décembre 2025",
    description:
      "Billetterie officielle – Piscine Party New Vib's à Buyo. 27 décembre 2025, 18h00 GMT. Dès 2000 F.",
    images: ["/img/CENTRE CULTUREL BUYO.png"],
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="fr">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <HeaderClient />
        <main>{children}</main>
      </body>
    </html>
  );
}
