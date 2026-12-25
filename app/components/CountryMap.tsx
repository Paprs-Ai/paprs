"use client";

import React, { memo, useEffect, useRef, useState } from "react";
import { ComposableMap, Geographies, Geography } from "react-simple-maps";
import { MAP_COUNTRIES, type MapCode } from "../data/countries";

// High-resolution 1:50m TopoJSON for detailed, sharp country boundaries
const geoUrl = "https://cdn.jsdelivr.net/npm/world-atlas@2/countries-50m.json";

const BY_MAP_NAME = new Map(MAP_COUNTRIES.map((c) => [c.mapName, c]));

const FILL = { live: "#a3a3a3", next: "#c6c6c6", building: "#dfdfdf", later: "#e9e9ea" } as const;

interface Geo {
  rsmKey: string;
  svgPath: string;
  properties: { name: string };
}

/** Every country outside the plan, merged into one path that never re-renders. */
const Land = memo(function Land({ geographies }: { geographies: Geo[] }) {
  const d = geographies
    .filter((g) => !BY_MAP_NAME.has(g.properties.name) && g.svgPath)
    .map((g) => g.svgPath)
    .join("");
  return <path d={d} fill="#f4f4f5" stroke="#fff" strokeWidth={0.9} />;
});

// ── The route: one closed loop from Barcelona through every city, launches first ──

const W = 1440;
const H = 900;
const SCALE = 1050;
const CENTER: [number, number] = [4.1, 46.9];
const LAP_MS = 11500;
/** Length of the trail as a share of the loop. */
const TRAIL = 0.19;
const STEPS = 60;
const TOUR: MapCode[] = ["ES", "DE", "CH", "FR", "NL", "AT", "CZ", "IT", "PT"];

type Point = [number, number];

const rad = (deg: number) => (deg * Math.PI) / 180;
const mercatorY = (lat: number) => Math.log(Math.tan(Math.PI / 4 + rad(lat) / 2));
/** Same projection as the map below, so the loop can be drawn on its own canvas. */
const project = ([lon, lat]: Point): Point => [
  W / 2 + SCALE * rad(lon - CENTER[0]),
  H / 2 - SCALE * (mercatorY(lat) - mercatorY(CENTER[1])),
];

const STOPS = TOUR.map((code) => project(MAP_COUNTRIES.find((c) => c.code === code)!.coords));

/** Direction through each stop: halfway between the way in and the way out, so turns are round. */
const HEADINGS = STOPS.map((p, i): Point => {
  const before = STOPS[(i + STOPS.length - 1) % STOPS.length];
  const after = STOPS[(i + 1) % STOPS.length];
  const inLen = Math.hypot(p[0] - before[0], p[1] - before[1]);
  const outLen = Math.hypot(after[0] - p[0], after[1] - p[1]);
  const x = (p[0] - before[0]) / inLen + (after[0] - p[0]) / outLen;
  const y = (p[1] - before[1]) / inLen + (after[1] - p[1]) / outLen;
  const len = Math.hypot(x, y) || 1;
  return [x / len, y / len];
});

/** Smooth closed curve through every stop, STEPS points per leg. */
const LOOP: Point[] = STOPS.flatMap((a, i) => {
  const next = (i + 1) % STOPS.length;
  const b = STOPS[next];
  const pull = Math.hypot(b[0] - a[0], b[1] - a[1]) * 1.1;
  return Array.from({ length: STEPS }, (_, k): Point => {
    const t = k / STEPS;
    const t2 = t * t;
    const t3 = t2 * t;
    const at = (n: 0 | 1) =>
      (2 * t3 - 3 * t2 + 1) * a[n] +
      (t3 - 2 * t2 + t) * pull * HEADINGS[i][n] +
      (3 * t2 - 2 * t3) * b[n] +
      (t3 - t2) * pull * HEADINGS[next][n];
    return [at(0), at(1)];
  });
});

const DISTANCE = LOOP.reduce<number[]>((acc, p, i) => {
  const next = LOOP[(i + 1) % LOOP.length];
  acc.push(acc[i] + Math.hypot(next[0] - p[0], next[1] - p[1]));
  return acc;
}, [0]);
const TOTAL = DISTANCE[LOOP.length];

/** Point at a share (0 to 1) of the loop, and the last stop passed. Even speed all the way round. */
function along(share: number): { p: Point; stop: number } {
  const d = (((share % 1) + 1) % 1) * TOTAL;
  let lo = 0;
  let hi = LOOP.length;
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1;
    if (DISTANCE[mid] <= d) lo = mid;
    else hi = mid;
  }
  const a = LOOP[lo];
  const b = LOOP[(lo + 1) % LOOP.length];
  const t = (d - DISTANCE[lo]) / (DISTANCE[lo + 1] - DISTANCE[lo]);
  return { p: [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], stop: Math.floor(lo / STEPS) };
}

const PAD = 40;
const BOX = {
  x: Math.min(...LOOP.map((p) => p[0])) - PAD,
  y: Math.min(...LOOP.map((p) => p[1])) - PAD,
  w: Math.max(...LOOP.map((p) => p[0])) - Math.min(...LOOP.map((p) => p[0])) + PAD * 2,
  h: Math.max(...LOOP.map((p) => p[1])) - Math.min(...LOOP.map((p) => p[1])) + PAD * 2,
};

/**
 * The moving dot and its trail. It has its own small canvas so the detailed map
 * underneath never repaints, and it only runs while it is on screen.
 */
function Comet({ onPass }: { onPass: (code: MapCode) => void }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const parent = canvas?.closest<HTMLElement>("[data-map]");
    const ctx = canvas?.getContext("2d");
    if (!canvas || !parent || !ctx || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let ratio = 1;
    let frame = 0;
    let last = 0;
    let elapsed = 0;
    let stop = 0;
    let lastScroll = 0;

    const place = () => {
      const { clientWidth: w, clientHeight: h } = parent;
      ratio = Math.max(w / W, h / H) * Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(BOX.w * ratio);
      canvas.height = Math.round(BOX.h * ratio);
    };

    const draw = (now: number) => {
      elapsed += Math.min(now - last, 50);
      last = now;
      const head = elapsed / LAP_MS;

      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.setTransform(ratio, 0, 0, ratio, -BOX.x * ratio, -BOX.y * ratio);

      // Rings leaving Barcelona.
      const ring = (elapsed % 2200) / 2200;
      ctx.beginPath();
      ctx.arc(STOPS[0][0], STOPS[0][1], 8 + ring * 24, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(0,0,0,${0.45 * (1 - ring)})`;
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // The trail is a row of overlapping dots, one per map unit, like a soft brush.
      // Each dot is faint enough that together they reach the wanted darkness.
      ctx.fillStyle = "#000";
      const dots = Math.round(TOTAL * TRAIL);
      for (let i = 1; i < dots; i++) {
        const f = i / dots;
        const width = 0.8 + 4 * f;
        const [x, y] = along(head - TRAIL * (1 - f)).p;
        ctx.globalAlpha = 1 - Math.pow(1 - 0.97 * f * f, 1 / Math.max(width, 1));
        ctx.beginPath();
        ctx.arc(x, y, width / 2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      const from = along(head).p;
      ctx.beginPath();
      ctx.arc(from[0], from[1], 11, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(0,0,0,0.12)";
      ctx.fill();
      ctx.beginPath();
      ctx.arc(from[0], from[1], 5.5, 0, Math.PI * 2);
      ctx.fillStyle = "#000";
      ctx.fill();

      // Lighting up a country repaints the map, so it waits while the page scrolls.
      const at = along(head).stop;
      if (at !== stop && now - lastScroll > 200) {
        stop = at;
        onPass(TOUR[at]);
      }
      frame = requestAnimationFrame(draw);
    };

    const onScroll = () => {
      lastScroll = performance.now();
    };
    const resize = new ResizeObserver(place);
    resize.observe(parent);
    const seen = new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      if (!entry.isIntersecting) return;
      last = performance.now();
      frame = requestAnimationFrame(draw);
    });
    seen.observe(parent);
    window.addEventListener("scroll", onScroll, { passive: true });
    place();
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      seen.disconnect();
      window.removeEventListener("scroll", onScroll);
    };
  }, [onPass]);

  return (
    <canvas
      ref={ref}
      className="map-layer absolute"
      style={{ left: BOX.x, top: BOX.y, width: BOX.w, height: BOX.h }}
      aria-hidden="true"
    />
  );
}

/** Where each name sits next to its city, so that no two names touch in any language. */
const NAME_AT: Record<MapCode, { x: number; y: number; textAnchor: "start" | "middle" | "end" }> = {
  ES: { x: -16, y: 6, textAnchor: "end" },
  DE: { x: 14, y: -16, textAnchor: "end" },
  CH: { x: 0, y: 28, textAnchor: "middle" },
  FR: { x: 0, y: -16, textAnchor: "middle" },
  AT: { x: 14, y: -16, textAnchor: "end" },
  NL: { x: -14, y: 6, textAnchor: "end" },
  PT: { x: 0, y: 28, textAnchor: "middle" },
  IT: { x: 14, y: 6, textAnchor: "start" },
  CZ: { x: 14, y: -14, textAnchor: "end" },
};

interface Shape {
  code: MapCode;
  d: string;
  box: { x: number; y: number; w: number; h: number };
}

/** Outline of a country and the part of the map it covers, without far-off islands. */
function toShape(code: MapCode, d: string): Shape {
  const points = [...d.matchAll(/(-?[\d.]+),(-?[\d.]+)/g)]
    .map((m) => [Number(m[1]), Number(m[2])])
    .filter(([x, y]) => x >= 0 && x <= W && y >= 0 && y <= H);
  const xs = points.map((p) => p[0]);
  const ys = points.map((p) => p[1]);
  const x = Math.floor(Math.min(...xs)) - 1;
  const y = Math.floor(Math.min(...ys)) - 1;
  return { code, d, box: { x, y, w: Math.ceil(Math.max(...xs)) + 1 - x, h: Math.ceil(Math.max(...ys)) + 1 - y } };
}

function ReportShapes({ geographies, onReady }: { geographies: Geo[]; onReady: (shapes: Shape[]) => void }) {
  useEffect(() => {
    const shapes = geographies.flatMap((g) => {
      const country = BY_MAP_NAME.get(g.properties.name);
      return country && g.svgPath ? [toShape(country.code, g.svgPath)] : [];
    });
    if (shapes.length) onReady(shapes);
  }, [geographies, onReady]);
  return null;
}

/** The detailed map. It is drawn once and never changes while the dot moves. */
const Base = memo(function Base({
  onReady,
}: {
  onReady: (shapes: Shape[]) => void;
}) {
  return (
    <ComposableMap
      projection="geoMercator"
      projectionConfig={{ scale: SCALE, center: CENTER }}
      width={W}
      height={H}
      preserveAspectRatio="xMidYMid slice"
      className="country-map h-full w-full select-none"
      aria-hidden="true"
    >
      <Geographies geography={geoUrl}>
        {({ geographies }) => (
          <>
            <ReportShapes geographies={geographies} onReady={onReady} />
            <Land geographies={geographies} />
            {geographies.map((geo) => {
              const country = BY_MAP_NAME.get(geo.properties.name);
              if (!country) return null;
              const style = {
                fill: FILL[country.status],
                stroke: "#fff",
                strokeWidth: 0.9,
                outline: "none",
              };
              return (
                <Geography
                  key={geo.rsmKey}
                  geography={geo}
                  tabIndex={-1}
                  style={{ default: style, hover: style, pressed: style }}
                />
              );
            })}
          </>
        )}
      </Geographies>
    </ComposableMap>
  );
});

export default memo(function CountryMap({
  selected,
  names,
  hq,
  onPass,
}: {
  selected: MapCode;
  names: Record<MapCode, string>;
  hq: string;
  onPass: (code: MapCode) => void;
}) {
  const [shapes, setShapes] = useState<Shape[]>([]);
  const root = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);

  // Lines the layers up with the map, which fills its box like "background-size: cover".
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const fit = new ResizeObserver(() => {
      const zoom = Math.max(el.clientWidth / W, el.clientHeight / H);
      const x = (el.clientWidth - W * zoom) / 2;
      const y = (el.clientHeight - H * zoom) / 2;
      if (stage.current) stage.current.style.transform = `translate(${x}px, ${y}px) scale(${zoom})`;
    });
    fit.observe(el);
    return () => fit.disconnect();
  }, []);

  return (
    <div ref={root} data-map className="relative h-full w-full overflow-hidden">
      <Base onReady={setShapes} />

      <div
        ref={stage}
        className="pointer-events-none absolute top-0 left-0 origin-top-left"
        style={{ width: W, height: H }}
        aria-hidden="true"
      >
        {/* Lit countries fade by opacity alone, so the map underneath is not redrawn. */}
        {shapes.map(({ code, d, box }) => (
          <svg
            key={code}
            viewBox={`${box.x} ${box.y} ${box.w} ${box.h}`}
            className="map-layer map-lit absolute"
            style={{ left: box.x, top: box.y, width: box.w, height: box.h, opacity: code === selected ? 1 : 0 }}
          >
            <path d={d} fill="#525252" stroke="#fff" strokeWidth={0.9} />
          </svg>
        ))}

        <svg viewBox={`0 0 ${W} ${H}`} className="map-layer absolute inset-0 h-full w-full">
          {MAP_COUNTRIES.map((c) => {
            const on = c.code === selected;
            const [x, y] = project(c.coords);
            return (
              <g key={c.code} transform={`translate(${x} ${y})`}>
                <circle r={on ? 6 : 4} fill={on ? "#fff" : "#000"} stroke={on ? "#000" : "#fff"} strokeWidth={2} />
                {c.code === "ES" && (
                  <text x={12} y={27} className="map-label">
                    {c.city} · {hq}
                  </text>
                )}
                <text {...NAME_AT[c.code]} className="map-label">
                  {names[c.code]}
                </text>
              </g>
            );
          })}
        </svg>

        <Comet onPass={onPass} />
      </div>
    </div>
  );
});
