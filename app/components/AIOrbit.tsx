"use client";

import React, { useEffect, useRef } from "react";

// ─── Constants ────────────────────────────────────────────────────────────────

const SPIN_DPS = 28;
const CYCLE_DEGREES = 360 * 2.5;
const SPHERE_R  = 260;
const CANVAS_W  = 730;
const CANVAS_H  = 710;
const CX = CANVAS_W / 2;
const CY = CANVAS_H / 2;

// ─── Node config ──────────────────────────────────────────────────────────────

interface SpherePoint {
  id: string;
  lat: number;
  lng: number;
  kind: "dot" | "pill";
  label?: string;
  activationProgress: number;
}

const PILL_SOURCE: [string, string, number, number][] = [
  ["p0", "NIE / TIE", 25, 0],
  ["p1", "Anmeldung", -5, 0],
  ["p2", "Titre de séjour", -18, 22],
  ["p3", "BSN", 40, 30],
  ["p4", "Meldezettel", -32, 0],
  ["p5", "AHV-Nummer", 10, 112],
  ["p6", "Tax residence", -45, 45],
  ["p7", "Empadronamiento", -18, 157],
  ["p8", "Mietvertrag", -45, 135],
  ["p9", "Quellensteuer", 40, 150],
  ["p10", "Visa status", -5, 180],
  ["p11", "Carte Vitale", -32, 60],
  ["p12", "DigiD", 10, 67],
  ["p13", "Steuer-ID", 25, 103],
  ["p14", "Digital certificate", -5, 135],
  ["p15", "Bürgeramt", -32, 120],
  ["p16", "Préfecture", 10, 22],
  ["p17", "Cl@ve", 50, 60],
  ["p18", "Modelo 303", -18, 112],
  ["p19", "Passport", 40, 330],
  ["p20", "Aufenthaltstitel", -18, 202],
  ["p21", "Zorgverzekering", 10, 157],
  ["p22", "Seguridad Social", -5, 45],
  ["p23", "e-card", 25, 206],
  ["p24", "Employment contract", -45, 225],
  ["p25", "Driving licence", 40, 90],
  ["p26", "FranceConnect", 10, 202],
  ["p27", "Birth certificate", -5, 225],
  ["p28", "Bank account", -32, 180],
  ["p29", "Krankenkasse", 25, 155],
  ["p30", "Pension", -18, 67],
  ["p31", "Avis d'imposition", -45, 315],
  ["p32", "Gemeente", 10, 247],
  ["p33", "Autónomo", -5, 315],
  ["p34", "ELSTER", 25, 258],
  ["p35", "Ausweis B", -32, 240],
  ["p36", "Verblijfsvergunning", -18, 292],
  ["p37", "ID Austria", 50, 180],
  ["p38", "Kindergeld", -18, 247],
  ["p39", "School enrolment", 40, 210],
  ["p40", "Ayuntamiento", 10, 337],
  ["p41", "Steuererklärung", -5, 90],
  ["p42", "Family reunification", 25, 52],
  ["p43", "Consulate papers", 10, 292],
  ["p44", "Numéro fiscal", 25, 310],
  ["p45", "Police record", -18, 337],
  ["p46", "BundID", -5, 270],
  ["p47", "Attestation", 40, 270],
  ["p48", "Home insurance", -32, 300],
  ["p49", "M-aangifte", 50, 300],
];

const PILL_NODES: SpherePoint[] = PILL_SOURCE.map(([id, label, lat, lng], i) => ({
  id,
  label,
  lat,
  lng,
  kind: "pill" as const,
  activationProgress: 0.03 + (i / (PILL_SOURCE.length - 1)) * 0.93,
}));

function buildDotNodes(): SpherePoint[] {
  const N = 90;
  const goldenAngle = Math.PI * (3 - Math.sqrt(5));
  return Array.from({ length: N }, (_, i) => {
    const y     = 1 - (i / (N - 1)) * 2;
    const r     = Math.sqrt(Math.max(0, 1 - y * y));
    const theta = goldenAngle * i;
    const lat   = (Math.asin(Math.max(-1, Math.min(1, y))) * 180) / Math.PI;
    const lng   = ((Math.atan2(Math.sin(theta) * r, Math.cos(theta) * r) * 180) / Math.PI + 360) % 360;
    // Dot nodes activate early so the sphere silhouette is always visible
    return { id: `dot_${i}`, kind: "dot" as const, lat, lng, activationProgress: (i / N) * 0.88 };
  });
}

const ALL_NODES: SpherePoint[] = [...PILL_NODES, ...buildDotNodes()];

// ─── Pre-computed neighbor lists (max K=11 per node) ─────────────────────────

function angularDot(a: SpherePoint, b: SpherePoint): number {
  const la = (a.lat * Math.PI) / 180, lb = (b.lat * Math.PI) / 180;
  const dl = ((b.lng - a.lng) * Math.PI) / 180;
  return Math.sin(la) * Math.sin(lb) + Math.cos(la) * Math.cos(lb) * Math.cos(dl);
}

const MAX_K = 11;
const NEIGHBORS: number[][] =
  ALL_NODES.map(a =>
    ALL_NODES
      .map((b, id) => ({ id, d: b.id === a.id ? -2 : angularDot(a, b) }))
      .sort((x, y) => y.d - x.d)
      .slice(0, MAX_K)
      .map(x => x.id)
  );

// ─── Drawing ──────────────────────────────────────────────────────────────────

const PILL_H = 24;

/** Each label is drawn once to its own small canvas, then stamped every frame. */
function makePill(label: string, font: string, ratio: number) {
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d")!;
  const text = label.toUpperCase();
  ctx.font = font;
  const w = Math.ceil(ctx.measureText(text).width) + 34;
  canvas.width = w * ratio;
  canvas.height = PILL_H * ratio;
  ctx.scale(ratio, ratio);
  ctx.beginPath();
  ctx.roundRect(0.5, 0.5, w - 1, PILL_H - 1, PILL_H / 2);
  ctx.fillStyle = "#f4f4f5";
  ctx.fill();
  ctx.strokeStyle = "#000";
  ctx.stroke();
  ctx.fillStyle = "#000";
  ctx.beginPath();
  ctx.arc(13, PILL_H / 2, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.font = font;
  ctx.textBaseline = "middle";
  ctx.fillText(text, 22, PILL_H / 2 + 0.5);
  return { canvas, w };
}

function makeDot(active: boolean, ratio: number) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 8 * ratio;
  const ctx = canvas.getContext("2d")!;
  ctx.scale(ratio, ratio);
  const g = ctx.createRadialGradient(2.8, 2.8, 0, 2.8, 2.8, 6);
  g.addColorStop(0, active ? "#fff" : "#d1d5db");
  g.addColorStop(1, active ? "#000" : "#d1d5db");
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(4, 4, 4, 0, Math.PI * 2);
  ctx.fill();
  return canvas;
}

// ─── Main component ───────────────────────────────────────────────────────────

/**
 * Turning globe of official papers. It draws to a single canvas and never touches
 * React state while spinning, so it costs one paint per frame.
 */
export default function AIOrbit() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const ratio = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = CANVAS_W * ratio;
    canvas.height = CANVAS_H * ratio;

    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const dotOn = makeDot(true, ratio);
    const dotOff = makeDot(false, ratio);
    let pills: ReturnType<typeof makePill>[] = [];

    const count = ALL_NODES.length;
    const px = new Float32Array(count);
    const py = new Float32Array(count);
    const depth = new Float32Array(count);
    const alpha = new Float32Array(count);
    const active = new Uint8Array(count);
    const order = ALL_NODES.map((_, i) => i);

    let animId = 0;
    // Start part-way through, so the first look already shows a few papers.
    let angle = CYCLE_DEGREES * (still ? 0.98 : 0.3);
    let lastTime = 0;
    let visible = false;
    let disposed = false;

    const draw = () => {
      const p = (angle % CYCLE_DEGREES) / CYCLE_DEGREES;
      const liveK = Math.max(2, Math.round(2 + p * (MAX_K - 2)));

      ALL_NODES.forEach((n, i) => {
        const lat = (n.lat * Math.PI) / 180;
        const lng = ((n.lng + angle) * Math.PI) / 180;
        px[i] = CX + SPHERE_R * Math.cos(lat) * Math.cos(lng);
        py[i] = CY + SPHERE_R * Math.sin(lat);
        depth[i] = (Math.cos(lat) * Math.sin(lng) + 1) / 2;
        active[i] = p >= n.activationProgress ? 1 : 0;
        // Dots are always faintly visible so the sphere keeps its outline;
        // labels stay hidden until their turn.
        const t = active[i] ? Math.min(1, (p - n.activationProgress) / 0.04) : 0;
        alpha[i] = (n.kind === "dot" ? 0.1 + t * 0.9 : t) * (0.38 + depth[i] * 0.62);
      });

      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);

      ctx.strokeStyle = "#000";
      for (let i = 0; i < count; i++) {
        if (!active[i]) continue;
        let drawn = 0;
        for (const j of NEIGHBORS[i]) {
          if (drawn >= liveK) break;
          if (!active[j]) continue;
          drawn++;
          // The pair is drawn once, from its lower index, unless only one side lists it.
          if (j < i && NEIGHBORS[j].indexOf(i) !== -1 && NEIGHBORS[j].indexOf(i) < liveK) continue;
          ctx.globalAlpha = (alpha[i] + alpha[j]) * 0.225;
          ctx.lineWidth = Math.max(0.4, 0.55 * (depth[i] + depth[j]));
          ctx.beginPath();
          ctx.moveTo(px[i], py[i]);
          ctx.lineTo(px[j], py[j]);
          ctx.stroke();
        }
      }

      order.sort((a, b) => depth[a] - depth[b]);
      for (const i of order) {
        if (alpha[i] < 0.01) continue;
        const k = 0.52 + depth[i] * 0.48;
        ctx.globalAlpha = alpha[i];
        if (ALL_NODES[i].kind === "dot") {
          ctx.drawImage(active[i] ? dotOn : dotOff, px[i] - 4 * k, py[i] - 4 * k, 8 * k, 8 * k);
        } else if (pills[i]) {
          const w = pills[i].w * k;
          ctx.drawImage(pills[i].canvas, px[i] - w / 2, py[i] - (PILL_H * k) / 2, w, PILL_H * k);
        }
      }
      ctx.globalAlpha = 1;
    };

    const tick = (now: number) => {
      // A long gap (tab switch, slow frame) must not make the globe jump.
      angle += (Math.min(50, now - lastTime) / 1000) * SPIN_DPS;
      lastTime = now;
      draw();
      animId = requestAnimationFrame(tick);
    };

    const sync = () => {
      cancelAnimationFrame(animId);
      if (!visible || disposed) return;
      if (still) return draw();
      lastTime = performance.now();
      animId = requestAnimationFrame(tick);
    };

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    observer.observe(canvas);

    document.fonts.ready.then(() => {
      if (disposed) return;
      const font = `700 10px ${getComputedStyle(canvas).fontFamily}`;
      pills = PILL_NODES.map((n) => makePill(n.label ?? "", font, ratio));
      if (still) sync();
    });

    return () => {
      disposed = true;
      observer.disconnect();
      cancelAnimationFrame(animId);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="ai-orbit block h-auto w-full font-mono"
      style={{ maxWidth: CANVAS_W, aspectRatio: `${CANVAS_W} / ${CANVAS_H}`, filter: "none" }}
    />
  );
}
