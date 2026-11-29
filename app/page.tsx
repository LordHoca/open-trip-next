import Link from "next/link";
import Collage from "@/components/Collage";
import Gallery from "@/components/Gallery";
import HomeHero from "@/components/HomeHero";
import HomeReveal from "@/components/HomeReveal";
import { ISLANDS, WA_LINK } from "@/data/site";
import { asset } from "@/lib/assets";

const FEATURES: [icon: string, label: string][] = [
  ["icon-guide.png", "Guide Berpengalaman"],
  ["icon-spot.png", "Spot Destinasi Terbaik"],
  ["icon-harga.png", "Harga Terjangkau"],
  ["icon-snorkeling.png", "Spot Snorkeling Terbaik"],
  ["icon-dokumentasi.png", "Dokumentasi Foto & Video"]
];

const FAQ: [question: string, answer: string][] = [
  ["Apa itu Private Trip?", "Private trip adalah perjalanan khusus untuk rombonganmu sendiri, tanpa digabung dengan peserta lain. Hubungi kami untuk menyesuaikan rencana perjalanan:"],
  ["Apa saja yang termasuk dalam harga paket?", "Fasilitas mengikuti paket dan destinasi yang dipilih. Hubungi tim RFA untuk memastikan rincian fasilitas sebelum memesan."],
  ["Bagaimana cara memilih tanggal keberangkatan?", "Tanggal keberangkatan dapat didiskusikan bersama tim RFA sesuai rencana perjalanan dan ketersediaan jadwal."],
  ["Apakah harga bisa berubah?", "Harga dapat menyesuaikan pilihan paket dan kebutuhan perjalanan. Konfirmasikan harga terbaru kepada tim RFA sebelum melakukan pemesanan."]
];

const CONTACTS = [
  { name: "Fajar", display: "0895-6118-85737", href: "https://wa.me/62895611885737" },
  { name: "Dian", display: "0813-1234-6748", href: "https://wa.me/6281312346748" }
];

export default function HomePage() {
  return (
    <>
      <HomeReveal />
      <HomeHero />

      {/* ============ MISSION ============ */}
      <section className="mission container" id="mission" tabIndex={-1}>
        <Collage />

        <div className="mission__text">
          <p className="eyebrow">Our Mission</p>
          <h2>Lebih dari Sekadar <em>Liburan,</em><br />Ini Tentang <em>Kenangan</em></h2>
          <p className="mission__desc">
            Kami menghubungkan Anda dengan keindahan Kepulauan Seribu secara mendalam.
            Setiap perjalanan dirancang privat untuk Anda, keluarga, atau rombongan sendiri —
            memadukan pesona alam pesisir yang asri, keseruan aktivitas bahari,<br /> dan momen-momen eksplorasi yang tak terlupakan.
          </p>

          <ul className="feature-grid">
            {FEATURES.map(([icon, label]) => (
              <li key={icon}>
                <span className="feature-ico">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={asset(`assets/images/${icon}`)} alt="" />
                </span>
                {label}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ============ DESTINATION ============ */}
      <section className="destination" id="destination">
        <div className="container">
          <p className="eyebrow">Our Destination</p>
          <h2>Perjalanan Indah Dimulai dari Sini</h2>
          <p className="section-desc">Keindahan Kepulauan Seribu di Ujung Jari Anda</p>

          <div className="dest-grid">
            {ISLANDS.map((island) => (
              <Link key={island.key} href={island.href} className={`dest-card dest-card--${island.key}`}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={asset(island.cardImage)} alt={island.cardAlt} />
                <span className="dest-card__label">
                  {island.cardLabel[0]} <br />{island.cardLabel[1]} <i aria-hidden="true">→</i>
                </span>
              </Link>
            ))}
          </div>

          <details className="dest-picker">
            <summary>Lihat selengkapnya</summary>
            <nav aria-label="Pilihan destinasi">
              {ISLANDS.map((island) => (
                <Link key={island.key} href={island.href}>{island.name}</Link>
              ))}
            </nav>
          </details>
        </div>
      </section>

      {/* ============ GALLERY ============ */}
      <Gallery />

      {/* ============ PRIVATE TRIP ============ */}
      <section className="private-trip" id="private-trip">
        <div className="container private-trip__inner">
          <p className="eyebrow">SEBELUM BERANGKAT</p>
          <h2>Ada yang ingin<br />kamu tanyakan?</h2>
          <p className="private-trip__desc">Beberapa hal penting untuk membantu kamu menyiapkan perjalanan dengan lebih nyaman.</p>

          <div className="faq-list">
            {FAQ.map(([question, answer]) => (
              <details className="faq-item" key={question}>
                <summary className="faq-item__question">{question}</summary>
                <div className="faq-item__answer">
                  <p>{answer}</p>
                </div>
              </details>
            ))}
          </div>

          <div className="contact-row" aria-label="Kontak WhatsApp untuk Private Trip">
            {CONTACTS.map((c) => (
              <a key={c.name} href={c.href} target="_blank" rel="noopener noreferrer" className="contact-card">
                <span className="contact-card__info"><strong>{c.name}</strong><span>{c.display}</span></span>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* ============ CTA BANNER ============ */}
      <section className="cta-banner container">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={asset("assets/images/footer image.jpg")} alt="" className="cta-banner__bg" />
        <div className="cta-banner__overlay" />
        <div className="cta-banner__content">
          <p className="eyebrow eyebrow--light"> Your Next Escape</p>
          <h2>Akhir pekanmu</h2>
          <h2>bisa sebiru ini.</h2>
          <p>Pilih pulau, tentukan tanggal, dan mulai rencanakan petualanganmu<br />berikutnya di Kepulauan Seribu.</p>
        </div>
        <a href={WA_LINK} className="btn btn--light cta-banner__btn">Book Your Trip <i>↗</i></a>
      </section>
    </>
  );
}
