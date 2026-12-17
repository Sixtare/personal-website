"use client";

import { usePathname } from "next/navigation";
import { useContext, useEffect, useLayoutEffect, useRef, useState } from "react";
// Internal Next.js API (not in the public docs): lets the leaving page keep
// rendering its own route. Recheck when upgrading Next.
import { LayoutRouterContext } from "next/dist/shared/lib/app-router-context.shared-runtime";
import { projects } from "../data/projects";

// Trial: each project page has its own transition, so they can be compared.
// Entering a project plays its transition; leaving it plays it in reverse.
type Variant = "expand" | "ping" | "mosaic" | "playhead" | "spectrum" | "fade";

const VARIANT_BY_PROJECT: Record<string, Variant> = {
  "steam-stats": "expand",
  "steam-family-bot": "ping",
  "smw-assembly-hacks": "mosaic",
  "chibi-chops": "playhead",
  "multiwave-tui": "spectrum",
};

const BG = "#121214";

type Ctx = {
  cur: HTMLDivElement;
  prev: HTMLDivElement;
  layer: HTMLDivElement;
  run: { cancelled: boolean };
  back: boolean;
  slug: string;
  accent: string;
  point: { x: number; y: number };
};

// ---------- helpers ----------

const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
const easeInOutCubic = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);
const easeInCubic = (t: number) => t * t * t;
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

function tween(duration: number, run: Ctx["run"], onUpdate: (t: number) => void): Promise<void> {
  return new Promise((resolve) => {
    const start = performance.now();
    const step = (now: number) => {
      if (run.cancelled) return resolve();
      const t = clamp01((now - start) / duration);
      onUpdate(t);
      if (t < 1) requestAnimationFrame(step);
      else resolve();
    };
    requestAnimationFrame(step);
  });
}


// Where an element will sit once its entrance animations (translate on
// ancestors) have settled.
function settledRect(el: Element, root: Element) {
  const r = el.getBoundingClientRect();
  let dx = 0;
  let dy = 0;
  for (let a: Element | null = el; a && a !== root; a = a.parentElement) {
    const t = getComputedStyle(a).transform;
    if (t && t !== "none") {
      const m = new DOMMatrixReadOnly(t);
      dx += m.m41;
      dy += m.m42;
    }
  }
  return { left: r.left - dx, top: r.top - dy, width: r.width, height: r.height };
}

// Whether any part of a rect is on screen.
function onScreen(r: { top: number; height: number }) {
  return r.top + r.height > 0 && r.top < window.innerHeight;
}

// The opacity an element is actually drawn with: its own times its ancestors'.
function drawnOpacity(el: Element, root: Element) {
  let o = 1;
  for (let a: Element | null = el; a && a !== root.parentElement; a = a.parentElement) {
    o *= parseFloat(getComputedStyle(a).opacity);
  }
  return o;
}

// Resolves once the element has finished fading in (its page's entrance
// animations), or after maxMs at the latest, reporting its opacity each frame.
function whenOpaque(el: Element, root: Element, run: Ctx["run"], maxMs: number, onFrame: (opacity: number) => void) {
  return new Promise<void>((resolve) => {
    const start = performance.now();
    const check = () => {
      const o = drawnOpacity(el, root);
      onFrame(o);
      if (run.cancelled || o >= 0.98 || performance.now() - start > maxMs) return resolve();
      requestAnimationFrame(check);
    };
    check();
  });
}

function hexToRgb(hex: string) {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function el(tag: string, style: Partial<CSSStyleDeclaration>, parent: HTMLElement) {
  const node = document.createElement(tag);
  Object.assign(node.style, style);
  parent.appendChild(node);
  return node;
}

function setMask(node: HTMLElement, value: string) {
  node.style.maskImage = value;
  node.style.setProperty("-webkit-mask-image", value);
}

// ---------- variants ----------

// Plain crossfade: fallback and reduced motion.
async function fade({ cur, prev, run }: Ctx) {
  prev.style.zIndex = "30";
  cur.style.opacity = "0";
  await tween(260, run, (t) => {
    prev.style.opacity = String(1 - t);
    cur.style.opacity = String(t);
  });
}

// Steam Stats: the card flies up and grows into the page's screenshot
// (and shrinks back into its card on the way home).
async function expand(ctx: Ctx) {
  const { cur, prev, layer, run, back, slug, accent } = ctx;
  const cardSel = `a.project-card[href="/projects/${slug}"]`;
  const card = (back ? cur : prev).querySelector(cardSel);
  const hero = (back ? prev : cur).querySelector(".hero-shot");
  const image = projects[slug]?.imageUrl;
  if (!card || !hero || !image) return fade(ctx);

  const r = (back ? hero : card).getBoundingClientRect();
  // Copied field by field: a DOMRect's sides are getters, which spread drops.
  let from = { left: r.left, top: r.top, width: r.width, height: r.height };
  const to = back ? settledRect(card, cur) : settledRect(hero, cur);
  // Scrolled past the source (e.g. leaving from the bottom of the page): start
  // from the middle of the screen and fade in, instead of flying in from
  // off screen.
  const appear = !onScreen(from);
  if (appear) from = { ...from, top: (window.innerHeight - from.height) / 2 };
  const target = (back ? card : hero) as HTMLElement;
  const source = (back ? hero : card) as HTMLElement;

  target.style.visibility = "hidden";
  source.style.visibility = "hidden";
  prev.style.zIndex = "30";
  cur.style.opacity = "0";

  const box = el("div", {
    position: "fixed",
    overflow: "hidden",
    background: "#141417",
    border: "1px solid rgba(255,255,255,0.08)",
    boxShadow: `0 40px 80px -40px ${accent}, 0 0 0 1px ${accent}22`,
  }, layer);
  const img = el("img", { width: "100%", height: "100%", objectFit: "cover", display: "block" }, box) as HTMLImageElement;
  img.src = image;

  await tween(520, run, (t) => {
    const e = easeInOutCubic(t);
    box.style.left = `${lerp(from.left, to.left, e)}px`;
    box.style.top = `${lerp(from.top, to.top, e)}px`;
    box.style.width = `${lerp(from.width, to.width, e)}px`;
    box.style.height = `${lerp(from.height, to.height, e)}px`;
    box.style.borderRadius = `${lerp(back ? 20 : 16, back ? 16 : 20, e)}px`;
    img.style.opacity = String(back ? lerp(1, 0.25, e) : lerp(0.25, 1, e));
    if (appear) box.style.opacity = String(clamp01(t / 0.25));
    prev.style.opacity = String(1 - clamp01(t / 0.3));
    cur.style.opacity = String(clamp01((t - 0.2) / 0.6));
  });

  target.style.visibility = "";
  source.style.visibility = "";
  // The new page is still playing its entrance animations: crossfade, the
  // copy fading out as the target fades in, so it never blinks.
  let left = 1;
  await whenOpaque(target, cur, run, 900, (o) => {
    left = Math.min(left, 1 - o);
    box.style.opacity = String(left);
  });
  await tween(90, run, (t) => (box.style.opacity = String(left * (1 - t))));
}

// Steam Family Bot: a notification ping from the click point; the new page
// opens through a growing circle with a glowing pink edge.
async function ping(ctx: Ctx) {
  const { cur, prev, layer, run, point, accent } = ctx;
  const { x, y } = point;
  const w = window.innerWidth;
  const h = window.innerHeight;
  const R = Math.hypot(Math.max(x, w - x), Math.max(y, h - y)) + 40;

  prev.style.zIndex = "5";
  cur.style.clipPath = `circle(0px at ${x}px ${y}px)`;

  const ripples = [0, 1, 2].map(() =>
    el("div", {
      position: "fixed",
      left: `${x}px`,
      top: `${y}px`,
      width: "0px",
      height: "0px",
      borderRadius: "999px",
      border: `1.5px solid ${accent}`,
      transform: "translate(-50%, -50%)",
      opacity: "0",
    }, layer)
  );
  const edge = el("div", {
    position: "fixed",
    left: `${x}px`,
    top: `${y}px`,
    borderRadius: "999px",
    border: `1.5px solid ${accent}`,
    boxShadow: `0 0 28px 2px ${accent}, inset 0 0 28px 2px ${accent}66`,
    transform: "translate(-50%, -50%)",
  }, layer);

  const total = 1050;
  await tween(total, run, (t) => {
    // Ripples go first, like the ping before a notification lands.
    ripples.forEach((ring, i) => {
      const local = clamp01((t * total - i * 120) / 520);
      const size = 24 + easeOutCubic(local) * 180;
      ring.style.width = ring.style.height = `${size}px`;
      ring.style.opacity = local > 0 && local < 1 ? String(0.8 * (1 - local)) : "0";
    });
    const p = easeInOutCubic(clamp01((t - 0.18) / 0.82));
    const r = p * R;
    cur.style.clipPath = `circle(${r}px at ${x}px ${y}px)`;
    setMask(prev, `radial-gradient(circle at ${x}px ${y}px, transparent ${r}px, #000 ${r + 1}px)`);
    edge.style.width = edge.style.height = `${r * 2}px`;
    edge.style.opacity = String(p > 0 ? 1 - Math.pow(p, 3) : 0);
  });
}

// SMW Assembly Hacks: 16-bit mosaic in a single wave. Blocks spread from
// the click; each one opens onto the new page as it lands, led by a teal
// front that dissolves into it.
async function mosaic(ctx: Ctx) {
  const { cur, prev, layer, run, point, accent } = ctx;
  const w = window.innerWidth;
  const h = window.innerHeight;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const canvas = el("canvas", { position: "fixed", inset: "0", width: "100%", height: "100%" }, layer) as HTMLCanvasElement;
  canvas.width = Math.round(w * dpr);
  canvas.height = Math.round(h * dpr);
  const g = canvas.getContext("2d");
  if (!g) return fade(ctx);
  g.scale(dpr, dpr);

  const CELL = 44;
  const cols = Math.ceil(w / CELL);
  const rows = Math.ceil(h / CELL);
  const maxD = Math.hypot(Math.max(point.x, w - point.x), Math.max(point.y, h - point.y));
  const delays: number[] = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const d = Math.hypot(c * CELL + CELL / 2 - point.x, r * CELL + CELL / 2 - point.y) / maxD;
      delays.push(d * 0.6 + Math.random() * 0.12);
    }
  }
  const SPAN = 0.28; // each block's share of the wave; max delay + SPAN = 1
  const [tr, tg, tb] = hexToRgb(accent);
  const FAR = 100000; // the old page is taller than the screen

  prev.style.zIndex = "5";
  cur.style.clipPath = "path('M0 0Z')";

  await tween(900, run, (t) => {
    // Squares of new page that have opened so far, as one path. The old page
    // gets the same squares cut out of it (evenodd), so they never overlap.
    let squares = "";
    g.clearRect(0, 0, w, h);
    for (let r = 0, i = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++, i++) {
        const p = clamp01((t - delays[i]) / SPAN);
        if (p <= 0) continue;
        const x = c * CELL;
        const y = r * CELL;
        if (p >= 1) {
          squares += `M${x} ${y}h${CELL}v${CELL}h${-CELL}Z`;
          continue;
        }
        const open = CELL * easeOutCubic(p);
        const o = (CELL - open) / 2;
        squares += `M${x + o} ${y + o}h${open}v${open}h${-open}Z`;
        // Teal block leads the reveal, then fades into the page beneath.
        const lead = CELL * easeOutCubic(clamp01(p * 1.8));
        const lo = (CELL - lead) / 2;
        g.fillStyle = `rgba(${tr},${tg},${tb},${0.9 * (1 - easeInCubic(p))})`;
        g.fillRect(x + lo, y + lo, lead, lead);
      }
    }
    cur.style.clipPath = `path('${squares || "M0 0Z"}')`;
    prev.style.clipPath = `path(evenodd, 'M0 0H${w}V${FAR}H0Z${squares}')`;
  });
}

// Chibi Chops: a video editor's playhead, with ruler and running timecode,
// scrubs across and reveals the new page behind it.
async function playhead(ctx: Ctx) {
  const { cur, prev, layer, run, back, accent } = ctx;
  const W = cur.getBoundingClientRect().width;
  prev.style.zIndex = "5";

  const ruler = el("div", {
    position: "fixed",
    left: "0",
    right: "0",
    top: "0",
    height: "26px",
    background: `rgba(18,18,20,0.85)`,
    borderBottom: "1px solid rgba(255,255,255,0.08)",
    backgroundImage:
      "repeating-linear-gradient(90deg, rgba(255,255,255,0.28) 0 1px, transparent 1px 50px)," +
      "repeating-linear-gradient(90deg, rgba(255,255,255,0.12) 0 1px, transparent 1px 10px)",
    backgroundSize: "100% 12px, 100% 6px",
    backgroundPosition: "0 100%, 0 100%",
    backgroundRepeat: "no-repeat",
    opacity: "0",
  }, layer);
  const line = el("div", {
    position: "fixed",
    top: "0",
    bottom: "0",
    width: "2px",
    marginLeft: "-1px",
    background: accent,
    boxShadow: `0 0 18px 1px ${accent}`,
  }, layer);
  const handle = el("div", {
    position: "fixed",
    top: "4px",
    width: "14px",
    height: "18px",
    marginLeft: "-7px",
    background: accent,
    clipPath: "polygon(0 0, 100% 0, 100% 62%, 50% 100%, 0 62%)",
  }, layer);
  const code = el("div", {
    position: "fixed",
    top: "32px",
    padding: "3px 7px",
    borderRadius: "6px",
    background: "rgba(18,18,20,0.9)",
    border: `1px solid ${accent}55`,
    color: accent,
    font: "400 11px var(--font-fragment-mono), monospace",
    whiteSpace: "nowrap",
  }, layer);

  const pad = (n: number) => String(n).padStart(2, "0");
  const FRAMES = 42; // ~1.75s of footage at 24fps

  await tween(1000, run, (t) => {
    const e = easeInOutCubic(t);
    const x = back ? (1 - e) * W : e * W;
    if (back) {
      cur.style.clipPath = `inset(0 0 0 ${x}px)`;
      prev.style.clipPath = `inset(0 ${W - x}px 0 0)`;
    } else {
      cur.style.clipPath = `inset(0 ${W - x}px 0 0)`;
      prev.style.clipPath = `inset(0 0 0 ${x}px)`;
    }
    for (const n of [line, handle]) n.style.left = `${x}px`;
    const f = Math.round(e * FRAMES);
    code.textContent = `00:00:${pad(Math.floor(f / 24))}:${pad(f % 24)}`;
    // Keep the timecode on the side the playhead is heading to.
    const label = code.getBoundingClientRect().width;
    code.style.left = `${back ? x - label - 10 : x + 10}px`;
    const edgeFade = Math.min(t / 0.12, (1 - t) / 0.12, 1);
    ruler.style.opacity = code.style.opacity = String(clamp01(edgeFade));
  });
}

// Multiwave TUI: the screen becomes an audio visualizer. Bars rise from the
// bottom in terminal-sized steps, spreading out from the clicked column and
// bouncing like a live spectrum; each one opens onto the new page as it
// climbs, with a glowing cap and a slowly falling peak marker, in the app's colors.
async function spectrum(ctx: Ctx) {
  const { cur, prev, layer, run, point } = ctx;
  const w = window.innerWidth;
  const h = window.innerHeight;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const canvas = el("canvas", { position: "fixed", inset: "0", width: "100%", height: "100%" }, layer) as HTMLCanvasElement;
  canvas.width = Math.round(w * dpr);
  canvas.height = Math.round(h * dpr);
  const g = canvas.getContext("2d");
  if (!g) return fade(ctx);
  g.scale(dpr, dpr);

  const N = Math.max(20, Math.round(w / 30));
  const STEP = 8; // one terminal row
  const SPAN = 0.5; // each bar's share of the wave; max delay + SPAN = 1
  const maxDx = Math.max(point.x, w - point.x) || 1;
  const bars = Array.from({ length: N }, (_, i) => {
    const x0 = Math.round((i * w) / N);
    const x1 = Math.round(((i + 1) * w) / N);
    return {
      x0,
      x1,
      delay: (Math.abs((x0 + x1) / 2 - point.x) / maxDx) * 0.42 + Math.random() * 0.08,
      phase: Math.random() * Math.PI * 2,
      freq: 14 + Math.random() * 12,
      peak: 0,
    };
  });

  // The app's own default gradient: bass, mids and treble colors, left to right.
  const stops = ["#00FFFF", "#5078FF", "#FF32C8"].map(hexToRgb);
  const colorAt = (x: number, a: number) => {
    const k = clamp01(x / w);
    const seg = k < 0.5 ? 0 : 1;
    const t = (k - seg * 0.5) * 2;
    const [from, to] = [stops[seg], stops[seg + 1]];
    return `rgba(${from.map((v, i) => Math.round(lerp(v, to[i], t))).join(",")},${a})`;
  };
  const FAR = 100000; // the old page is taller than the screen

  prev.style.zIndex = "5";
  cur.style.clipPath = "path('M0 0Z')";

  let last = 0;
  await tween(1000, run, (t) => {
    const dt = t - last;
    last = t;
    let rects = "";
    g.clearRect(0, 0, w, h);
    for (const b of bars) {
      const p = clamp01((t - b.delay) / SPAN);
      if (p <= 0) continue;
      const bw = b.x1 - b.x0;
      if (p >= 1) {
        rects += `M${b.x0} 0H${b.x1}V${h}H${b.x0}Z`;
        continue;
      }
      // Rise to full height, bouncing on the way like a live spectrum.
      const bounce = Math.sin(b.phase + t * b.freq) * 0.16 * Math.sin(Math.PI * p);
      const level = clamp01(easeInOutCubic(p) + bounce);
      const height = Math.floor((level * h) / STEP) * STEP;
      if (height > 0) rects += `M${b.x0} ${h - height}H${b.x1}V${h}H${b.x0}Z`;

      // Cap: the top few block rows glow, fading down the bar.
      const fadeOut = 1 - Math.pow(p, 3);
      for (let r = 0; r < 3 && r * STEP < height; r++) {
        g.fillStyle = colorAt(b.x0, [0.95, 0.45, 0.18][r] * fadeOut);
        g.fillRect(b.x0 + 1, h - height + r * STEP + 1, bw - 2, STEP - 3);
      }
      // Peak marker: jumps up with the bar, falls back slowly.
      b.peak = Math.max(height, b.peak - dt * h * 0.9);
      if (b.peak > height + STEP) {
        g.fillStyle = colorAt(b.x0, 0.85 * fadeOut);
        g.fillRect(b.x0 + 1, h - b.peak - 4, bw - 2, 3);
      }
    }
    cur.style.clipPath = `path('${rects || "M0 0Z"}')`;
    prev.style.clipPath = `path(evenodd, 'M0 0H${w}V${FAR}H0Z${rects}')`;
  });
}

const RUNNERS: Record<Variant, (ctx: Ctx) => Promise<void>> = { expand, ping, mosaic, playhead, spectrum, fade };

// ---------- component ----------

// The layout's children render whatever route the router context points at,
// so a leaving page would show the new route. This holds the context from
// the last render before the page was frozen.
function FrozenRouter({ frozen, children }: { frozen: boolean; children: React.ReactNode }) {
  const context = useContext(LayoutRouterContext);
  const held = useRef(context);
  if (!frozen) held.current = context;
  return <LayoutRouterContext.Provider value={held.current}>{children}</LayoutRouterContext.Provider>;
}

const SCROLL_KEYS = new Set([" ", "PageUp", "PageDown", "Home", "End", "ArrowUp", "ArrowDown"]);

const projectSlug = (path: string) => (path.startsWith("/projects/") ? path.split("/")[2] : null);

export default function PageTransition({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  // Pages are keyed by path and always rendered with the same structure, so
  // the outgoing page keeps its DOM and state instead of remounting (which
  // would replay its entrance animations and leave it blank while it leaves).
  const [state, setState] = useState<{
    pathname: string;
    prev: { key: string; node: React.ReactNode } | null;
    lastChildren: React.ReactNode;
    prevScroll: number;
    variant: Variant;
    back: boolean;
    slug: string;
  }>({
    pathname,
    prev: null,
    lastChildren: children,
    prevScroll: 0,
    variant: "fade",
    back: false,
    slug: "",
  });

  const currentRef = useRef<HTMLDivElement>(null);
  const prevRef = useRef<HTMLDivElement>(null);
  const layerRef = useRef<HTMLDivElement>(null);
  const pointer = useRef({ x: 0, y: 0, at: -Infinity });

  // Synchronous state update during render to prevent layout flashes
  if (pathname !== state.pathname) {
    const to = projectSlug(pathname);
    const from = projectSlug(state.pathname);
    const back = !to && !!from;
    const slug = (to ?? from) || "";

    setState({
      pathname,
      prev: { key: state.pathname, node: state.lastChildren },
      lastChildren: children,
      prevScroll: typeof window !== "undefined" ? window.scrollY : 0,
      variant: VARIANT_BY_PROJECT[slug] ?? "fade",
      back,
      slug,
    });
  } else if (children !== state.lastChildren) {
    setState((s) => ({ ...s, lastChildren: children }));
  }

  // Remember where the last click happened; transitions start from there.
  useEffect(() => {
    const onDown = (e: PointerEvent) => {
      pointer.current = { x: e.clientX, y: e.clientY, at: performance.now() };
    };
    window.addEventListener("pointerdown", onDown, { capture: true });
    return () => window.removeEventListener("pointerdown", onDown, { capture: true });
  }, []);

  useLayoutEffect(() => {
    const cur = currentRef.current;
    const prev = prevRef.current;
    const layer = layerRef.current;
    if (!state.prev || !cur || !prev || !layer) return;

    window.scrollTo(0, 0);

    // The old-page wrapper is reused if a navigation interrupts another one.
    for (const prop of ["clipPath", "opacity", "visibility", "zIndex", "maskImage"] as const) prev.style[prop] = "";
    prev.style.removeProperty("-webkit-mask-image");

    // A click from the last moment, else the focused element (keyboard), else the center.
    let point = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
    if (performance.now() - pointer.current.at < 1500) {
      point = { x: pointer.current.x, y: pointer.current.y };
    } else if (document.activeElement && document.activeElement !== document.body) {
      const r = document.activeElement.getBoundingClientRect();
      point = { x: r.left + r.width / 2, y: r.top + r.height / 2 };
    }

    // Hold the page still while the transition plays. The effects are drawn
    // for the screen as it is now; scrolling (often a wheel or trackpad still
    // coasting from the old page) would slide the two pages out from under
    // them. Blocking the input rather than hiding overflow keeps the
    // scrollbar, so nothing reflows.
    const block = (e: Event) => e.preventDefault();
    const blockKeys = (e: KeyboardEvent) => {
      if (SCROLL_KEYS.has(e.key) && !(e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement)) e.preventDefault();
    };
    const pin = () => {
      if (window.scrollY !== 0) window.scrollTo(0, 0);
    };
    window.addEventListener("wheel", block, { passive: false });
    window.addEventListener("touchmove", block, { passive: false });
    window.addEventListener("keydown", blockKeys);
    window.addEventListener("scroll", pin); // a dragged scrollbar can't be blocked
    const unlock = () => {
      window.removeEventListener("wheel", block);
      window.removeEventListener("touchmove", block);
      window.removeEventListener("keydown", blockKeys);
      window.removeEventListener("scroll", pin);
    };

    const run = { cancelled: false };
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const variant = reduce ? "fade" : state.variant;

    RUNNERS[variant]({
      cur,
      prev,
      layer,
      run,
      back: state.back,
      slug: state.slug,
      accent: projects[state.slug]?.accent ?? "#a1a1aa",
      point,
    }).then(() => {
      unlock();
      if (!run.cancelled) setState((s) => ({ ...s, prev: null }));
    });

    return () => {
      run.cancelled = true;
      unlock();
      layer.replaceChildren();
      for (const prop of ["clipPath", "opacity", "visibility", "zIndex", "maskImage"] as const) cur.style[prop] = "";
      cur.style.removeProperty("-webkit-mask-image");
    };
  }, [state.prev, state.variant, state.back, state.slug]);

  const pages = [
    ...(state.prev && state.prev.key !== state.pathname ? [{ ...state.prev, isPrev: true }] : []),
    { key: state.pathname, node: state.lastChildren, isPrev: false },
  ];

  return (
    // overflow-x-clip, not -hidden: hidden would make this a vertical scroll
    // container too, which grows its own scrollbar while a taller page leaves.
    <div className="relative w-full min-h-screen overflow-x-clip">
      {pages.map((page) => (
        <div
          key={page.key}
          ref={page.isPrev ? prevRef : currentRef}
          className={
            page.isPrev
              ? "absolute inset-x-0 top-0 w-full h-lvh overflow-hidden pointer-events-none"
              : "relative w-full min-h-screen z-20"
          }
          aria-hidden={page.isPrev || undefined}
        >
          {/* Keeps the old page where it was scrolled to while it leaves. A
              margin, not a transform: a transform would become the containing
              block of the page's fixed elements (the back button) and move them. */}
          <div style={{ marginTop: page.isPrev ? -state.prevScroll : undefined }}>
            <FrozenRouter frozen={page.isPrev}>{page.node}</FrozenRouter>
          </div>
        </div>
      ))}
      <div ref={layerRef} className="fixed inset-0 z-[60] pointer-events-none" aria-hidden="true" />
    </div>
  );
}
