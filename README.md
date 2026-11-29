# RFA Trip Pulau Seribu — Next.js

Versi Next.js (App Router + TypeScript) dari situs `LordHoca/Open-Trip`.
Tampilan, CSS, foto, harga, dan fitur dari situs HTML sebelumnya dipertahankan.

## Menjalankan
```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # build produksi
```

## Foto (WAJIB)
Folder `assets` yang sekarang ada di repo harus dipindahkan ke **`public/assets`**
(Next.js hanya menyajikan file statis dari folder `public`). Hasil akhirnya:

```
public/assets/images/Pulau Sepa.png
public/assets/images/sepa/infinity-pool/...
public/google42ca1dbef5346936.html   <- sudah ada di zip ini
```

## Deploy di Vercel
1. Hapus file lama di repo: `index.html`, `tidung.html`, `pari.html`, `pramuka.html`, `harapan.html`, `sepa.html`, folder `css/` dan `js/`.
2. Upload isi zip ini, lalu pindahkan `assets` ke `public/assets`.
3. Vercel > Settings > Build & Development: Framework Preset = **Next.js** (biasanya terdeteksi otomatis).

Alamat lama (`/tidung.html`, `/sepa.html`, dst.) otomatis dialihkan ke alamat baru (`/tidung`, `/sepa`).

## Struktur
```
app/                halaman (page.tsx = beranda, [island]/ = Tidung/Pari/Pramuka/Harapan, sepa/)
components/         Navbar, Footer, HomeHero, Gallery (orbit 360°), Collage, PriceList, Promo, sepa/…
data/               prices.ts (harga & rundown), sepa.ts (data Pulau Sepa), site.ts (daftar pulau, WA), types.ts
hooks/, lib/        kontras navbar, karusel foto Sepa, helper
styles/             style.css, pricelist.css, sepa.css, promo.css (isi sama seperti sebelumnya)
public/             file statis (+ assets/ yang kamu pindahkan)
```

## Mengedit
- Harga/rundown Tidung, Pari, Pramuka, Harapan: `data/prices.ts`
- Isi halaman Sepa (villa, harga, foto, rundown): `data/sepa.ts`
- Daftar pulau, nomor WhatsApp, pulau "Soon": `data/site.ts`
- Syarat & ketentuan bonus drone/kamera: `components/Promo.tsx`
