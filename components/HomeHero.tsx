"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { NAV_CONTRAST_EVENT } from "@/hooks/useNavContrast";
import { asset } from "@/lib/assets";

interface Slide {
  image: string;
  alt: string;
  title: string[];
  description: string[];
}

const SLIDES: Slide[] = [
  {
    image: "assets/images/home-01.png",
    alt: "Liburan di Kepulauan Seribu",
    title: ["See the beauty", "in a beautiful ways"],
    description: ["Setiap pulau punya keindahan dan ceritanya sendiri.", "Bersama RFA, nikmati perjalanan privat yang lebih mudah, menyenangkan, dan penuh kenangan."]
  },
  {
    image: "assets/images/home-02.png",
    alt: "Perjalanan menyusuri hutan mangrove Kepulauan Seribu",
    title: ["Setiap Momen", "Punya Cerita."],
    description: ["Lihat berbagai keseruan perjalanan bersama RFA.", "Dari indahnya pemandangan laut hingga momen sederhana yang selalu ingin dikenang."]
  },
  {
    image: "assets/images/home-03.png",
    alt: "Menikmati matahari terbenam di Kepulauan Seribu",
    title: ["Liburan Sesukamu,", "Cerita Milikmu."],
    description: ["Punya rencana liburan sendiri? Tentukan destinasi, tanggal, dan aktivitas yang kamu inginkan.", "RFA siap membantu mewujudkan perjalanan versimu"]
  },
  {
    image: "assets/images/home-04.jpg",
    alt: "Keseruan perjalanan bersama RFA di pantai",
    title: ["Sunset, Sea,", "and Endless Memories."],
    description: ["Nikmati hangatnya matahari yang perlahan tenggelam di balik lautan.", "Karena terkadang, momen paling sederhana justru menjadi kenangan yang paling sulit dilupakan."]
  }
];

function Lines({ lines }: { lines: string[] }) {
  return (
    <>
      {lines.map((line, i) => (
        <span key={i}>
          {i > 0 && <br />}
          {line}
        </span>
      ))}
    </>
  );
}

/** Banner utama halaman depan: foto bergantian setiap 5 detik (dua lapis agar transisinya halus). */
export default function HomeHero() {
  const [text, setText] = useState(0); // slide yang teksnya tampil
  const [layers, setLayers] = useState({ a: 0, b: 0, front: "a" as "a" | "b" });
  const activeRef = useRef(0);
  const requestRef = useRef(0);
  const frontRef = useRef<"a" | "b">("a");
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const show = useCallback((index: number) => {
    activeRef.current = index;
    const request = ++requestRef.current;
    const preload = new Image();
    preload.onload = () => {
      if (request !== requestRef.current) return;
      const next = frontRef.current === "a" ? "b" : "a";
      frontRef.current = next;
      setText(index);
      setLayers((l) => (next === "b" ? { ...l, b: index, front: "b" } : { ...l, a: index, front: "a" }));
      requestAnimationFrame(() => window.dispatchEvent(new Event(NAV_CONTRAST_EVENT)));
    };
    preload.onerror = () => console.error(`Gagal memuat foto hero: ${SLIDES[index].image}`);
    preload.src = asset(SLIDES[index].image);
  }, []);

  const startTimer = useCallback(() => {
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = setInterval(() => show((activeRef.current + 1) % SLIDES.length), 5000);
  }, [show]);

  useEffect(() => {
    startTimer();
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      requestRef.current++;
    };
  }, [startTimer]);

  const slide = SLIDES[text];
  const a = SLIDES[layers.a];
  const b = SLIDES[layers.b];

  return (
    <section className="hero" id="home">
      <div className="hero__media">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={asset(a.image)} alt={a.alt} id="heroImage" className={layers.front === "a" ? "is-active" : undefined} />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={asset(b.image)} alt="" aria-hidden="true" id="heroImageNext" className={layers.front === "b" ? "is-active" : undefined} />
        <div className="hero__scrim" />
      </div>

      <div className="container hero__content">
        <p className="eyebrow eyebrow--light">Trip Pulau Seribu</p>
        <h1 id="heroTitle"><Lines lines={slide.title} /></h1>
        <p className="hero__desc" id="heroDescription"><Lines lines={slide.description} /></p>

        <div className="hero__cta">
          <Link href="/#private-trip" className="btn btn--light">Plan your trip</Link>
          <Link href="/#destination" className="btn btn--ghost">Explore Destination</Link>
        </div>
      </div>

      <div className="hero__dots" id="heroDots" aria-label="Pilih foto utama">
        {SLIDES.map((s, i) => (
          <button
            key={s.image}
            type="button"
            className={i === text ? "is-active" : undefined}
            aria-label={`Foto ${i + 1}`}
            aria-current={i === text ? "true" : undefined}
            onClick={() => {
              show(i);
              startTimer();
            }}
          />
        ))}
      </div>
    </section>
  );
}
