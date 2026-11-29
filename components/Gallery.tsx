"use client";

import { useCallback, useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import { asset } from "@/lib/assets";

const TOTAL_PHOTOS = 27;
const SOURCES = [
  ...Array.from({ length: TOTAL_PHOTOS }, (_, i) => `assets/images/gallery-${String(i + 1).padStart(2, "0")}.jpg`),
  "assets/images/footer image.jpg"
];

type Orientation = "portrait" | "landscape";

interface Photo {
  src: string;
  index: number;
  title: string;
  orientation: Orientation;
}

const lerp = (start: number, end: number, amt: number) => (1 - amt) * start + amt * end;

function loadPhoto(src: string, index: number): Promise<Photo | null> {
  return new Promise((resolve) => {
    const image = new Image();
    image.onload = () =>
      resolve({
        src,
        index,
        title: `Kenangan Bersama RFA #${index + 1}`,
        orientation: image.naturalHeight > image.naturalWidth ? "portrait" : "landscape"
      });
    image.onerror = () => resolve(null);
    image.src = asset(src);
  });
}

/* ---------------------------------------------------------------
   Orbit 360° — satu baris foto berputar, bisa diseret
   --------------------------------------------------------------- */
interface OrbitProps {
  orientation: Orientation;
  photos: Photo[];
  onOpen: (photoIndex: number) => void;
}

function Orbit({ orientation, photos, onOpen }: OrbitProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const onOpenRef = useRef(onOpen);
  onOpenRef.current = onOpen;

  /* kartu: minimal 12, maksimal 16 */
  const deck = (() => {
    if (!photos.length) return [] as Photo[];
    let d = [...photos];
    while (d.length < 12) d = d.concat(photos);
    return d.length > 16 ? d.slice(0, 16) : d;
  })();
  const deckKey = deck.map((p) => p.index).join(",");

  useEffect(() => {
    const stage = stageRef.current;
    const ring = ringRef.current;
    if (!stage || !ring || !deck.length) return;
    const stageEl = stage;
    const ringEl = ring;

    const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const count = deck.length;
    const angleStep = 360 / count;
    const cards = Array.from(ringEl.children).map((el, idx) => ({ el: el as HTMLElement, baseAngle: idx * angleStep }));

    const autoDir = orientation === "landscape" ? 1 : -1;
    const autoSpeed = reducedMotion ? 0 : 0.05 * autoDir;

    let targetRotY = 0;
    let currentRotY = 0;
    let radius = 360;
    let isDragging = false;
    let isHovered = false;
    let pointerId: number | null = null;
    let startX = 0;
    let startY = 0;
    let dragStartRotY = 0;
    let pointerAxis: "horizontal" | "vertical" | null = null;
    let movedDistance = 0;
    let raf = 0;

    function computeSafeRadius() {
      const cardWidth = ringEl.offsetWidth || (orientation === "portrait" ? 150 : 195);
      const vw = window.innerWidth;
      const gap = vw <= 519 ? 18 : vw <= 900 ? 24 : 30;
      const polygonRadius = (cardWidth + gap) / (2 * Math.sin(Math.PI / count));
      const minRadius = vw <= 519 ? 225 : 340;
      radius = Math.max(polygonRadius, minRadius);
    }

    function render() {
      if (!isDragging && !isHovered && !document.hidden) targetRotY += autoSpeed;
      currentRotY = lerp(currentRotY, targetRotY, 0.08);

      cards.forEach(({ el, baseAngle }) => {
        const netAngleDeg = ((((baseAngle + currentRotY) % 360) + 540) % 360) - 180;
        const rad = (netAngleDeg * Math.PI) / 180;
        const cosAngle = Math.cos(rad);
        const sinAngle = Math.sin(rad);

        if (cosAngle <= 0.08) {
          el.style.opacity = "0";
          el.style.visibility = "hidden";
          el.style.pointerEvents = "none";
        } else {
          // Pembulatan X dan Z mencegah blur sub-piksel di layar HP
          const x = Math.round(sinAngle * radius);
          const z = Math.round((cosAngle - 1) * radius);
          const opacity = Math.min(1, Math.pow((cosAngle - 0.08) / 0.92, 1.1));
          el.style.transform = `translate3d(${x}px, 0px, ${z}px) rotateY(${netAngleDeg.toFixed(1)}deg)`;
          el.style.opacity = opacity.toFixed(2);
          el.style.visibility = "visible";
          el.style.pointerEvents = cosAngle > 0.4 ? "auto" : "none";
          el.style.zIndex = String(Math.round(cosAngle * 100));
        }
      });
      raf = requestAnimationFrame(render);
    }

    const onEnter = (e: PointerEvent) => {
      if (e.pointerType === "mouse") isHovered = true;
    };
    const onLeave = () => {
      isHovered = false;
    };
    const onDown = (e: PointerEvent) => {
      if (e.pointerType === "mouse" && e.button !== 0) return;
      isDragging = true;
      pointerId = e.pointerId;
      startX = e.clientX;
      startY = e.clientY;
      dragStartRotY = targetRotY;
      pointerAxis = null;
      movedDistance = 0;
      if (e.pointerType === "mouse") {
        e.preventDefault();
        stageEl.setPointerCapture(e.pointerId);
      }
    };
    const onMove = (e: PointerEvent) => {
      if (!isDragging || e.pointerId !== pointerId) return;
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;
      if (!pointerAxis && Math.hypot(dx, dy) > 6) {
        pointerAxis = Math.abs(dx) >= Math.abs(dy) ? "horizontal" : "vertical";
        if (pointerAxis === "horizontal" && e.pointerType !== "mouse") stageEl.setPointerCapture(e.pointerId);
      }
      if (pointerAxis === "horizontal" || e.pointerType === "mouse") {
        movedDistance = Math.hypot(dx, dy);
        const degPerPx = 180 / Math.PI / Math.max(radius * 0.85, 180);
        targetRotY = dragStartRotY + dx * degPerPx;
      }
    };
    const finish = (e: PointerEvent) => {
      if (!isDragging || e.pointerId !== pointerId) return;
      isDragging = false;
      pointerId = null;
      pointerAxis = null;
      if (movedDistance < 8) {
        const tapped = document.elementFromPoint(e.clientX, e.clientY)?.closest<HTMLElement>(".orbit-card");
        if (tapped && tapped.dataset.photoIndex !== undefined) onOpenRef.current(Number(tapped.dataset.photoIndex));
      }
    };
    const onWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) {
        e.preventDefault();
        targetRotY -= e.deltaX * 0.16;
      }
    };

    stageEl.addEventListener("pointerenter", onEnter);
    stageEl.addEventListener("pointerleave", onLeave);
    stageEl.addEventListener("pointerdown", onDown);
    stageEl.addEventListener("pointermove", onMove);
    stageEl.addEventListener("pointerup", finish);
    stageEl.addEventListener("pointercancel", finish);
    stageEl.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("resize", computeSafeRadius);
    computeSafeRadius();
    raf = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(raf);
      stageEl.removeEventListener("pointerenter", onEnter);
      stageEl.removeEventListener("pointerleave", onLeave);
      stageEl.removeEventListener("pointerdown", onDown);
      stageEl.removeEventListener("pointermove", onMove);
      stageEl.removeEventListener("pointerup", finish);
      stageEl.removeEventListener("pointercancel", finish);
      stageEl.removeEventListener("wheel", onWheel);
      window.removeEventListener("resize", computeSafeRadius);
    };
    // deck dihitung ulang tiap render; yang penting hanya isinya (deckKey)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [deckKey, orientation]);

  const label = orientation === "portrait" ? "potret" : "lanskap";
  return (
    <div className="gallery-row" aria-label={`Galeri orbit 360 derajat ${label}`}>
      <div
        className={`orbit-stage orbit-stage--${orientation}`}
        id={`${orientation}Gallery`}
        ref={stageRef}
        tabIndex={0}
        aria-label={`Galeri foto ${label} 360 derajat, geser untuk memutar`}
      >
        <div className="orbit-ring" id={`${orientation}OrbitRing`} ref={ringRef}>
          {deck.map((photo, idx) => (
            <div className="orbit-card" key={`${photo.index}-${idx}`} data-photo-index={photo.index}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={asset(photo.src)} alt={`${photo.title} (${idx + 1})`} loading="eager" decoding="sync" draggable={false} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------
   Bagian galeri: judul, dua orbit, dan lightbox
   --------------------------------------------------------------- */
export default function Gallery() {
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [active, setActive] = useState<number | null>(null); // indeks pada `photos`
  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let cancelled = false;
    Promise.all(SOURCES.map((src, i) => loadPhoto(src, i))).then((results) => {
      if (!cancelled) setPhotos(results.filter((p): p is Photo => p !== null));
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const portrait = photos.filter((p) => p.orientation === "portrait");
  const landscape = photos.filter((p) => p.orientation === "landscape");

  const open = useCallback(
    (photoIndex: number) => {
      const idx = photos.findIndex((p) => p.index === photoIndex);
      if (cardRef.current) cardRef.current.style.transform = "none";
      setActive(idx >= 0 ? idx : 0);
    },
    [photos]
  );
  const close = useCallback(() => {
    if (cardRef.current) cardRef.current.style.transform = "none";
    setActive(null);
  }, []);
  const step = useCallback(
    (dir: number) => {
      setActive((cur) => (cur === null || !photos.length ? cur : (cur + dir + photos.length) % photos.length));
    },
    [photos.length]
  );

  /* keyboard: Esc menutup, panah menggeser */
  useEffect(() => {
    if (active === null) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") close();
      if (e.key === "ArrowLeft") step(-1);
      if (e.key === "ArrowRight") step(1);
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [active, close, step]);

  /* geser kiri/kanan pada kartu lightbox */
  const swipe = useRef({ id: null as number | null, startX: 0, deltaX: 0 });
  const item = active !== null ? photos[active] : null;

  return (
    <section className="gallery" id="gallery">
      <div className="container gallery__head">
        <p className="eyebrow">Galeri</p>
        <h2>Setiap Perjalanan Punya Cerita</h2>
        <p className="section-desc">
          Dari tawa bersama teman, keindahan laut, hingga momen menikmati senja.<br />
          Inilah potongan cerita dan kenangan yang tercipta dalam setiap perjalanan bersama RFA.
        </p>
      </div>

      <Orbit orientation="portrait" photos={portrait.length ? portrait : photos} onOpen={open} />
      <Orbit orientation="landscape" photos={landscape.length ? landscape : photos} onOpen={open} />

      {/* Pratinjau foto 3D: geser kiri/kanan untuk ganti foto, ketuk di luar untuk menutup */}
      <div
        className={"lightbox-3d" + (item ? " is-open" : "")}
        id="lightbox3D"
        aria-hidden={!item}
        role="dialog"
        aria-modal="true"
        aria-label="Pratinjau Foto 3D"
      >
        <div className="lightbox-3d__backdrop" id="lightboxBackdrop" onClick={close} />
        <div
          className="lightbox-3d__card"
          id="lightboxCard"
          ref={cardRef}
          onPointerDown={(e) => {
            swipe.current = { id: e.pointerId, startX: e.clientX, deltaX: 0 };
            e.currentTarget.classList.add("is-dragging");
            e.currentTarget.setPointerCapture(e.pointerId);
          }}
          onPointerMove={(e) => {
            if (swipe.current.id !== e.pointerId) return;
            swipe.current.deltaX = e.clientX - swipe.current.startX;
            e.currentTarget.style.transform = `translateX(${Math.round(swipe.current.deltaX * 0.45)}px)`;
          }}
          onPointerUp={endSwipe}
          onPointerCancel={endSwipe}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img id="lightboxImage" src={item ? asset(item.src) : undefined} alt={item?.title ?? ""} />
          <div className="lightbox-3d__glare" id="lightboxGlare" />
          <span className="lightbox-3d__caption" id="lightboxCaption">
            {item ? `${item.title} • Geser untuk foto lainnya` : ""}
          </span>
        </div>
      </div>
    </section>
  );

  function endSwipe(e: ReactPointerEvent<HTMLDivElement>) {
    if (swipe.current.id !== e.pointerId) return;
    const delta = swipe.current.deltaX;
    swipe.current.id = null;
    e.currentTarget.classList.remove("is-dragging");
    e.currentTarget.style.transform = "none"; // kembali ke none agar tetap tajam
    if (delta > 45) step(-1);
    else if (delta < -45) step(1);
  }
}
