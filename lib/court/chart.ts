/**
 * Geometry for the home page chart: a Kirk Goldsberry style hexbin over an
 * NBA half court, cropped just past the top of the arc. Pure functions, no DOM.
 *
 * Units are feet: x runs -25..25 from the middle of the court, y runs up from
 * the baseline, and the hoop sits at (0, 5.25). The baseline is at the bottom
 * of the picture.
 */
import type { CareerSpot, SpotId } from "@/constants/career";

const COURT_WIDTH = 50;
/** How much of the half court the chart shows, in feet from the baseline. */
const VIEW_DEPTH = 36;
const HOOP_Y = 5.25;
/** SVG units per foot. */
const SCALE = 10;
export const VIEW_W = COURT_WIDTH * SCALE;
export const VIEW_H = VIEW_DEPTH * SCALE;
/** Hex radius in feet (center to corner). */
const HEX_R = 0.98;
/** Hexes stop here so the top labels have room. */
const HEX_TOP = 33.2;
/** The corner labels (Fire and Herd) sit here, so no hexes are drawn behind them. */
const underCornerLabel = (x: number, y: number) => Math.abs(x) > 21.8 && y > 14.2 && y < 17.8;
const THREE_R = 23.75;

export const toSvg = (x: number, y: number): readonly [number, number] => [
  (x + COURT_WIDTH / 2) * SCALE,
  (VIEW_DEPTH - y) * SCALE,
];

/** Percent of the chart's width and height, for HTML laid over the SVG. */
export const toPct = (x: number, y: number): { readonly left: string; readonly top: string } => {
  const [sx, sy] = toSvg(x, y);
  return { left: `${((sx / VIEW_W) * 100).toFixed(2)}%`, top: `${((sy / VIEW_H) * 100).toFixed(2)}%` };
};

/** Which career spot's zone a court position falls in. */
const zoneOf = (x: number, y: number): SpotId => {
  const d = Math.hypot(x, y - HOOP_Y);
  const three = (Math.abs(x) >= 21.5 && y <= 14) || (y > 14 && d >= THREE_R);
  if (three) {
    if (y <= 14) return x < 0 ? "fire" : "herd";
    if (x < -10) return "iceberg";
    if (x > 10) return "bsquared";
    return "atomic";
  }
  if (d <= 8.5 || (Math.abs(x) <= 8 && y <= 12)) return "pogo";
  if (Math.abs(x) <= 6 && y > 12) return "northwestern";
  return x < 0 ? "bashkit" : "jzbui";
};

/** Small seeded noise so the chart looks the same on every load. */
const noise = (q: number, s: number, salt = 0): number => {
  let t = (Math.imul(q + 1000, 73856093) ^ Math.imul(s + 1000, 19349663) ^ Math.imul(salt + 7, 83492791)) >>> 0;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

type ChartHex = {
  readonly key: string;
  readonly spotId: SpotId;
  readonly cx: number;
  readonly cy: number;
  /** Its outline, and its color. */
  readonly d: string;
  readonly fill: string;
  /** Distance from the hoop in feet, for the opening animation. */
  readonly dist: number;
};

/** The centers of the grid's cells that are within `reach` feet of the middle of the court, row by row. */
function* cells(reach: number) {
  const w = Math.sqrt(3) * HEX_R;
  for (let s = 0; 0.9 + 1.5 * HEX_R * s <= HEX_TOP; s++) {
    for (let q = -40; q <= 40; q++) {
      const x = w * (q + s / 2);
      if (Math.abs(x) <= reach) yield { q, s, x, y: 0.9 + 1.5 * HEX_R * s };
    }
  }
}

/**
 * One hex per court cell where a spot reaches. Cells close to a
 * spot's center are bigger and more likely to be drawn, so each zone reads as
 * a cluster that fades at its edges, like a real shot chart.
 */
export const chartHexes = (spots: ReadonlyArray<CareerSpot>): ReadonlyArray<ChartHex> => {
  const byId = new Map(spots.map((spot) => [spot.id, spot]));
  const out: Array<ChartHex> = [];
  for (const { q, s, x, y } of cells(COURT_WIDTH / 2 - 0.9)) {
    if (underCornerLabel(x, y)) continue;
    const spot = byId.get(zoneOf(x, y));
    if (spot === undefined) continue;
    const reach = spot.spread * 3.2;
    const d = Math.hypot(x - spot.x, y - spot.y);
    const density = spot.size * Math.exp(-((d / reach) ** 2));
    const n = noise(q, s);
    if (density * (0.55 + 0.9 * n) < 0.2) continue;
    const [cx, cy] = toSvg(x, y);
    const size = Math.min(1, 0.38 + 0.62 * Math.min(1, density * (0.7 + 0.6 * noise(q, s, 1))));
    const heat = Math.max(-1, Math.min(1, spot.heat + (noise(q, s, 2) - 0.5) * 0.3));
    out.push({
      key: `${q},${s}`,
      spotId: spot.id,
      cx,
      cy,
      d: hexAt(cx, cy, size),
      fill: heatColor(heat),
      dist: Math.hypot(x, y - HOOP_Y),
    });
  }
  return out;
};

/**
 * One path per spot covering its hexes and every empty cell they are nearest
 * to, so a finger can land near a cluster instead of on a hex a few pixels wide.
 */
export const zonePaths = (
  hexes: ReadonlyArray<ChartHex>
): ReadonlyArray<{ readonly spotId: SpotId; readonly d: string }> => {
  const r = HEX_R * SCALE;
  const side = ((Math.sqrt(3) * HEX_R * SCALE) / 2).toFixed(1);
  const cell = `l${side},${r / 2}v${r}l-${side},${r / 2}l-${side},-${r / 2}v-${r}z`;
  const zones = new Map<SpotId, string>();
  for (const { x, y } of cells(COURT_WIDTH / 2)) {
    const [cx, cy] = toSvg(x, y);
    let nearest: SpotId | undefined;
    let best = Infinity;
    for (const hex of hexes) {
      const d = Math.hypot(hex.cx - cx, hex.cy - cy);
      if (d < best) [nearest, best] = [hex.spotId, d];
    }
    if (nearest === undefined) continue;
    zones.set(nearest, `${zones.get(nearest) ?? ""}M${cx.toFixed(1)},${(cy - r).toFixed(1)}${cell}`);
  }
  return [...zones].map(([spotId, d]) => ({ spotId, d }));
};

/** A pointy-top hex outline at (cx, cy), `k` times a full cell. */
const hexAt = (cx: number, cy: number, k: number): string => {
  const r = HEX_R * SCALE * k * 0.97;
  const pts = Array.from({ length: 6 }, (_, i) => {
    const a = (Math.PI / 180) * (60 * i - 30);
    return `${(cx + r * Math.cos(a)).toFixed(1)},${(cy + r * Math.sin(a)).toFixed(1)}`;
  });
  return `M${pts.join("L")}Z`;
};

/** Cool to warm, in the colors of Goldsberry's charts. */
const STOPS: ReadonlyArray<readonly [number, readonly [number, number, number]]> = [
  [-1, [74, 84, 168]],
  [-0.55, [96, 138, 199]],
  [-0.15, [168, 212, 226]],
  [0.2, [246, 190, 132]],
  [0.55, [238, 128, 88]],
  [1, [178, 32, 62]],
];

/** Goldsberry uses a few flat colors, not a smooth ramp, so snap to the nearest stop. */
export const heatColor = (heat: number): string => {
  let best = STOPS[0]!;
  for (const stop of STOPS) if (Math.abs(stop[0] - heat) < Math.abs(best[0] - heat)) best = stop;
  const [r, g, b] = best[1];
  return `rgb(${r}, ${g}, ${b})`;
};

const pt = (x: number, y: number) => toSvg(x, y).map((v) => v.toFixed(1)).join(",");

const arc = (cx: number, cy: number, r: number, a0: number, a1: number, steps = 48) => {
  const pts: Array<string> = [];
  for (let i = 0; i <= steps; i++) {
    const a = a0 + ((a1 - a0) * i) / steps;
    pts.push(pt(cx + r * Math.cos(a), cy + r * Math.sin(a)));
  }
  return `M${pts.join("L")}`;
};

/** Solid court lines, as SVG path data. */
export const courtLines = (): ReadonlyArray<string> => {
  const cornerY = HOOP_Y + Math.sqrt(THREE_R ** 2 - 22 ** 2);
  const a0 = Math.atan2(cornerY - HOOP_Y, 22);
  const ticks = [7, 8, 11, 14].flatMap((y) => [
    `M${pt(-8, y)}L${pt(-8.7, y)}`,
    `M${pt(8, y)}L${pt(8.7, y)}`,
  ]);
  return [
    `M${pt(-25, 0)}L${pt(25, 0)}`,
    `M${pt(-8, 0)}L${pt(-8, 19)}L${pt(8, 19)}L${pt(8, 0)}`,
    arc(0, 19, 6, 0, Math.PI),
    `M${pt(-22, 0)}L${pt(-22, cornerY)}`,
    `M${pt(22, 0)}L${pt(22, cornerY)}`,
    arc(0, HOOP_Y, THREE_R, a0, Math.PI - a0, 96),
    arc(0, HOOP_Y, 4, 0, Math.PI),
    `M${pt(-3, 4)}L${pt(3, 4)}`,
    ...ticks,
  ];
};

/** The bottom half of the free throw circle, drawn dashed. */
export const dashedLines = (): ReadonlyArray<string> => [arc(0, 19, 6, Math.PI, 2 * Math.PI)];

const [rimX, rimY] = toSvg(0, HOOP_Y);
export const RIM = { cx: rimX, cy: rimY, r: 0.75 * SCALE } as const;

/**
 * Makes a straight-edged path look drawn by hand: each segment is cut into
 * short pieces and the joins wander a little to either side. `seed` gives a
 * second pass a different wobble.
 */
export const sketch = (d: string, seed: number): string =>
  d
    .split("M")
    .filter((part) => part.trim() !== "")
    .map((part, partIndex) => {
      const pts = part.split("L").map((p) => p.split(",").map(Number) as [number, number]);
      const out: Array<string> = [];
      let k = 0;
      for (let i = 0; i < pts.length; i++) {
        const [x, y] = pts[i]!;
        if (i === 0) {
          out.push(`${x.toFixed(1)},${y.toFixed(1)}`);
          continue;
        }
        const [px, py] = pts[i - 1]!;
        const len = Math.hypot(x - px, y - py);
        const n = Math.max(1, Math.ceil(len / 14));
        const nx = -(y - py) / (len || 1);
        const ny = (x - px) / (len || 1);
        for (let j = 1; j <= n; j++) {
          const t = j / n;
          k += 1;
          const wobble =
            j === n && i === pts.length - 1
              ? 0
              : Math.sin(seed * 1.7 + partIndex * 2.3 + k * 0.55) * 0.9 +
                (noise(k, partIndex, seed) - 0.5) * 0.8;
          out.push(
            `${(px + (x - px) * t + nx * wobble).toFixed(1)},${(py + (y - py) * t + ny * wobble).toFixed(1)}`
          );
        }
      }
      return `M${out.join("L")}`;
    })
    .join("");
