"use client";

import { useEffect } from "react";

const SELECTORS = [
  ".hero__content > *", ".hero__dots",
  ".mission__collage", ".mission__text > :not(.feature-grid)", ".feature-grid > li",
  ".destination .container > :not(.dest-grid)", ".dest-card",
  ".gallery__head > *", ".gallery-row",
  ".private-trip__inner > :not(.faq-list, .contact-row)", ".faq-item", ".contact-card",
  ".cta-banner", ".footer__grid > *", ".footer__bottom"
].join(", ");

/** Animasi muncul halus untuk bagian halaman utama yang berada di bawah layar. */
export default function HomeReveal() {
  useEffect(() => {
    if (!window.IntersectionObserver || matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        observer.unobserve(entry.target);
        if (!entry.target.matches(":focus-within")) entry.target.classList.add("home-revealed");
      }
    });

    // Bagian yang sudah terlihat saat halaman dibuka tidak dianimasikan.
    document.querySelectorAll(SELECTORS).forEach((el) => {
      if (el.getBoundingClientRect().top >= window.innerHeight) observer.observe(el);
    });

    return () => observer.disconnect();
  }, []);

  return null;
}
