"use client";

import { useEffect } from "react";

type Palette = [string, string, string];
const PAL_BIRU: Palette = ["#a6e8ff", "#bbdbf8", "#8fb9fc"];

interface Particle {
  t: "dot" | "splash" | "ripple" | "fall";
  x: number;
  y: number;
  r: number;
  life: number;
  vx?: number;
  vy?: number;
  rate?: number;
  ry?: number;
  delay?: number;
  ground?: number;
  dead?: boolean;
}

/** Kursor tetes air (hanya untuk mouse). Membutuhkan <canvas id="air"> di Footer. */
export default function CursorDrop() {
  useEffect(() => {
    if (!matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const canvas = document.getElementById("air") as HTMLCanvasElement | null;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const cv = canvas;
    const c = ctx;

    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    document.documentElement.classList.add("no-cursor");

    const pal = PAL_BIRU;
    const DROP = new Path2D("M16 2C16 2 4 15 4 21a12 12 0 0 0 24 0C28 15 16 2 16 2Z");
    const jejak = true;
    const riak = true;
    const ukuran = 6;
    let W = 0;
    let H = 0;

    const st = { tx: 0, ty: 0, px: 0, py: 0, ang: 0, vis: false, last: 0, hover: false, down: false, hs: 1, pulse: 1, nextFall: 0, dx: 0, dy: 0 };
    const parts: Particle[] = [];
    const skala = () => 0.7 + (ukuran / 100) * 1.6;

    function resize() {
      const dpr = Math.min(devicePixelRatio || 1, 2);
      W = innerWidth;
      H = innerHeight;
      cv.width = W * dpr;
      cv.height = H * dpr;
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function gerak(e: PointerEvent) {
      if (e.pointerType === "touch") return;
      st.tx = e.clientX;
      st.ty = e.clientY;
      st.last = performance.now();
      if (!st.vis) {
        st.px = st.tx;
        st.py = st.ty;
        st.dx = st.tx;
        st.dy = st.ty;
        st.vis = true;
      }
    }
    function onDown(e: PointerEvent) {
      if (e.pointerType === "touch") return;
      gerak(e);
      st.down = true;
      percik(e.clientX, e.clientY);
    }
    function onUp(e: PointerEvent) {
      st.down = false;
      if (e.pointerType === "touch") st.vis = false;
    }
    function onLeave() {
      st.vis = false;
    }
    function onOver(e: PointerEvent) {
      st.hover = !!(e.target as Element | null)?.closest?.("button,input,a,[data-cursor]");
    }

    function percik(x: number, y: number) {
      const s = skala();
      for (let i = 0; i < 8; i++) {
        const a = -Math.PI / 2 + (Math.random() - 0.5) * 2.6;
        const v = 90 + Math.random() * 150;
        parts.push({ t: "splash", x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: (2 + Math.random() * 2.6) * s, life: 1 });
      }
      if (riak) {
        parts.push({ t: "ripple", x, y, r: 6 * s, rate: 150, ry: 1, life: 1 });
        parts.push({ t: "ripple", x, y, r: 2 * s, rate: 95, ry: 1, life: 1, delay: 0.1 });
      }
    }

    function lepas(now: number) {
      const s = skala();
      st.pulse = 0.78;
      st.nextFall = now + 1800;
      parts.push({ t: "fall", x: st.px, y: st.py + 14 * s, vy: 0, r: 7 * s, life: 1, ground: Math.min(H - 10, st.py + 60 + 170 * s) });
    }

    function gambarTetes(x: number, y: number, size: number, ang: number, sx: number, sy: number, glow: boolean) {
      c.save();
      c.translate(x, y);
      c.rotate((ang * Math.PI) / 180);
      c.scale((size / 32) * sx, (size / 32) * sy);
      c.translate(-16, -20);
      const g = c.createLinearGradient(0, 2, 0, 33);
      g.addColorStop(0, pal[0]);
      g.addColorStop(0.55, pal[1]);
      g.addColorStop(1, pal[2]);
      if (glow) {
        c.shadowColor = pal[1];
        c.shadowBlur = 14;
      }
      c.fillStyle = g;
      c.fill(DROP);
      c.shadowBlur = 0;
      c.lineWidth = 1;
      c.strokeStyle = "rgba(255,255,255,.7)";
      c.stroke(DROP);
      c.fillStyle = "rgba(255,255,255,.6)";
      c.beginPath();
      c.ellipse(11.5, 20, 2.2, 4, 0.3, 0, 6.3);
      c.fill();
      c.restore();
    }
    const sudutPendek = (a: number, b: number) => ((b - a + 540) % 360) - 180;

    let prev = performance.now();
    let raf = 0;
    function loop(now: number) {
      const dt = Math.min((now - prev) / 1000, 0.05);
      prev = now;
      c.clearRect(0, 0, W, H);
      const s = skala();

      const k = reduce ? 1 : 1 - Math.pow(1 - 0.24, dt * 60);
      const vx = st.tx - st.px;
      const vy = st.ty - st.py;
      st.px += vx * k;
      st.py += vy * k;
      const sp = Math.hypot(vx, vy);

      const target = !reduce && sp > 1.5 ? (Math.atan2(-vy, -vx) * 180) / Math.PI + 90 : 0;
      st.ang += sudutPendek(st.ang, target) * (1 - Math.pow(0.82, dt * 60));

      if (jejak && !reduce && st.vis && Math.hypot(st.px - st.dx, st.py - st.dy) > 9 * s) {
        parts.push({ t: "dot", x: st.px, y: st.py, r: 3.6 * s * Math.min(1, 0.4 + sp / 25), life: 1 });
        st.dx = st.px;
        st.dy = st.py;
      }

      if (!reduce && st.vis && !st.down && now - st.last > 800 && now > st.nextFall) lepas(now);

      for (let i = parts.length - 1; i >= 0; i--) {
        const p = parts[i];
        if (p.delay && p.delay > 0) {
          p.delay -= dt;
          continue;
        }
        if (p.t === "dot") {
          p.life -= dt / 0.9;
          c.globalAlpha = Math.max(p.life, 0) * 0.85;
          c.fillStyle = pal[1];
          c.beginPath();
          c.arc(p.x, p.y, p.r * Math.max(p.life, 0), 0, 6.3);
          c.fill();
        } else if (p.t === "splash") {
          p.vy = (p.vy ?? 0) + 900 * dt;
          p.x += (p.vx ?? 0) * dt;
          p.y += p.vy * dt;
          p.life -= dt / 0.75;
          c.globalAlpha = Math.max(p.life, 0);
          c.fillStyle = pal[0];
          c.beginPath();
          c.arc(p.x, p.y, p.r * Math.max(p.life, 0.1), 0, 6.3);
          c.fill();
        } else if (p.t === "ripple") {
          p.r += (p.rate ?? 0) * dt;
          p.life -= dt / 0.85;
          c.globalAlpha = Math.max(p.life, 0) * 0.75;
          c.strokeStyle = pal[0];
          c.lineWidth = 1.6;
          c.beginPath();
          c.ellipse(p.x, p.y, p.r, p.r * (p.ry ?? 1), 0, 0, 6.3);
          c.stroke();
        } else if (p.t === "fall") {
          p.vy = (p.vy ?? 0) + 1500 * dt;
          p.y += p.vy * dt;
          c.globalAlpha = 1;
          gambarTetes(p.x, p.y, p.r * 2.4, 0, 0.85, 1.25, false);
          const ground = p.ground ?? H;
          if (p.y >= ground) {
            parts.push({ t: "ripple", x: p.x, y: ground, r: 4, rate: 90, ry: 0.35, life: 1 });
            if (riak) parts.push({ t: "ripple", x: p.x, y: ground, r: 1, rate: 55, ry: 0.35, life: 1, delay: 0.12 });
            for (let j = 0; j < 4; j++) {
              const a = -Math.PI / 2 + (Math.random() - 0.5) * 1.8;
              parts.push({ t: "splash", x: p.x, y: ground, vx: Math.cos(a) * 70, vy: Math.sin(a) * 110, r: 1.8 * s, life: 1 });
            }
            p.dead = true;
          }
        }
        if (p.dead || p.life <= 0) parts.splice(i, 1);
      }
      c.globalAlpha = 1;

      st.hs += ((st.hover ? 1.4 : 1) - st.hs) * (1 - Math.pow(0.8, dt * 60));
      st.pulse += (1 - st.pulse) * (1 - Math.pow(0.88, dt * 60));
      if (st.vis) {
        const regang = reduce ? 0 : Math.min(sp / 45, 0.55);
        const tekan = st.down ? 0.8 : 1;
        gambarTetes(st.px, st.py, 24 * s * st.hs * st.pulse * tekan, st.ang, 1 - regang * 0.35, 1 + regang, true);
      }
      raf = requestAnimationFrame(loop);
    }

    resize();
    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", gerak, { passive: true });
    window.addEventListener("pointerdown", onDown);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
    document.addEventListener("mouseleave", onLeave);
    window.addEventListener("pointerover", onOver);
    raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", gerak);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      document.removeEventListener("mouseleave", onLeave);
      window.removeEventListener("pointerover", onOver);
      document.documentElement.classList.remove("no-cursor");
      c.clearRect(0, 0, W, H);
    };
  }, []);

  return null;
}
