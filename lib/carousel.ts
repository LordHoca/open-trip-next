/* carousel.ts — galeri foto geser tanpa ujung (loop) untuk halaman Sepa.
   Struktur: [klon foto terakhir, foto 1..n, klon foto pertama] di dalam elemen .sp-gallery.
   Dipindahkan dari sepa.js lama; semua event listener dibersihkan saat komponen dilepas. */

const AUTO_SLIDE_DELAY = 4500;

const prefersReducedMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

export function setGalleryCurrent(gallery: HTMLElement, position: number) {
  const count = Number(gallery.dataset.slideCount);
  const current = position === 0 ? count - 1 : position === count + 1 ? 0 : position - 1;
  gallery.parentElement?.querySelectorAll(".sp-gallery-dot").forEach((dot, index) => {
    dot.setAttribute("aria-current", String(index === current));
  });
  gallery.querySelectorAll(".sp-gallery-slide").forEach((slide, index) => {
    slide.classList.toggle("is-current", index === position);
  });
}

function resetGalleryClone(gallery: HTMLElement) {
  if (!gallery.clientWidth) return;
  const count = Number(gallery.dataset.slideCount);
  const position = Math.round(gallery.scrollLeft / gallery.clientWidth);
  const target = position === 0 ? count : position === count + 1 ? 1 : 0;
  setGalleryCurrent(gallery, position);
  if (!target) return;
  gallery.classList.add("is-loop-resetting");
  void gallery.offsetWidth; // paksa reflow
  gallery.scrollLeft = target * gallery.clientWidth;
  setGalleryCurrent(gallery, target);
  requestAnimationFrame(() => gallery.classList.remove("is-loop-resetting"));
}

/** Geser otomatis tiap beberapa detik; berhenti saat di-hover, disentuh, difokus, atau tab tersembunyi. */
function setupAutoSlide(card: HTMLElement, gallery: HTMLElement): () => void {
  let timer: ReturnType<typeof setTimeout> | null = null;
  let wrapTimer: ReturnType<typeof setTimeout> | undefined;
  let hovered = false;
  let interacting = false;
  let focused = false;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");

  const stop = () => {
    if (timer) clearTimeout(timer);
    timer = null;
  };
  const canPlay = () => gallery.isConnected && !document.hidden && !hovered && !interacting && !focused && !reduced.matches;
  const schedule = (delay = AUTO_SLIDE_DELAY) => {
    stop();
    if (!canPlay()) return;
    timer = setTimeout(advance, delay);
  };

  function advance() {
    if (!canPlay()) return;
    const count = Number(gallery.dataset.slideCount);
    const position = Math.round(gallery.scrollLeft / gallery.clientWidth);
    const current = position === 0 || position === count + 1 ? count : position;
    const next = current < count ? current + 1 : count + 1;
    gallery.scrollTo({ left: next * gallery.clientWidth, behavior: "smooth" });
    setGalleryCurrent(gallery, next);
    if (next === count + 1) {
      clearTimeout(wrapTimer);
      wrapTimer = setTimeout(() => resetGalleryClone(gallery), 800);
    }
    schedule();
  }

  const onEnter = (e: PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    hovered = true;
    stop();
  };
  const onLeave = (e: PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    hovered = false;
    schedule();
  };
  const onDown = () => {
    interacting = true;
    stop();
  };
  const onUp = () => {
    interacting = false;
    schedule();
  };
  const onFocusIn = (e: FocusEvent) => {
    focused = (e.target as Element).matches(":focus-visible");
    if (focused) stop();
  };
  const onFocusOut = (e: FocusEvent) => {
    if (e.relatedTarget instanceof Node && card.contains(e.relatedTarget)) return;
    focused = false;
    schedule();
  };
  const onVisibility = () => {
    if (document.hidden) stop();
    else schedule();
  };

  card.addEventListener("pointerenter", onEnter);
  card.addEventListener("pointerleave", onLeave);
  card.addEventListener("pointerdown", onDown);
  card.addEventListener("pointerup", onUp);
  card.addEventListener("pointercancel", onUp);
  card.addEventListener("focusin", onFocusIn);
  card.addEventListener("focusout", onFocusOut);
  document.addEventListener("visibilitychange", onVisibility);
  schedule();

  return () => {
    stop();
    clearTimeout(wrapTimer);
    card.removeEventListener("pointerenter", onEnter);
    card.removeEventListener("pointerleave", onLeave);
    card.removeEventListener("pointerdown", onDown);
    card.removeEventListener("pointerup", onUp);
    card.removeEventListener("pointercancel", onUp);
    card.removeEventListener("focusin", onFocusIn);
    card.removeEventListener("focusout", onFocusOut);
    document.removeEventListener("visibilitychange", onVisibility);
  };
}

/** Menyalakan galeri: scroll-snap, drag mouse, loop, dan geser otomatis. Mengembalikan fungsi pembersih. */
export function initGallery(gallery: HTMLElement): () => void {
  const card = gallery.closest("article") as HTMLElement | null;
  if (!card) return () => {};
  const manualTouch = card.classList.contains("sp-card");
  let drag: { id: number; lastX: number } | null = null;
  let gesture: { id: number; x: number; y: number; scrollLeft: number } | null = null;
  let suppressClick = false;
  let wrapTimer: ReturnType<typeof setTimeout> | undefined;

  gallery.scrollLeft = gallery.clientWidth;
  setGalleryCurrent(gallery, 1);

  const scheduleWrap = () => {
    clearTimeout(wrapTimer);
    if (!drag) wrapTimer = setTimeout(() => resetGalleryClone(gallery), 140);
  };

  const onScroll = () => {
    if (gesture && Math.abs(gallery.scrollLeft - gesture.scrollLeft) > 6) suppressClick = true;
    setGalleryCurrent(gallery, Math.round(gallery.scrollLeft / gallery.clientWidth));
    scheduleWrap();
  };

  // Klik foto membuka detail, tetapi drag/swipe hanya menggeser foto.
  const onClickCapture = (e: MouseEvent) => {
    if (!suppressClick || e.detail === 0) return;
    e.preventDefault();
    e.stopPropagation();
    suppressClick = false;
  };

  const trackGesture = (e: PointerEvent) => {
    if (!gesture || gesture.id !== e.pointerId) return;
    if (Math.abs(e.clientX - gesture.x) > 6 || Math.abs(e.clientY - gesture.y) > 6) suppressClick = true;
  };

  const onDown = (e: PointerEvent) => {
    if (!e.isPrimary || e.button !== 0) return;
    suppressClick = false;
    gesture = { id: e.pointerId, x: e.clientX, y: e.clientY, scrollLeft: gallery.scrollLeft };
    if (!manualTouch && e.pointerType !== "mouse") return;
    clearTimeout(wrapTimer);
    drag = { id: e.pointerId, lastX: e.clientX };
    gallery.setPointerCapture(e.pointerId);
  };

  const onMove = (e: PointerEvent) => {
    trackGesture(e);
    if (!drag || drag.id !== e.pointerId) return;
    const delta = drag.lastX - e.clientX;
    if (!gallery.classList.contains("is-dragging") && Math.abs(delta) < 4) return;
    suppressClick = true;
    gallery.classList.add("is-dragging");
    const width = gallery.clientWidth;
    const cycle = Number(gallery.dataset.slideCount) * width;
    const offset = gallery.scrollLeft + delta - width;
    gallery.scrollLeft = width + (((offset % cycle) + cycle) % cycle);
    drag.lastX = e.clientX;
  };

  const endDrag = (e: PointerEvent) => {
    trackGesture(e);
    if (gesture && gesture.id === e.pointerId) {
      if (e.type === "pointercancel") suppressClick = true;
      gesture = null;
    }
    if (!drag || drag.id !== e.pointerId) return;
    drag = null;
    gallery.classList.remove("is-dragging");
    scheduleWrap();
  };

  gallery.addEventListener("scroll", onScroll, { passive: true });
  gallery.addEventListener("click", onClickCapture, true);
  gallery.addEventListener("pointerdown", onDown);
  gallery.addEventListener("pointermove", onMove);
  gallery.addEventListener("pointerup", endDrag);
  gallery.addEventListener("pointercancel", endDrag);
  gallery.addEventListener("lostpointercapture", endDrag);
  const stopAutoSlide = setupAutoSlide(card, gallery);

  return () => {
    clearTimeout(wrapTimer);
    stopAutoSlide();
    gallery.removeEventListener("scroll", onScroll);
    gallery.removeEventListener("click", onClickCapture, true);
    gallery.removeEventListener("pointerdown", onDown);
    gallery.removeEventListener("pointermove", onMove);
    gallery.removeEventListener("pointerup", endDrag);
    gallery.removeEventListener("pointercancel", endDrag);
    gallery.removeEventListener("lostpointercapture", endDrag);
  };
}

/** Pindah ke foto ke-`index` (0-based), dipakai tombol titik di bawah galeri. */
export function goToSlide(gallery: HTMLElement, index: number) {
  const position = index + 1;
  gallery.scrollTo({ left: position * gallery.clientWidth, behavior: prefersReducedMotion() ? "auto" : "smooth" });
  setGalleryCurrent(gallery, position);
}
