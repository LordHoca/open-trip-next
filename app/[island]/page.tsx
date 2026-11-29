import type { Metadata } from "next";
import { notFound } from "next/navigation";
import PriceList from "@/components/PriceList";
import Promo from "@/components/Promo";
import { IslandHero, IslandMore, IslandSwitch } from "@/components/IslandShell";
import { RFA_PRICES } from "@/data/prices";
import { ISLANDS, PRICE_ISLAND_KEYS } from "@/data/site";

type Params = { island: string };

export const dynamicParams = false;

export function generateStaticParams(): Params[] {
  return PRICE_ISLAND_KEYS.map((island) => ({ island }));
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { island } = await params;
  const data = RFA_PRICES[island];
  if (!data) return {};
  return {
    title: `Price List ${data.name}`,
    description: `Daftar harga paket trip ${data.name} bersama RFA: jumlah peserta, harga, dan fasilitas.`
  };
}

export default async function IslandPage({ params }: { params: Promise<Params> }) {
  const { island } = await params;
  const data = RFA_PRICES[island];
  const meta = ISLANDS.find((i) => i.key === island);
  if (!data || !meta) notFound();

  return (
    <>
      <IslandHero title={data.name} text={data.tagline} image={meta.hero} alt={data.name} />

      <main className="ip-main">
        <div className="container">
          <IslandSwitch current={island} />

          <div className="ip-head">
            <p className="eyebrow">Price List</p>
            <h2>Harga Paket {data.name}</h2>
            <p>Pilih paket di bawah ini untuk melihat harga per jumlah peserta beserta fasilitasnya.</p>
          </div>

          <PriceList islandKey={island} />
          <Promo />
          <IslandMore />
        </div>
      </main>
    </>
  );
}
