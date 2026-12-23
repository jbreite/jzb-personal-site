/**
 * Court and hexbin geometry for the career shot chart. Pure functions, no DOM.
 * Units are feet on an NBA half court: x runs -25..25 from the center line,
 * y runs 0..47 from the baseline, and the hoop sits at (0, 5.25).
 */
import type { CareerSpot } from "../../constants/career";

export const COURT_WIDTH = 50;
export const COURT_DEPTH = 47;
export const HOOP_Y = 5.25;
/** Pixels per foot in the SVG viewBox. */
export const SCALE = 10;
/** Hex radius in feet (center to corner). */
export const HEX_RADIUS = 1.35;

export type Hex = {
  readonly key: string;
  /** Center in SVG units. */
  readonly cx: number;
  readonly cy: number;
  readonly count: number;
  /** Weighted heat of the shots in the hex, -1..1. */
  readonly heat: number;
  /** The spot with the most shots in this hex. */
  readonly spotId: string;
};

/** Small seeded PRNG (mulberry32) so the chart is the same on every load. */
const rng = (seed: number) => {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

const hashId = (id: string) =>
  [...id].reduce((h, c) => (Math.imul(h, 31) + c.charCodeAt(0)) >>> 0, 7);

/** Court feet to SVG units, with the baseline at the bottom. */
export const toSvg = (x: number, y: number): readonly [number, number] => [
  (x + COURT_WIDTH / 2) * SCALE,
  (COURT_DEPTH - y) * SCALE,
];

type Shot = { readonly x: number; readonly y: number; readonly spot: CareerSpot };

export const shotsFor = (spot: CareerSpot): ReadonlyArray<Shot> => {
  const next = rng(hashId(spot.id));
  const out: Array<Shot> = [];
  for (let i = 0; i < spot.volume; i++) {
    // Box-Muller for a soft, round cluster.
    const u = Math.max(next(), 1e-6);
    const v = next();
    const r = Math.sqrt(-2 * Math.log(u)) * spot.spread * 0.7;
    const t = 2 * Math.PI * v;
    const x = Math.min(24.4, Math.max(-24.4, spot.x + r * Math.cos(t)));
    const y = Math.min(COURT_DEPTH - 0.6, Math.max(0.6, spot.y + r * Math.sin(t)));
    out.push({ x, y, spot });
  }
  return out;
};

/** Bin shots into pointy-top hexes (axial coordinates). */
export const hexbin = (spots: ReadonlyArray<CareerSpot>): ReadonlyArray<Hex> => {
  const r = HEX_RADIUS;
  const w = Math.sqrt(3) * r;
  const bins = new Map<
    string,
    { q: number; s: number; count: number; heat: number; bySpot: Map<string, number> }
  >();
  for (const spot of spots) {
    for (const shot of shotsFor(spot)) {
      // Pixel to axial (pointy-top), then cube rounding.
      const qf = (shot.x * Math.sqrt(3) / 3 - shot.y / 3) / r;
      const sf = (shot.y * 2 / 3) / r;
      let q = Math.round(qf);
      let s = Math.round(sf);
      const zf = -qf - sf;
      const z = Math.round(zf);
      const dq = Math.abs(q - qf);
      const ds = Math.abs(s - sf);
      const dz = Math.abs(z - zf);
      if (dq > ds && dq > dz) q = -s - z;
      else if (ds > dz) s = -q - z;
      const key = `${q},${s}`;
      const bin = bins.get(key) ?? { q, s, count: 0, heat: 0, bySpot: new Map() };
      bin.count += 1;
      bin.heat += spot.heat;
      bin.bySpot.set(spot.id, (bin.bySpot.get(spot.id) ?? 0) + 1);
      bins.set(key, bin);
    }
  }
  return [...bins.entries()].map(([key, bin]) => {
    const x = w * (bin.q + bin.s / 2);
    const y = 1.5 * r * bin.s;
    const [cx, cy] = toSvg(x, y);
    const spotId = [...bin.bySpot.entries()].sort((a, b) => b[1] - a[1])[0]![0];
    return { key, cx, cy, count: bin.count, heat: bin.heat / bin.count, spotId };
  });
};

/** Hex outline path centered at (0, 0), scaled by `k` (0..1). */
export const hexPath = (k: number): string => {
  const r = HEX_RADIUS * SCALE * k;
  const pts = Array.from({ length: 6 }, (_, i) => {
    const a = (Math.PI / 180) * (60 * i - 30);
    return `${(r * Math.cos(a)).toFixed(2)},${(r * Math.sin(a)).toFixed(2)}`;
  });
  return `M${pts.join("L")}Z`;
};

/** Goldsberry-style size: low-volume hexes shrink, busy ones fill the cell. */
export const hexScale = (count: number, max: number): number =>
  0.35 + 0.6 * Math.sqrt(count / max);

/** Cold-to-hot scale, blue through pale yellow to red. */
const STOPS: ReadonlyArray<readonly [number, readonly [number, number, number]]> = [
  [-1, [44, 105, 176]],
  [-0.4, [130, 175, 214]],
  [0, [246, 228, 150]],
  [0.45, [242, 142, 64]],
  [1, [196, 40, 40]],
];

export const heatColor = (heat: number): string => {
  const h = Math.max(-1, Math.min(1, heat));
  for (let i = 1; i < STOPS.length; i++) {
    const [h1, c1] = STOPS[i]!;
    const [h0, c0] = STOPS[i - 1]!;
    if (h <= h1) {
      const t = (h - h0) / (h1 - h0);
      const c = c0.map((v, j) => Math.round(v + (c1[j]! - v) * t));
      return `rgb(${c[0]}, ${c[1]}, ${c[2]})`;
    }
  }
  return "rgb(196, 40, 40)";
};

export const legendStops = [-1, -0.5, 0, 0.5, 1] as const;

/** Half-court line paths in SVG units (NBA dimensions). */
export const courtLines = (): ReadonlyArray<string> => {
  const p = (x: number, y: number) => toSvg(x, y).map((v) => v.toFixed(1)).join(",");
  const arc = (cx: number, cy: number, rad: number, a0: number, a1: number, steps = 48) => {
    const pts: Array<string> = [];
    for (let i = 0; i <= steps; i++) {
      const a = a0 + ((a1 - a0) * i) / steps;
      pts.push(p(cx + rad * Math.cos(a), cy + rad * Math.sin(a)));
    }
    return `M${pts.join("L")}`;
  };
  // Three-point arc meets the 22 ft corner lines at y where x = ±22.
  const threeR = 23.75;
  const cornerY = HOOP_Y + Math.sqrt(threeR ** 2 - 22 ** 2);
  const a0 = Math.atan2(cornerY - HOOP_Y, 22);
  return [
    // Outer half court.
    `M${p(-25, 0)}L${p(25, 0)}L${p(25, COURT_DEPTH)}L${p(-25, COURT_DEPTH)}Z`,
    // Paint (16 ft wide, 19 ft deep).
    `M${p(-8, 0)}L${p(-8, 19)}L${p(8, 19)}L${p(8, 0)}`,
    // Free throw circle (top half solid).
    arc(0, 19, 6, 0, Math.PI),
    // Corner threes and arc.
    `M${p(-22, 0)}L${p(-22, cornerY)}`,
    `M${p(22, 0)}L${p(22, cornerY)}`,
    arc(0, HOOP_Y, threeR, a0, Math.PI - a0, 80),
    // Restricted area.
    arc(0, HOOP_Y, 4, 0, Math.PI),
    // Backboard.
    `M${p(-3, 4)}L${p(3, 4)}`,
    // Center circle at half court.
    arc(0, COURT_DEPTH, 6, Math.PI, 2 * Math.PI),
  ];
};

export const hoop = (): { readonly cx: number; readonly cy: number; readonly r: number } => {
  const [cx, cy] = toSvg(0, HOOP_Y);
  return { cx, cy, r: 0.75 * SCALE };
};

// ---------------------------------------------------------------------------
// The playable court: every hex cell on the half court, and which career spot
// (zone) it belongs to.
// ---------------------------------------------------------------------------

export type Cell = {
  readonly key: string;
  /** Center in feet. */
  readonly x: number;
  readonly y: number;
  /** Center in SVG units. */
  readonly cx: number;
  readonly cy: number;
  /** The career spot whose zone holds this cell. */
  readonly spotId: string;
  readonly three: boolean;
};

const THREE_R = 23.75;

/** Which career spot a court position belongs to. */
export const zoneOf = (x: number, y: number): { readonly spotId: string; readonly three: boolean } => {
  const d = Math.hypot(x, y - HOOP_Y);
  if (y > 38) return { spotId: "next", three: true };
  // The corners are a little wider than the real 3 ft strip, so they can be hit.
  const three = (Math.abs(x) >= 20.5 && y <= 14) || (y > 14 && d >= THREE_R);
  if (three) {
    if (y <= 14) return { spotId: x < 0 ? "fire" : "herd", three };
    if (x < -9) return { spotId: "iceberg", three };
    if (x > 9) return { spotId: "bsquared", three };
    return { spotId: "atomic", three };
  }
  if (d <= 9 || (Math.abs(x) <= 8 && y <= 13)) return { spotId: "pogo", three };
  if (Math.abs(x) <= 5 && y > 13) return { spotId: "northwestern", three };
  return { spotId: x < 0 ? "bashkit" : "jzbui", three };
};

/** All hex cells whose centers fall on the half court. */
export const courtCells = (): ReadonlyArray<Cell> => {
  const r = HEX_RADIUS;
  const w = Math.sqrt(3) * r;
  const cells: Array<Cell> = [];
  for (let s = 0; 1.5 * r * s <= COURT_DEPTH - 0.6; s++) {
    for (let q = -40; q <= 40; q++) {
      const x = w * (q + s / 2);
      const y = 1.5 * r * s;
      if (Math.abs(x) > COURT_WIDTH / 2 - 0.6 || y < 0.6) continue;
      const [cx, cy] = toSvg(x, y);
      const zone = zoneOf(x, y);
      cells.push({ key: `${q},${s}`, x, y, cx, cy, spotId: zone.spotId, three: zone.three });
    }
  }
  return cells;
};

/** The cell nearest to a point in feet, optionally only among cells in a direction. */
export const nearestCell = (
  cells: ReadonlyArray<Cell>,
  x: number,
  y: number
): Cell => {
  let best = cells[0]!;
  let bestD = Infinity;
  for (const cell of cells) {
    const d = (cell.x - x) ** 2 + (cell.y - y) ** 2;
    if (d < bestD) {
      bestD = d;
      best = cell;
    }
  }
  return best;
};

/** The neighbouring cell one step in a direction, or the same cell at the edge. */
export const stepCell = (
  cells: ReadonlyArray<Cell>,
  from: Cell,
  dx: number,
  dy: number
): Cell => {
  const step = Math.sqrt(3) * HEX_RADIUS;
  const target = nearestCell(cells, from.x + dx * step, from.y + dy * step);
  return target;
};

const BASE_CHANCE: Record<string, number> = {
  rim: 0.55,
  mid: 0.42,
  line: 0.46,
  corner3: 0.39,
  three: 0.36,
  logo: 0.12,
};

/** Make chance from a spot: base by shot type, nudged by the spot's heat. */
export const makeChance = (kind: string, heat: number, onFire: boolean): number =>
  Math.max(0.05, Math.min(0.9, (BASE_CHANCE[kind] ?? 0.4) + 0.15 * heat + (onFire ? 0.08 : 0)));
