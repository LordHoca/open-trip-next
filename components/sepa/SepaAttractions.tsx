import { FavoriteButton } from "./Favorites";
import SuiteMedia from "./SuiteMedia";
import { asset } from "@/lib/assets";
import type { SepaAttraction } from "@/data/types";

/** Kartu daya tarik Pulau Sepa: foto geser, tombol favorit, judul, dan deskripsi. */
export default function SepaAttractions({ items }: { items: SepaAttraction[] }) {
  return (
    <div className="sp-grid" id="spAttractions">
      {items.map((a) => {
        const badges = <FavoriteButton favKey={"attraction:" + a.title} name={a.title} />;
        return (
          <article className="sp-card" key={a.title}>
            {a.images && a.images.length ? (
              <SuiteMedia images={a.images} title={a.title} badges={badges} />
            ) : (
              <div className="sp-suite-media">
                <div className="sp-ph">
                  {a.img && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={asset(a.img)} alt={`${a.title} Pulau Sepa`} loading="lazy" />
                  )}
                </div>
                <div className="sp-suite-badges">{badges}</div>
              </div>
            )}
            <div className="sp-card__body">
              <h3>{a.title}</h3>
              <p>{a.text}</p>
            </div>
          </article>
        );
      })}
    </div>
  );
}
