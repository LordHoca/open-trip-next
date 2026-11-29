"use client";

import { useEffect, type RefObject } from "react";
import { usePathname } from "next/navigation";

/** Nama event untuk meminta navbar menghitung ulang kontras (mis. setelah foto hero berganti). */
export const NAV_CONTRAST_EVENT = "rfa-nav-contrast";

interface Sample {
  src: string;
  pixels: Uint8ClampedArray | null;
}

/**
 * Menentukan warna teks navbar (terang/gelap) berdasarkan foto atau warna di belakang tiap label.
 * Logikanya dipindahkan dari nav.js lama.
 */
export function useNavContrast(navbarRef: RefObject<HTMLElement | null>) {
  const pathname = usePathname();

  useEffect(() => {
    const navbar = navbarRef.current;
    if (!navbar) return;
    const bar = navbar;

    const mobileMenu = matchMedia("(max-width: 900px)");
    const samples = new WeakMap<HTMLImageElement, Sample>();
    let frame = 0;

    function photoBrightness(image: HTMLImageElement, x: number, y: number): number | null {
      if (!image.complete || !image.naturalWidth) return null;
      let sample = samples.get(image);
      if (!sample || sample.src !== image.currentSrc) {
        const canvas = document.createElement("canvas");
        canvas.width = canvas.height = 24;
        const ctx = canvas.getContext("2d", { willReadFrequently: true });
        sample = { src: image.currentSrc, pixels: null };
        try {
          ctx?.drawImage(image, 0, 0, 24, 24);
          sample.pixels = ctx ? ctx.getImageData(0, 0, 24, 24).data : null;
        } catch {
          /* beberapa browser membatasi pembacaan canvas */
        }
        samples.set(image, sample);
      }
      const box = image.getBoundingClientRect();
      if (!box.width || !box.height) return null;
      const fit = getComputedStyle(image).objectFit === "contain" ? Math.min : Math.max;
      const scale = fit(box.width / image.naturalWidth, box.height / image.naturalHeight);
      const offsetX = x - box.left - box.width / 2;
      const offsetY = y - box.top - box.height / 2;
      let u = 0.5 + offsetX / (scale * image.naturalWidth);
      let v = 0.5 + offsetY / (scale * image.naturalHeight);
      if (u < 0 || u >= 1 || v < 0 || v >= 1) {
        // Banner lebar mengisi sisi kosong dengan foto yang sama (blur).
        if (!image.closest(".ip-hero__media") || x < box.left || x >= box.right || y < box.top || y >= box.bottom) return null;
        const cover = Math.max(box.width / image.naturalWidth, box.height / image.naturalHeight);
        u = 0.5 + offsetX / (cover * image.naturalWidth);
        v = 0.5 + offsetY / (cover * image.naturalHeight);
      }
      if (!sample.pixels) return 110;
      const i = 4 * (Math.floor(v * 24) * 24 + Math.floor(u * 24));
      let value = 0.299 * sample.pixels[i] + 0.587 * sample.pixels[i + 1] + 0.114 * sample.pixels[i + 2];
      // Banner dan kartu destinasi punya lapisan gelap di atas foto.
      if (image.closest(".hero, .ip-hero")) value *= 0.8 - 0.5 * v;
      if (image.closest(".cta-banner")) value *= 0.12 + 0.55 * u;
      if (image.closest(".dest-card")) value *= 1 - 0.75 * Math.max(0, 2 * v - 1);
      return value;
    }

    function backdropAt(x: number, y: number): "dark" | "light" {
      for (const layer of document.elementsFromPoint(x, y)) {
        if (bar.contains(layer)) continue;
        const image = layer.matches("img")
          ? (layer as HTMLImageElement)
          : layer.matches(".ip-hero, .dest-card, .orbit-card")
            ? layer.querySelector("img")
            : null;
        if (image && !image.matches(".hero__media img:not(.is-active)")) {
          const brightness = photoBrightness(image, x, y);
          if (brightness !== null) return brightness < 129 ? "dark" : "light";
        }
        const rgb = getComputedStyle(layer).backgroundColor.match(/[\d.]+/g);
        if (rgb && (rgb[3] === undefined || Number(rgb[3]) >= 0.5)) {
          return 0.299 * Number(rgb[0]) + 0.587 * Number(rgb[1]) + 0.114 * Number(rgb[2]) < 129 ? "dark" : "light";
        }
      }
      return document.documentElement.dataset.theme === "dark" ? "dark" : "light";
    }

    function schedule() {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        const rect = bar.getBoundingClientRect();
        const photos = document.querySelectorAll(".ip-hero__media, .hero__media, .dest-card, .sp-ph");
        const overPhoto = Array.from(photos).some((photo) => {
          const r = photo.getBoundingClientRect();
          return r.bottom > rect.top && r.top < rect.bottom && r.height > 0;
        });
        bar.classList.toggle("has-backdrop-blur", !overPhoto);
        const labels = bar.querySelectorAll<HTMLElement>(".brand__mark, .brand__text, .navlink, .hamburger");
        labels.forEach((label) => {
          if (mobileMenu.matches && label.matches(".navlink")) {
            label.removeAttribute("data-backdrop"); // menu mobile punya latar sendiri
            return;
          }
          const box = label.getBoundingClientRect();
          if (!box.width || !box.height) return;
          const tone = backdropAt(box.left + box.width / 2, box.top + box.height / 2);
          if (label.dataset.backdrop !== tone) label.dataset.backdrop = tone;
        });
      });
    }

    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    window.addEventListener("pageshow", schedule);
    window.addEventListener(NAV_CONTRAST_EVENT, schedule);
    document.addEventListener("load", schedule, true);
    const observer = new MutationObserver(schedule);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    schedule();

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      window.removeEventListener("pageshow", schedule);
      window.removeEventListener(NAV_CONTRAST_EVENT, schedule);
      document.removeEventListener("load", schedule, true);
      observer.disconnect();
    };
  }, [navbarRef, pathname]);
}
