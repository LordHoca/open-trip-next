import Link from "next/link";
import { ISLANDS } from "@/data/site";

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer__grid">
        <div className="footer__brand">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/assets/images/logo-gradient.png" alt="Logo RFA" className="footer__logo" />
          <div>
            <strong>RFA TRIP PULAU SERIBU</strong>
            <small>Islands, made easy</small>
          </div>
          <p>Teman perjalanan untuk menikmati sisi lain Jakarta — lebih dekat dengan laut, alam, dan cerita baru.</p>
          <div className="footer__socials" aria-label="Instagram dan Gmail">
            <a href="https://www.instagram.com/rfa.pulauseribu/" target="_blank" rel="noopener noreferrer" className="footer__social-link" aria-label="Instagram RFA Pulau Seribu">
              <span className="footer__social-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24">
                  <rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="currentColor" strokeWidth="2" />
                  <circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" strokeWidth="2" />
                  <circle cx="17.5" cy="6.8" r="1.2" fill="currentColor" />
                </svg>
              </span>
              <span>@rfa.pulauseribu</span>
            </a>
            <a href="mailto:rfamandirisukses@gmail.com" className="footer__social-link" aria-label="Email RFA">
              <span className="footer__social-icon footer__social-icon--gmail" aria-hidden="true">
                <svg viewBox="0 0 24 24">
                  <path d="M3 7.5A2.5 2.5 0 0 1 7 5.5l5 3.8 5-3.8a2.5 2.5 0 0 1 4 2V19h-4V10l-5 3.8L7 10v9H3V7.5Z" fill="#EA4335" />
                  <path d="M3 8.2 7 11v8H3V8.2Z" fill="#4285F4" />
                  <path d="M17 11l4-2.8V19h-4v-8Z" fill="#34A853" />
                  <path d="m7 5.5 5 3.8-2.4 2L5 7.7A2.5 2.5 0 0 1 7 5.5Z" fill="#FBBC04" />
                </svg>
              </span>
              <span>rfamandirisukses@gmail.com</span>
            </a>
          </div>
        </div>

        <div className="footer__col">
          <h4>Jelajahi</h4>
          <Link href="/#private-trip">Paket Trip</Link>
          <Link href="/#mission">Kenapa RFA</Link>
          <Link href="/#gallery">Galeri Momen</Link>
          <Link href="/#private-trip">Booking</Link>
        </div>

        <div className="footer__col">
          <h4>Destinasi</h4>
          {ISLANDS.map((island) => (
            <Link key={island.key} href={island.href}>{island.name}</Link>
          ))}
        </div>

        <div className="footer__col">
          <h4>Catatan Trip</h4>
          <p>Harga mulai dari sesuai informasi paket.</p>
          <p>Jadwal &amp; fasilitas harus dikonfirmasi sebelum pembayaran.</p>
          <Link href="/#private-trip">Baca FAQ ↗</Link>
        </div>
      </div>

      <div className="footer__bottom container">
        <span>© RFA Pulau Seribu</span>
        <Link href="/#home">Kembali ke atas ↑</Link>
      </div>
      <canvas id="air" aria-hidden="true" />
    </footer>
  );
}
