/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Alamat lama (tidung.html, dst.) dialihkan ke alamat baru supaya link lama & Google tetap jalan.
  async redirects() {
    return [
      { source: "/index.html", destination: "/", permanent: true },
      { source: "/tidung.html", destination: "/tidung", permanent: true },
      { source: "/pari.html", destination: "/pari", permanent: true },
      { source: "/pramuka.html", destination: "/pramuka", permanent: true },
      { source: "/harapan.html", destination: "/harapan", permanent: true },
      { source: "/sepa.html", destination: "/sepa", permanent: true }
    ];
  }
};

export default nextConfig;
