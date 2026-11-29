"use client";

import { memo, useEffect, useRef, type ReactNode } from "react";
import { goToSlide, initGallery } from "@/lib/carousel";
import { asset } from "@/lib/assets";
import type { SepaImage } from "@/data/types";

interface Props {
  images: SepaImage[];
  title: string;
  /** isi lencana di pojok foto (tombol favorit, label kapasitas) */
  badges?: ReactNode;
  /** tampilkan titik penunjuk foto di bawah galeri */
  dots?: boolean;
}

function Photo({ src, alt }: { src: string; alt: string }) {
  return (
    <div className="sp-ph">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={asset(src)} alt={alt} loading="lazy" onError={(e) => {
        e.currentTarget.parentElement?.classList.add("is-empty");
        e.currentTarget.remove();
      }} />
    </div>
  );
}

/** Foto geser (karusel) dengan lencana dan titik penunjuk. */
function SuiteMedia({ images, title, badges, dots }: Props) {
  const galleryRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const gallery = galleryRef.current;
    if (!gallery) return;
    return initGallery(gallery);
  }, []);

  // klon foto terakhir di depan dan foto pertama di belakang agar bisa berputar
  const slides = [images[images.length - 1], ...images, images[0]];

  return (
    <div className="sp-suite-media">
      <div
        className="sp-gallery"
        ref={galleryRef}
        data-slide-count={images.length}
        role="group"
        tabIndex={0}
        aria-label={`Foto ${title}, geser untuk melihat foto lainnya`}
      >
        {slides.map((image, index) => {
          const clone = index === 0 || index === slides.length - 1;
          return (
            <div
              key={index}
              className={"sp-gallery-slide" + (clone ? " is-clone" : "")}
              aria-hidden={clone ? true : undefined}
            >
              <Photo src={image.src} alt={clone ? "" : image.alt} />
            </div>
          );
        })}
      </div>
      <div className="sp-suite-badges">{badges}</div>
      {dots && (
        <div className="sp-gallery-dots" aria-label="Pilih foto">
          {images.map((_, index) => (
            <button
              key={index}
              type="button"
              className="sp-gallery-dot"
              aria-label={`Foto ${index + 1} dari ${images.length}`}
              onClick={() => galleryRef.current && goToSlide(galleryRef.current, index)}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default memo(SuiteMedia);
