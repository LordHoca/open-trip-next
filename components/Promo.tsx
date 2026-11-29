/* Promo.tsx — bonus gratis 1 drone + 1 kamera + S&K (dipakai di semua halaman pulau) */
export default function Promo() {
  return (
    <div id="promoMount">
      <section className="promo" aria-labelledby="promoTitle">
        <div className="promo__head">
          <span className="promo__badge">Bonus Gratis</span>
          <h3 id="promoTitle">Free 1 Drone + 1 Kamera di Setiap Pulau</h3>
        </div>
        <p>
          Setiap pemesanan trip bersama RFA mendapat bonus 1 drone dan 1 kamera untuk mengabadikan momen liburanmu.
          Bonus berlaku untuk 1 trip pertama di hari yang sama.
        </p>
        <details>
          <summary>Syarat &amp; Ketentuan</summary>
          <ol>
            <li>Bonus gratis 1 drone dan 1 kamera berlaku <strong>khusus untuk 1 trip pertama di hari yang sama</strong>.</li>
            <li>Trip pertama ditentukan berdasarkan urutan pemesanan pada tanggal keberangkatan yang sama. Trip berikutnya di hari itu tidak mendapat bonus.</li>
            <li>Bonus berlaku untuk seluruh pulau yang tersedia di RFA Trip Pulau Seribu, selama paket dipesan melalui RFA.</li>
            <li>Ketersediaan bonus, teknis penggunaan, dan jadwal dikonfirmasi oleh admin RFA saat pemesanan.</li>
            <li>Penggunaan drone mengikuti kondisi cuaca serta aturan area di lokasi, sehingga dapat disesuaikan demi keselamatan.</li>
            <li>RFA berhak mengubah syarat dan ketentuan sewaktu-waktu. Info terbaru ada pada admin RFA.</li>
          </ol>
        </details>
      </section>
    </div>
  );
}
