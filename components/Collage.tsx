"use client";

import type { KeyboardEvent, PointerEvent } from "react";
import { asset } from "@/lib/assets";

const MAX_TILT = 18;
const KEY_STEP = 3;

interface TileProps {
  variant: "a" | "b" | "c";
  src: string;
  alt: string;
}

const clamp = (v: number) => Math.max(-MAX_TILT, Math.min(MAX_TILT, v));

function setTilt(el: HTMLElement, x: number, y: number) {
  el.style.setProperty("--drag-rotate-x", `${clamp(x)}deg`);
  el.style.setProperty("--drag-rotate-y", `${clamp(y)}deg`);
}

function resetTilt(el: HTMLElement) {
  el.classList.remove("is-dragging");
  setTilt(el, 0, 0);
}

/** Satu foto kolase yang bisa diseret (efek 3D) dengan mouse, sentuhan, atau tombol panah. */
function CollageTile({ variant, src, alt }: TileProps) {
  return (
    <div
      className={`collage collage--${variant}`}
      tabIndex={0}
      aria-keyshortcuts="ArrowUp ArrowDown ArrowLeft ArrowRight Escape"
      title="Seret untuk melihat efek 3D"
      onPointerDown={(e: PointerEvent<HTMLDivElement>) => {
        if (e.button !== 0) return;
        e.preventDefault();
        const el = e.currentTarget;
        const bounds = el.getBoundingClientRect();
        el.dataset.pointer = String(e.pointerId);
        el.dataset.startX = String(e.clientX);
        el.dataset.startY = String(e.clientY);
        el.dataset.w = String(bounds.width || 1);
        el.dataset.h = String(bounds.height || 1);
        el.classList.add("is-dragging");
        el.setPointerCapture(e.pointerId);
      }}
      onPointerMove={(e) => {
        const el = e.currentTarget;
        if (el.dataset.pointer !== String(e.pointerId)) return;
        const dx = e.clientX - Number(el.dataset.startX);
        const dy = Number(el.dataset.startY) - e.clientY;
        setTilt(el, (dy / Number(el.dataset.h)) * MAX_TILT * 2, (dx / Number(el.dataset.w)) * MAX_TILT * 2);
      }}
      onPointerUp={(e) => {
        const el = e.currentTarget;
        if (el.dataset.pointer !== String(e.pointerId)) return;
        delete el.dataset.pointer;
        resetTilt(el);
      }}
      onPointerCancel={(e) => {
        delete e.currentTarget.dataset.pointer;
        resetTilt(e.currentTarget);
      }}
      onKeyDown={(e: KeyboardEvent<HTMLDivElement>) => {
        const el = e.currentTarget;
        const x = parseFloat(el.style.getPropertyValue("--drag-rotate-x")) || 0;
        const y = parseFloat(el.style.getPropertyValue("--drag-rotate-y")) || 0;
        const keys: Record<string, [number, number]> = {
          ArrowUp: [x + KEY_STEP, y],
          ArrowDown: [x - KEY_STEP, y],
          ArrowLeft: [x, y - KEY_STEP],
          ArrowRight: [x, y + KEY_STEP]
        };
        if (e.key === "Escape") resetTilt(el);
        else if (keys[e.key]) {
          e.preventDefault();
          setTilt(el, ...keys[e.key]);
        }
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={asset(src)} alt={alt} className="collage__image" />
    </div>
  );
}

export default function Collage() {
  return (
    <div className="mission__collage">
      <CollageTile variant="a" src="assets/images/gallery-19.jpg" alt="Snorkeling di Kepulauan Seribu" />
      <CollageTile variant="b" src="assets/images/gallery-04.jpg" alt="Kayak di Kepulauan Seribu" />
      <CollageTile variant="c" src="assets/images/gallery-26.jpg" alt="Perjalanan perahu di laut Kepulauan Seribu" />
    </div>
  );
}
