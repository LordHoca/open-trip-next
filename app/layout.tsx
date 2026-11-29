import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import CursorDrop from "@/components/CursorDrop";
import { SITE_NAME, SITE_URL } from "@/data/site";

import "../styles/style.css";
import "../styles/pricelist.css";
import "../styles/promo.css";
import "../styles/sepa.css";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: `${SITE_NAME} — Island, Made Easy`, template: `%s — ${SITE_NAME}` },
  description:
    "Trip privat ke Kepulauan Seribu bersama RFA: Pulau Tidung, Pari, Pramuka, Harapan, dan Sepa. Lihat harga paket, fasilitas, dan rundown.",
  icons: { icon: "/assets/images/profile%20web%20rfa.png" },
  openGraph: { siteName: SITE_NAME, locale: "id_ID", type: "website" }
};

export const viewport: Viewport = { width: "device-width", initialScale: 1 };

/* Atur tema (terang/gelap) sebelum halaman tampil supaya tidak berkedip. */
const themeScript = `(function(){try{var s=localStorage.getItem("rfa-theme");var t=s==="dark"||s==="light"?s:(matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light");document.documentElement.setAttribute("data-theme",t)}catch(e){}})();`;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="id" data-theme="light" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:ital,wght@0,400;0,500;0,600;0,700;0,800;1,500&family=Alex+Brush&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        {/* Navbar harus langsung di bawah <body> (dipakai selector CSS body > .navbar). */}
        <Navbar />
        {children}
        <Footer />
        <CursorDrop />
      </body>
    </html>
  );
}
