"use client";

import { useEffect, useRef } from "react";

// Live stand-in for Multiwave TUI's screen: thin bars in the app's default
// bass → mids → treble gradient with a mirrored reflection, driven by a
// small synthetic song (kick, snare, hats, a bassline and a melody) instead
// of real audio. It sits over the static screenshot, which stays visible
// before hydration and for people who prefer reduced motion.

const BG = "#212121";
const STOPS = [
  [0, 255, 255], // bass   #00FFFF
  [80, 120, 255], // mids  #5078FF
  [255, 50, 200], // treble #FF32C8
];
const BAR_PITCH = 8.2; // css px per bar, like the app at this size
const BASE = 214 / 365; // baseline, as a share of the height
const MAX_UP = 196 / 365; // tallest bar, as a share of the height
const REFLECT_ALPHA = 0.34;
const REFLECT_LEN = 0.6;

const BPM = 112;
const BEAT = 60 / BPM;
// Four-bar loop: root of each bar's chord (in spectrum position, 0..1)
// and the melody's notes, one per eighth note, as positions in the mids.
const ROOTS = [0.05, 0.075, 0.04, 0.065];
const MELODY = [
  0.34, 0.34, 0.42, 0.38, 0.3, 0.3, 0.38, 0.46,
  0.42, 0.42, 0.5, 0.46, 0.38, 0.34, 0.3, 0.34,
  0.3, 0.3, 0.38, 0.34, 0.26, 0.3, 0.34, 0.42,
  0.46, 0.5, 0.54, 0.5, 0.46, 0.42, 0.38, 0.34,
];

const gauss = (x: number, mu: number, sigma: number) => Math.exp(-((x - mu) ** 2) / (2 * sigma * sigma));

function colorAt(k: number, a: number) {
  const seg = k < 0.5 ? 0 : 1;
  const t = (k - seg * 0.5) * 2;
  const [from, to] = [STOPS[seg], STOPS[seg + 1]];
  return `rgba(${from.map((v, i) => Math.round(v + (to[i] - v) * t)).join(",")},${a})`;
}

// The loudness each bar should have at time t (seconds), before smoothing.
function spectrum(t: number, n: number, jitter: Float32Array, out: Float32Array) {
  const beat = t / BEAT;
  const beatPhase = beat % 1;
  const beatInBar = Math.floor(beat) % 4;
  const bar = Math.floor(beat / 4) % ROOTS.length;
  const eighth = Math.floor(beat * 2) % MELODY.length;
  const eighthPhase = (beat * 2) % 1;

  const kick = Math.exp(-beatPhase * 7); // every beat
  const snare = beatInBar % 2 === 1 ? Math.exp(-beatPhase * 9) : 0; // beats 2 and 4
  const hat = Math.exp(-eighthPhase * 18); // every eighth
  const note = MELODY[eighth];
  const noteEnv = 0.55 + 0.45 * Math.exp(-eighthPhase * 4);
  const root = ROOTS[bar];
  // The song swells over eight bars so the picture never sits still.
  const swell = 0.85 + 0.15 * Math.sin((t / (BEAT * 32)) * Math.PI * 2);

  for (let i = 0; i < n; i++) {
    const k = i / (n - 1);
    let v = 0.3 - 0.06 * k; // a quiet bed of sound across the range
    // Broad hills that drift sideways, so neighbouring bars move together
    // the way a real mix does, rather than each one flickering alone.
    v += 0.1 * Math.sin(k * 19 + t * 1.1) * Math.sin(k * 7 - t * 0.6);
    v += 0.07 * Math.sin(k * 33 - t * 1.9 + 1.3);
    v += 0.05 * Math.sin(k * 51 + t * 2.7 + 0.4);
    v += 0.5 * kick * gauss(k, 0.035, 0.055);
    v += 0.24 * gauss(k, root, 0.03) + 0.13 * gauss(k, root * 2, 0.025);
    v += 0.3 * noteEnv * gauss(k, note, 0.03);
    v += 0.14 * noteEnv * gauss(k, note * 1.5, 0.025); // a harmonic
    v += 0.22 * snare * gauss(k, 0.5, 0.22);
    v += 0.2 * hat * gauss(k, 0.86, 0.12);
    // Grain: each high bar covers a wide slice of frequencies, so up there
    // bars move more independently than the broad, smooth bass.
    const j = jitter[i];
    const grain = 0.6 * Math.sin(t * (5 + j * 7) + j * 40) + 0.4 * Math.sin(t * (9 + j * 5) + j * 17);
    v += (0.02 + 0.11 * Math.sqrt(k)) * grain;
    out[i] = v * swell;
  }
  // Blur the bass into smooth hills and leave the treble jagged, then clamp.
  let prev = out[0];
  for (let i = 0; i < n; i++) {
    const cur = out[i];
    const next = i + 1 < n ? out[i + 1] : cur;
    const blurred = 0.25 * prev + 0.5 * cur + 0.25 * next;
    const k = i / (n - 1);
    out[i] = Math.max(0.04, Math.min(1, cur + (blurred - cur) * (1 - 0.9 * Math.sqrt(k))));
    prev = cur;
  }
}

export default function SpectrumHero() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const g = canvas.getContext("2d");
    if (!g) return;

    let w = 0;
    let h = 0;
    let n = 0;
    let jitter = new Float32Array(0);
    let target = new Float32Array(0);
    let level = new Float32Array(0);

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = rect.width;
      h = rect.height;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.max(24, Math.round(w / BAR_PITCH));
      if (count !== n) {
        n = count;
        jitter = Float32Array.from({ length: n }, () => Math.random());
        target = new Float32Array(n);
        level = new Float32Array(n);
      }
    };

    const draw = (time: number) => {
      const t = time / 1000;
      spectrum(t, n, jitter, target);
      for (let i = 0; i < n; i++) {
        // Like the app: bars jump up quickly and fall back slowly.
        const rise = target[i] > level[i];
        level[i] += (target[i] - level[i]) * (rise ? 0.5 : 0.12);
      }

      g.fillStyle = BG;
      g.fillRect(0, 0, w, h);
      const pitch = w / n;
      const bw = Math.max(1, pitch / 2);
      const base = h * BASE;
      for (let i = 0; i < n; i++) {
        const k = i / (n - 1);
        const up = level[i] * h * MAX_UP;
        const x = i * pitch;
        g.fillStyle = colorAt(k, 1);
        g.fillRect(x, base - up, bw, up);
        g.fillStyle = colorAt(k, REFLECT_ALPHA);
        g.fillRect(x, base + 2, bw, up * REFLECT_LEN);
      }
    };

    let raf = 0;
    let visible = true;
    const loop = (time: number) => {
      draw(time);
      raf = requestAnimationFrame(loop);
    };
    const start = () => {
      if (!raf && visible && !document.hidden) raf = requestAnimationFrame(loop);
    };
    const stop = () => {
      cancelAnimationFrame(raf);
      raf = 0;
    };

    resize();
    draw(performance.now());
    canvas.style.opacity = "1";

    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    // Only animate while the hero is on screen and the tab is visible.
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) start();
      else stop();
    });
    io.observe(canvas);
    const onVisibility = () => (document.hidden ? stop() : start());
    document.addEventListener("visibilitychange", onVisibility);
    start();

    return () => {
      stop();
      ro.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="absolute inset-0 block h-full w-full opacity-0"
    />
  );
}
