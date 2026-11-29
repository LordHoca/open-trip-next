"use client";

import { useEffect, useRef, useState, type MouseEvent } from "react";
import { FavoriteButton } from "./Favorites";
import SuiteMedia from "./SuiteMedia";
import { RFA_SEPA as D } from "@/data/sepa";
import type { SepaPackage, SepaVilla } from "@/data/types";
import { rp, waLink } from "@/lib/assets";

function Rundown({ pkg }: { pkg: SepaPackage }) {
  return (
    <>
      {pkg.rundown.map((d) => (
        <div className="sp-day" key={d.day}>
          <h4>{d.day}</h4>
          <ul>
            {d.items.map(([time, text], i) => (
              <li key={i}>
                <b>{time}</b>
                <span>{text}</span>
              </li>
            ))}
          </ul>
        </div>
      ))}
      <p className="sp-note">{D.rundownNote}</p>
    </>
  );
}

function PackageDetails({ pkg, villa }: { pkg: SepaPackage; villa: SepaVilla }) {
  const detail = villa.packageDetails?.[pkg.id];
  if (!detail) return null;
  const caption = detail.rateCaption || `Harga paket ${pkg.label} per orang`;
  const prefix = detail.ratePrefix === undefined ? "Mulai " : detail.ratePrefix;
  return (
    <>
      <div className="sp-rates-wrap">
        <table className="sp-rates">
          <caption>{caption}</caption>
          <thead>
            <tr>
              <th scope="col">Kategori</th>
              <th scope="col">Weekday</th>
              <th scope="col">Weekend</th>
            </tr>
          </thead>
          <tbody>
            {detail.rates.map((rate) => {
              const unit = rate.unit ? ` ${rate.unit}` : "";
              return (
                <tr key={rate.guest}>
                  <th scope="row">{rate.guest}</th>
                  <td>{prefix}{rp(rate.weekday)}{unit}</td>
                  <td>{prefix}{rp(rate.weekend)}{unit}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className="sp-note">{detail.note}</p>
      <h3>Termasuk dalam paket</h3>
      <ul className="sp-list">
        {detail.includes.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </>
  );
}

function VillaDetail({ pkg, villaKey }: { pkg: SepaPackage; villaKey: string }) {
  const v = D.villas[villaKey];
  const price = v.prices[pkg.id];
  const label = pkg.id === "2d1n" ? "Mulai " : "";
  const msg = `Halo RFA, saya ingin booking Pulau Sepa paket ${pkg.label} - ${v.name}.`;
  return (
    <div className="sp-detail" id="spDetail">
      <p className="sp-price">{label}{rp(price)} <small>{v.unit ?? ""}</small></p>
      <p className="sp-note" style={{ margin: 0 }}>{v.name} · paket {pkg.label}</p>
      <h3>Informasi kamar</h3>
      <dl className="sp-info">
        {v.info.map(([k, val]) => (
          <div key={k}>
            <dt>{k}</dt>
            <dd>{val}</dd>
          </div>
        ))}
      </dl>
      <PackageDetails pkg={pkg} villa={v} />
      <h3>Fasilitas kamar</h3>
      {v.features.length ? (
        <ul className="sp-list">
          {v.features.map((f) => (
            <li key={f}>{f}</li>
          ))}
        </ul>
      ) : (
        <p className="sp-note">Detail fasilitas kamar dikonfirmasi oleh admin RFA saat pemesanan.</p>
      )}
      <h3>Rundown {pkg.label}</h3>
      <Rundown pkg={pkg} />
      <a className="btn btn--dark sp-cta" target="_blank" rel="noopener noreferrer" href={waLink(D.wa, msg)}>
        Pesan via WhatsApp
      </a>
    </div>
  );
}

interface VillaCardProps {
  pkg: SepaPackage;
  villaKey: string;
  open: boolean;
  onToggle: (key: string) => void;
}

function VillaCard({ pkg, villaKey, open, onToggle }: VillaCardProps) {
  const v = D.villas[villaKey];
  const capacity = v.info.find((r) => r[0] === "Kapasitas minimal");
  const price = v.prices[pkg.id];
  const label = pkg.id === "2d1n" ? "Mulai " : "";
  const msg = `Halo RFA, saya ingin booking Pulau Sepa paket ${pkg.label} - ${v.name}.`;

  // Klik di area kartu (bukan tombol/tautan) membuka atau menutup detail.
  function onCardClick(e: MouseEvent<HTMLElement>) {
    if ((e.target as Element).closest('a, button, input, select, textarea, [contenteditable="true"]')) return;
    onToggle(villaKey);
  }

  const badges = (
    <>
      <FavoriteButton favKey={"villa:" + villaKey} name={v.name} />
      {capacity && <span className="sp-suite-badge">Min. {capacity[1]}</span>}
    </>
  );

  return (
    <article className={"sp-villa sp-villa--carousel" + (open ? " is-active" : "")} data-villa-card={villaKey} onClick={onCardClick}>
      <div className="sp-suite-frame">
        <SuiteMedia images={v.images} title={v.name} badges={badges} dots />
        <div className="sp-suite-caption">
          <h3>{v.name}</h3>
          {capacity && (
            <p>
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <circle cx="12" cy="8" r="4" />
                <path d="M4 21v-2a8 8 0 0 1 16 0v2" />
              </svg>
              <span>Kapasitas minimal {capacity[1]}</span>
            </p>
          )}
        </div>
        <div className="sp-suite-booking">
          <strong>{label}{rp(price)}</strong>
          <a className="btn btn--dark" target="_blank" rel="noopener noreferrer" href={waLink(D.wa, msg)}>Pesan</a>
        </div>
        <button
          type="button"
          className="sp-villa-detail-toggle"
          data-villa={villaKey}
          aria-expanded={open}
          aria-label={(open ? "Tutup detail " : "Lihat detail ") + v.name}
          aria-controls={open ? "spDetail" : undefined}
          onClick={() => onToggle(villaKey)}
        >
          {open ? "Tutup detail" : "Lihat detail"}
        </button>
      </div>
    </article>
  );
}

/** Tab paket (One Day / 2D1N / 3D2N), kartu villa, dan detail yang terbuka saat villa dipilih. */
export default function SepaPackages() {
  const [pkgId, setPkgId] = useState(D.packages[0].id);
  const [villa, setVilla] = useState<string | null>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const tabsRef = useRef<HTMLDivElement>(null);
  const pending = useRef<{ tab?: string; villa?: string } | null>(null);

  const pkg = D.packages.find((p) => p.id === pkgId) ?? D.packages[0];

  function selectPackage(id: string) {
    pending.current = { tab: id };
    setPkgId(id);
    setVilla(null);
  }

  function toggleVilla(key: string) {
    if (!pkg.villas || !pkg.villas.includes(key)) return;
    pending.current = { villa: key };
    setVilla((cur) => (cur === key ? null : key));
  }

  /* fokus dan scroll setelah tampilan berubah, seperti perilaku halaman lama */
  useEffect(() => {
    const p = pending.current;
    if (!p) return;
    pending.current = null;
    if (p.tab) {
      tabsRef.current?.querySelector<HTMLElement>(`[data-pkg="${p.tab}"]`)?.focus({ preventScroll: true });
    } else if (p.villa) {
      panelRef.current?.querySelector<HTMLElement>(`button[data-villa="${p.villa}"]`)?.focus({ preventScroll: true });
      document.getElementById("spDetail")?.scrollIntoView({
        behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
        block: "nearest"
      });
    }
  }, [pkgId, villa]);

  return (
    <section className="sp-sec" id="spPackages" aria-labelledby="spPkgTitle">
      <p className="eyebrow">Packages</p>
      <h2 id="spPkgTitle">Paket Pulau Sepa</h2>
      <p className="sp-lead">
        Klik kartu villa untuk membuka atau menutup detail paket. Geser foto untuk melihat galeri, dan klik ikon love untuk menandai favorit.
      </p>

      <div className="sp-tabs" id="spTabs" role="tablist" ref={tabsRef}>
        {D.packages.map((p) => (
          <button
            key={p.id}
            type="button"
            className={"sp-tab" + (p.id === pkg.id ? " is-active" : "")}
            data-pkg={p.id}
            onClick={() => selectPackage(p.id)}
          >
            {p.label}
          </button>
        ))}
      </div>

      <div className="sp-panel" id="spPanel" ref={panelRef}>
        {!pkg.villas ? (
          <>
            <p className="sp-price">Mulai {rp(pkg.price ?? 0)} <small>{pkg.unit}</small></p>
            <h3>Termasuk</h3>
            <ul className="sp-list">
              {pkg.includes?.map((i) => (
                <li key={i}>{i}</li>
              ))}
            </ul>
            <h3>Rundown One Day Trip</h3>
            <Rundown pkg={pkg} />
            <a
              className="btn btn--dark sp-cta"
              target="_blank"
              rel="noopener noreferrer"
              href={waLink(D.wa, "Halo RFA, saya ingin booking Pulau Sepa paket One Day Trip.")}
            >
              Pesan via WhatsApp
            </a>
          </>
        ) : (
          <>
            <h3 style={{ marginTop: 0 }}>Pilihan Villa</h3>
            <div className={`sp-villas is-${pkg.villas.length}`}>
              {pkg.villas.map((k) => (
                <VillaCard key={`${pkg.id}-${k}`} pkg={pkg} villaKey={k} open={villa === k} onToggle={toggleVilla} />
              ))}
            </div>
            <div id="spDetailSlot">{villa && <VillaDetail pkg={pkg} villaKey={villa} />}</div>
          </>
        )}
      </div>
    </section>
  );
}
