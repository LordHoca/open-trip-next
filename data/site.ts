/* site.ts — pengaturan umum situs, daftar pulau, dan nomor WhatsApp */
export const SITE_URL = "https://rfa-opentrip.vercel.app";
export const SITE_NAME = "RFA Trip Pulau Seribu";
export const WA_NUMBER = "62895611885737";
export const WA_LINK = `https://wa.me/${WA_NUMBER}`;

export interface Island {
  key: string;
  name: string;
  href: string;
  /** foto banner halaman pulau */
  hero: string;
  /** kartu di halaman utama */
  cardImage: string;
  cardAlt: string;
  cardLabel: [string, string];
}

/* urutan sama dengan menu Destination di situs lama */
export const ISLANDS: Island[] = [
  { key: "tidung", name: "Pulau Tidung", href: "/tidung", hero: "/assets/images/Pulau Tidung.png", cardImage: "/assets/images/Pulau Tidung.png", cardAlt: "Pulau Tidung & Jembatan Cinta", cardLabel: ["Pulau Tidung &", "Jembatan Cinta"] },
  { key: "pari", name: "Pulau Pari", href: "/pari", hero: "/assets/images/Pulau Pari.png", cardImage: "/assets/images/Pulau Pari.png", cardAlt: "Pulau Pari & Pasir Perawan", cardLabel: ["Pulau Pari &", "Pasir Perawan"] },
  { key: "pramuka", name: "Pulau Pramuka", href: "/pramuka", hero: "/assets/images/pulau-pramuka-v2.png", cardImage: "/assets/images/Pulau Pramuka - Penyu.png", cardAlt: "Pulau Pramuka & Konservasi Penyu", cardLabel: ["Pulau Pramuka &", "Konservasi Penyu"] },
  { key: "harapan", name: "Pulau Harapan", href: "/harapan", hero: "/assets/images/Pulau Harapan.png", cardImage: "/assets/images/Pulau Harapan.png", cardAlt: "Pulau Harapan Island Hopping", cardLabel: ["Pulau Harapan", "Island Hopping"] },
  { key: "sepa", name: "Pulau Sepa", href: "/sepa", hero: "/assets/images/Pulau Sepa.png", cardImage: "/assets/images/Pulau Sepa.png", cardAlt: "", cardLabel: ["Pulau Sepa", "Sepa Island Resort"] }
];

/* pulau yang belum dibuka */
export const SOON_ISLANDS = ["Bidadari", "Putri", "Ayer", "Pantara", "Macan"];

export const PRICE_ISLAND_KEYS = ["tidung", "pari", "pramuka", "harapan"] as const;
