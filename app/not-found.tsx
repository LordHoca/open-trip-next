import Link from "next/link";

export default function NotFound() {
  return (
    <main className="ip-main" style={{ paddingTop: 140, textAlign: "center" }}>
      <div className="container">
        <p className="eyebrow">404</p>
        <h1>Halaman tidak ditemukan</h1>
        <p style={{ margin: "12px 0 24px" }}>Alamat yang kamu buka tidak tersedia.</p>
        <Link href="/" className="btn btn--dark">Kembali ke beranda</Link>
      </div>
    </main>
  );
}
