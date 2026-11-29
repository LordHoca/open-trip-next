import Link from "next/link";
import type { CSSProperties } from "react";
import { ISLANDS, SOON_ISLANDS } from "@/data/site";
import { asset } from "@/lib/assets";

interface HeroProps {
  title: string;
  text: string;
  image: string;
  alt: string;
  /** tampilkan tautan "Kembali ke Destination" */
  back?: boolean;
}

/** Banner pulau: foto penuh lebar dengan judul di atasnya. */
export function IslandHero({ title, text, image, alt, back = true }: HeroProps) {
  const src = asset(image);
  return (
    <section className="ip-hero">
      <div className="ip-hero__media" style={{ "--photo-backdrop": `url("${src}")` } as CSSProperties}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={src} alt={alt} />
      </div>
      <div className="container ip-hero__inner">
        {back && <Link href="/#destination" className="ip-back">← Kembali ke Destination</Link>}
        <h1>{title}</h1>
        <p>{text}</p>
      </div>
    </section>
  );
}

/** Pilihan pindah pulau di bagian atas halaman. */
export function IslandSwitch({ current }: { current: string }) {
  return (
    <nav className="ip-switch" aria-label="Pilih pulau">
      {ISLANDS.map((island) =>
        island.key === current ? (
          <Link key={island.key} href={island.href} className="is-current" aria-current="page">{island.name}</Link>
        ) : (
          <Link key={island.key} href={island.href}>{island.name}</Link>
        )
      )}
      {SOON_ISLANDS.map((name) => (
        <span key={name}>Pulau {name} <em className="pl-tab__badge">Soon</em></span>
      ))}
    </nav>
  );
}

/** Daftar pulau yang belum dibuka. */
export function IslandMore() {
  return (
    <div className="ip-more">
      <h3>Pulau lainnya segera hadir</h3>
      <p>Kami sedang menyiapkan paket untuk pulau-pulau berikut.</p>
      <div className="ip-more__list">
        {SOON_ISLANDS.map((name) => (
          <span key={name}>Pulau {name} <em className="pl-tab__badge">Soon</em></span>
        ))}
      </div>
    </div>
  );
}
