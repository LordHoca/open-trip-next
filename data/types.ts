/* types.ts — tipe data untuk price list dan halaman Pulau Sepa */

/* ---------- price list pulau (Tidung, Pari, Pramuka, Harapan) ---------- */
export interface RundownDay {
  title: string;
  items: [time: string, text: string][];
}

export interface PricePackage {
  id: string;
  name: string;
  depart: string;
  rows: [peserta: string, harga: number][];
  facilities: string[];
  extra: string[];
  note: string;
  priceNote?: string;
  rundown: RundownDay[];
  rundownNotes?: string[];
}

export interface IslandPrices {
  name: string;
  tagline: string;
  image: string;
  packages: PricePackage[];
}

/* ---------- Pulau Sepa ---------- */
export interface SepaImage {
  src: string;
  alt: string;
}

export interface SepaAttraction {
  title: string;
  text: string;
  img?: string;
  images?: SepaImage[];
}

export interface SepaRate {
  guest: string;
  weekday: number;
  weekend: number;
  unit?: string;
}

export interface SepaPackageDetail {
  rateCaption?: string;
  ratePrefix?: string;
  rates: SepaRate[];
  includes: string[];
  note: string;
}

export interface SepaVilla {
  name: string;
  img?: string;
  images: SepaImage[];
  tagline: string;
  info: [label: string, value: string][];
  features: string[];
  prices: Record<string, number>;
  unit?: string;
  packageDetails?: Record<string, SepaPackageDetail>;
}

export interface SepaRundownDay {
  day: string;
  items: [time: string, text: string][];
}

export interface SepaPackage {
  id: string;
  label: string;
  villas: string[] | null;
  price?: number;
  unit?: string;
  includes?: string[];
  rundown: SepaRundownDay[];
}

export interface SepaData {
  wa: string;
  intro: { title: string; text: string };
  attractions: SepaAttraction[];
  facilities: string[];
  facilityNote: string;
  villas: Record<string, SepaVilla>;
  packages: SepaPackage[];
  rundownNote: string;
}
