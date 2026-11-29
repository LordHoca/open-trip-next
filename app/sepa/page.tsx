import type { Metadata } from "next";
import Promo from "@/components/Promo";
import { IslandHero, IslandMore, IslandSwitch } from "@/components/IslandShell";
import { FavoritesProvider } from "@/components/sepa/Favorites";
import SepaAttractions from "@/components/sepa/SepaAttractions";
import SepaPackages from "@/components/sepa/SepaPackages";
import { RFA_SEPA as D } from "@/data/sepa";

export const metadata: Metadata = {
  title: "Pulau Sepa — Sepa Island Resort",
  description: "Sepa Island Resort, Kepulauan Seribu: paket One Day Trip, 2D1N, dan 3D2N bersama RFA."
};

export default function SepaPage() {
  return (
    <>
      <IslandHero
        title={D.intro.title}
        text={D.intro.text}
        image="assets/images/Pulau Sepa.png"
        alt="Sepa Island Resort, Kepulauan Seribu"
        back={false}
      />

      <main className="ip-main">
        <div className="container">
          <IslandSwitch current="sepa" />

          <FavoritesProvider>
            <section className="sp-sec" aria-labelledby="spAttrTitle">
              <p className="eyebrow">attractiveness</p>
              <h2 id="spAttrTitle">Yang Spesial Di Pulau Sepa</h2>
              <p className="sp-lead">Pulau resort dengan pantai pasir putih, laut jernih, dan suasana tropis yang tenang.</p>
              <SepaAttractions items={D.attractions} />
            </section>

            <section className="sp-sec" aria-labelledby="spFacTitle">
              <p className="eyebrow">Facility</p>
              <h2 id="spFacTitle">Fasilitas Resort</h2>
              <ul className="sp-fac" id="spFacilities">
                {D.facilities.map((f) => (
                  <li key={f}>{f}</li>
                ))}
              </ul>
              <p className="sp-note" id="spFacNote">{D.facilityNote}</p>
            </section>

            <SepaPackages />
          </FavoritesProvider>

          <Promo />
          <IslandMore />
        </div>
      </main>
    </>
  );
}
