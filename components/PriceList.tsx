"use client";

import { useState } from "react";
import { RFA_PRICES } from "@/data/prices";
import type { PricePackage } from "@/data/types";
import { WA_NUMBER } from "@/data/site";
import { waLink } from "@/lib/assets";

const rupiah = (n: number) => "Rp " + Number(n).toLocaleString("id-ID");

function chipLabel(pkg: PricePackage) {
  const short = pkg.name.replace(/^\S+\s/, "");
  return `${short} · ${pkg.depart}`;
}

function PriceView({ pkg }: { pkg: PricePackage }) {
  return (
    <div className="pl-view">
      {pkg.priceNote && <p className="pl-flag">{pkg.priceNote}</p>}

      <div className="pl-board">
        <table className="pl-table">
          <thead>
            <tr>
              <th scope="col">Jumlah Peserta</th>
              <th scope="col">Harga</th>
            </tr>
          </thead>
          <tbody>
            {pkg.rows.map(([peserta, harga]) => (
              <tr key={peserta}>
                <td>{peserta}</td>
                <td className="pl-price">
                  <strong>{rupiah(harga)}</strong>
                  <small> / orang</small>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="pl-fac">
          <div className="pl-fac__head">Fasilitas</div>
          {pkg.facilities.length ? (
            <ul className="pl-fac__list">
              {pkg.facilities.map((f) => (
                <li key={f}>{f}</li>
              ))}
            </ul>
          ) : (
            <p className="pl-fac__empty">Rincian fasilitas paket ini akan dikonfirmasi oleh tim RFA saat pemesanan.</p>
          )}
        </div>
      </div>

      {pkg.extra.length > 0 && (
        <div className="pl-extra">
          <strong>Biaya di luar paket</strong>
          <ul>
            {pkg.extra.map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ul>
        </div>
      )}
      {pkg.note && <p className="pl-note">{pkg.note}</p>}
    </div>
  );
}

function RundownView({ pkg }: { pkg: PricePackage }) {
  if (!pkg.rundown?.length) {
    return (
      <div className="pl-view">
        <div className="pl-soon">
          <span className="pl-soon__badge">Soon</span>
          <h4>Rundown segera hadir</h4>
          <p>Jadwal kegiatan paket ini sedang kami siapkan. Hubungi tim RFA untuk rincian acaranya.</p>
        </div>
      </div>
    );
  }
  return (
    <div className="pl-view">
      <div className="pl-days">
        {pkg.rundown.map((d) => (
          <section className="pl-day" key={d.title}>
            <h4 className="pl-day__title">{d.title}</h4>
            <ol className="pl-timeline">
              {d.items.map(([time, text], i) => (
                <li key={i}>
                  <time>{time}</time>
                  <span>{text}</span>
                </li>
              ))}
            </ol>
          </section>
        ))}
      </div>
      {pkg.rundownNotes && pkg.rundownNotes.length > 0 && (
        <div className="pl-extra">
          <strong>Catatan</strong>
          <ul className="pl-rundown-notes">
            {pkg.rundownNotes.map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

function PackagePanel({ pkg }: { pkg: PricePackage }) {
  const [view, setView] = useState(0);
  const tabs = ["Harga & Fasilitas", "Rundown"];

  return (
    <div className="pl-panel">
      <div className="pl-panel__head">
        <h3 className="pl-panel__title">{pkg.name}</h3>
        <span className="pl-panel__meta">
          Berangkat dari <strong>{pkg.depart}</strong>
        </span>
      </div>

      {!pkg.rows.length ? (
        <div className="pl-soon">
          <span className="pl-soon__badge">Soon</span>
          <h4>Harga segera hadir</h4>
          <p>Daftar harga dan fasilitas paket {pkg.name} sedang kami siapkan. Hubungi tim RFA untuk info terbaru.</p>
          <a
            className="btn btn--dark"
            href={waLink(WA_NUMBER, `Halo RFA, saya ingin tanya harga paket ${pkg.name} (${pkg.depart}).`)}
            target="_blank"
            rel="noopener noreferrer"
          >
            Tanya harga via WhatsApp
          </a>
        </div>
      ) : (
        <>
          <div className="pl-subtabs" role="tablist">
            {tabs.map((label, i) => (
              <button
                key={label}
                type="button"
                role="tab"
                className={"pl-subtab" + (view === i ? " is-active" : "")}
                aria-selected={view === i}
                onClick={() => setView(i)}
              >
                {label}
              </button>
            ))}
          </div>
          <div className="pl-views">{view === 0 ? <PriceView pkg={pkg} /> : <RundownView pkg={pkg} />}</div>

          <div className="pl-foot">
            <p className="pl-note">*Konfirmasikan harga &amp; jadwal terbaru ke tim RFA sebelum membayar.</p>
            <a
              className="btn btn--dark"
              href={waLink(WA_NUMBER, `Halo RFA, saya tertarik dengan paket ${pkg.name} (${pkg.depart}). Mohon info jadwal & ketersediaan.`)}
              target="_blank"
              rel="noopener noreferrer"
            >
              Pesan paket ini
            </a>
          </div>
        </>
      )}
    </div>
  );
}

/** Pilihan paket (chip) + panel harga, fasilitas, dan rundown untuk satu pulau. */
export default function PriceList({ islandKey }: { islandKey: string }) {
  const island = RFA_PRICES[islandKey];
  const [selected, setSelected] = useState(0);
  if (!island) return null;

  return (
    <div id="priceMount">
      <div className="pl-chips" role="tablist">
        {island.packages.map((pkg, i) => (
          <button
            key={pkg.id}
            type="button"
            role="tab"
            className={"pl-chip" + (selected === i ? " is-active" : "")}
            aria-selected={selected === i}
            onClick={() => setSelected(i)}
          >
            {chipLabel(pkg)}
          </button>
        ))}
      </div>
      <div className="pl-body" role="tabpanel">
        {/* key: tab "Harga/Rundown" kembali ke awal saat paket diganti */}
        <PackagePanel key={island.packages[selected].id} pkg={island.packages[selected]} />
      </div>
    </div>
  );
}
