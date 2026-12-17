"use client";

import { useEffect, useRef } from "react";

// Dot-matrix field that ripples on its own: slow waves cross the grid,
// nudging each dot a few pixels and brightening the crests. Two drifting
// lights tint nearby dots. Drawn on a fixed canvas behind every page, so
// it stays still while pages slide in and out.

const SPACING = 26; // css px between dots
const DOT = 1.5; // css px dot size
const BASE_ALPHA = 0.06;
const FPS = 30;

type Wave = {
  angle: number; // direction of travel, radians
  wavelength: number; // css px
  speed: number; // css px per second
  weight: number; // share of the combined wave, weights sum to 1
};

// Two waves crossing at an angle give an irregular, water-like swell
// instead of a uniform stripe pattern.
const WAVES: Wave[] = [
  { angle: 0.45, wavelength: 760, speed: 34, weight: 0.6 },
  { angle: 2.2, wavelength: 520, speed: 26, weight: 0.4 },
];
const WAVE_SHIFT = 4; // css px, how far a dot moves at a crest
const WAVE_ALPHA = 0.14; // extra brightness at a crest

type Light = {
  color: string; // rgb triplet, e.g. "45, 212, 191"
  intensity: number;
  radius: number; // fraction of the viewport's larger side
  speedX: number;
  speedY: number;
  phaseX: number;
  phaseY: number;
  ampX: number;
  ampY: number;
};

const LIGHTS: Light[] = [
  // teal-400, matches the SMW tag
  { color: "45, 212, 191", intensity: 0.21, radius: 0.34, speedX: 0.000062, speedY: 0.000041, phaseX: 0.4, phaseY: 1.9, ampX: 0.4, ampY: 0.36 },
  // indigo-400, matches the Chibi Chops tag
  { color: "129, 140, 248", intensity: 0.2, radius: 0.3, speedX: 0.000047, speedY: 0.000069, phaseX: 3.6, phaseY: 0.2, ampX: 0.38, ampY: 0.34 },
];

export default function AmbientBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

    // Precomputed per-wave constants: wave number along x/y and angular speed.
    const waves = WAVES.map((wv) => {
      const k = (Math.PI * 2) / wv.wavelength;
      return {
        kx: Math.cos(wv.angle) * k,
        ky: Math.sin(wv.angle) * k,
        omega: (k * wv.speed) / 1000, // per ms
        weight: wv.weight,
      };
    });

    let dpr = 1;
    let w = 0;
    let h = 0;
    let dots: Float32Array = new Float32Array(0);

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);

      // Center the grid so the margins are even on both sides.
      const cols = Math.ceil(w / SPACING) + 1;
      const rows = Math.ceil(h / SPACING) + 1;
      const offX = (w - (cols - 1) * SPACING) / 2;
      const offY = (h - (rows - 1) * SPACING) / 2;
      dots = new Float32Array(cols * rows * 2);
      let i = 0;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          dots[i++] = offX + c * SPACING;
          dots[i++] = offY + r * SPACING;
        }
      }
    };

    const draw = (t: number) => {
      const size = DOT * dpr;
      const half = size / 2;
      const maxSide = Math.max(w, h);

      const lights = LIGHTS.map((l) => {
        const r = l.radius * maxSide;
        return {
          x: w * (0.5 + l.ampX * Math.sin(t * l.speedX + l.phaseX)),
          y: h * (0.5 + l.ampY * Math.sin(t * l.speedY + l.phaseY)),
          r2: r * r,
          r,
          intensity: l.intensity,
          color: l.color,
        };
      });

      const w0 = waves[0];
      const w1 = waves[1];
      const p0 = w0.omega * t;
      const p1 = w1.omega * t;

      ctx.globalCompositeOperation = "source-over";
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = "#fff";

      for (let i = 0; i < dots.length; i += 2) {
        const gx = dots[i];
        const gy = dots[i + 1];

        // Combined wave height in [-1, 1].
        const s0 = Math.sin(w0.kx * gx + w0.ky * gy - p0);
        const s1 = Math.sin(w1.kx * gx + w1.ky * gy - p1);
        const v = s0 * w0.weight + s1 * w1.weight;

        // Dots rise with the swell; the second wave adds a slight sideways sway.
        const x = gx + s1 * WAVE_SHIFT * 0.5;
        const y = gy - v * WAVE_SHIFT;

        let a = BASE_ALPHA;
        if (v > 0) a += WAVE_ALPHA * v * v;

        for (let j = 0; j < lights.length; j++) {
          const L = lights[j];
          const dx = x - L.x;
          const dy = y - L.y;
          const d2 = dx * dx + dy * dy;
          if (d2 < L.r2) {
            const f = 1 - d2 / L.r2;
            a += L.intensity * f * f;
          }
        }

        ctx.globalAlpha = a > 1 ? 1 : a;
        // Unrounded coordinates keep the slow motion smooth instead of
        // stepping one device pixel at a time.
        ctx.fillRect(x * dpr - half, y * dpr - half, size, size);
      }

      // Tint only the dots already drawn, using each light's color.
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = "source-atop";
      for (const L of lights) {
        const cx = L.x * dpr;
        const cy = L.y * dpr;
        const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, L.r * dpr);
        g.addColorStop(0, `rgba(${L.color}, 0.9)`);
        g.addColorStop(1, `rgba(${L.color}, 0)`);
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }
      ctx.globalCompositeOperation = "source-over";
    };

    let raf = 0;
    let last = 0;
    const frameGap = 1000 / FPS;

    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      if (now - last < frameGap) return;
      last = now;
      draw(now);
    };

    const start = () => {
      cancelAnimationFrame(raf);
      if (reduceMotion.matches) {
        draw(0); // one still frame, no motion
      } else {
        raf = requestAnimationFrame(loop);
      }
    };

    const onResize = () => {
      resize();
      if (reduceMotion.matches) draw(0);
    };

    resize();
    start();
    canvas.style.opacity = "1";

    window.addEventListener("resize", onResize);
    reduceMotion.addEventListener("change", start);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
      reduceMotion.removeEventListener("change", start);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="ambient-bg pointer-events-none fixed inset-0 z-0 h-full w-full"
    />
  );
}
