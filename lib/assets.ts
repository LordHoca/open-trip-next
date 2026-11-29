/** Mengubah path aset (mis. "assets/images/Pulau Sepa.png") menjadi URL yang aman untuk <img>. */
export function asset(path: string): string {
  return encodeURI(path.startsWith("/") ? path : `/${path}`);
}

export function rp(n: number): string {
  return "Rp" + n.toLocaleString("id-ID");
}

export function waLink(number: string, text: string): string {
  return `https://wa.me/${number}?text=${encodeURIComponent(text)}`;
}
