/**
 * The sketched half court, as Effect UI view functions that the home page and
 * the project pages share. Each cluster of hexes is something Josh worked on;
 * size is how long, color is how it went (both made up for now).
 */
import type { Html } from "@effect/ui/html";
import { careerSpots, type CareerSpot } from "@/constants/career";
import {
  VIEW_H,
  VIEW_W,
  chartHexes,
  courtLines,
  dashedLines,
  heatColor,
  hexAt,
  rim,
  sketch,
  toSvg,
} from "@/lib/court/chart";

const HEXES = chartHexes(careerSpots);
const LINES = courtLines();
const SKETCH_1 = LINES.map((d) => sketch(d, 1));
const SKETCH_2 = LINES.map((d) => sketch(d, 2));
const DASHED = dashedLines().map((d) => sketch(d, 3));
export const RIM = rim();
export const SPOTS: ReadonlyMap<string, CareerSpot> = new Map(careerSpots.map((spot) => [spot.id, spot]));
export const INK = "#2b2925";
export const ORANGE = "#e07a2e";

/** The ball in the air: the spot it left from, and a count so each shot restarts. */
export type Shot = { readonly id: string; readonly n: number } | null;

export const nextShot = (shot: Shot, id: string): Shot => ({ id, n: (shot?.n ?? 0) + 1 });

export type CourtOptions<Msg> = {
  readonly active: string | null;
  readonly shot: Shot;
  /** The part of the court to show, as an SVG viewBox. */
  readonly viewBox?: string;
  readonly label: string;
  readonly onPoint?: (id: string) => Msg;
  readonly onClick: (id: string) => Msg;
};

const lines = <Msg>(h: Html.H<Msg>) =>
  h.g
    .attrs({
      fill: "none",
      stroke: INK,
      "stroke-width": "1.4",
      "stroke-linecap": "round",
      "stroke-linejoin": "round",
      opacity: "0.6",
      "pointer-events": "none",
    })
    .children(
      SKETCH_1.map((d, i) => h.path.key(`l${i}`).attr("d", d)),
      // A second, fainter pass makes it read as drawn by hand.
      SKETCH_2.map((d, i) => h.path.key(`l2${i}`).attrs({ d, opacity: "0.4", "stroke-width": "1" })),
      DASHED.map((d, i) => h.path.key(`dl${i}`).attrs({ d, "stroke-dasharray": "5 7" }))
    );

const hexes = <Msg>(h: Html.H<Msg>, options: CourtOptions<Msg>) =>
  HEXES.map((hex) => {
    const path = h.path
      .key(hex.key)
      .class(
        "court-hex cursor-pointer",
        options.active === hex.spotId && "is-active",
        options.active !== null && options.active !== hex.spotId && "is-dim"
      )
      .style({ "--d": `${Math.round(hex.dist * 22)}ms` })
      .attrs({ d: hexAt(hex.cx, hex.cy, hex.size), fill: heatColor(hex.heat) })
      .on("click", options.onClick(hex.spotId));
    return options.onPoint === undefined ? path : path.on("pointerenter", options.onPoint(hex.spotId));
  });

/**
 * Three nested groups, so x moves evenly, y eases toward the rim, and a third
 * lifts it in an arc. Keyed by shot so each one starts over.
 */
const ball = <Msg>(h: Html.H<Msg>, shot: Shot) => {
  if (shot === null) return null;
  const spot = SPOTS.get(shot.id);
  if (spot === undefined) return null;
  const [x0, y0] = toSvg(spot.x, spot.y);
  const dist = Math.hypot(x0 - RIM.cx, y0 - RIM.cy);
  return h.g
    .key(`ball-${shot.id}-${shot.n}`)
    .attrs({ "pointer-events": "none" })
    .children(
      h.g
        .class("court-ball-x")
        .style({ "--x0": `${x0.toFixed(1)}px`, "--x1": `${RIM.cx.toFixed(1)}px` })
        .children(
          h.g
            .class("court-ball-y")
            .style({ "--y0": `${y0.toFixed(1)}px`, "--y1": `${(RIM.cy - 2).toFixed(1)}px` })
            .children(
              h.g
                .class("court-ball-arc")
                .style({ "--lift": `${Math.round(-24 - dist * 0.12)}px` })
                .children(
                  h.circle.attrs({ r: "7", fill: ORANGE, stroke: INK, "stroke-width": "1.2" }),
                  h.path.attrs({
                    d: "M-7,0 Q0,-3 7,0 M0,-7 Q-3,0 0,7",
                    fill: "none",
                    stroke: INK,
                    "stroke-width": "0.9",
                    opacity: "0.7",
                  })
                )
            )
        ),
      // The net shivers when the ball gets there.
      h.circle.class("court-swish").attrs({
        cx: String(RIM.cx),
        cy: String(RIM.cy),
        r: String(RIM.r + 4),
        fill: "none",
        stroke: ORANGE,
        "stroke-width": "2",
      })
    );
};

/** The court itself: lines, hexes, the rim and the ball. */
export const courtSvg = <Msg>(h: Html.H<Msg>, options: CourtOptions<Msg>) =>
  h.svg
    .class("block w-full h-auto touch-manipulation overflow-visible")
    .attrs({
      viewBox: options.viewBox ?? `0 0 ${VIEW_W} ${VIEW_H}`,
      role: "img",
      "aria-label": options.label,
    })
    .children(
      lines(h),
      h.g.children(hexes(h, options)),
      h.circle.attrs({
        cx: String(RIM.cx),
        cy: String(RIM.cy),
        r: String(RIM.r),
        fill: "none",
        stroke: ORANGE,
        "stroke-width": "2.2",
        "pointer-events": "none",
      }),
      ball(h, options.shot)
    );

/**
 * A view box around one spot and the rim, with the court's own proportions,
 * so a project page opens zoomed in on the shot it is about.
 */
export const zoomOn = (id: string): string => {
  const spot = SPOTS.get(id);
  if (spot === undefined) return `0 0 ${VIEW_W} ${VIEW_H}`;
  const [sx, sy] = toSvg(spot.x, spot.y);
  const width = Math.min(VIEW_W, Math.max(260, Math.abs(sx - RIM.cx) * 1.25 + 110));
  const height = (width * VIEW_H) / VIEW_W;
  const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
  const x = clamp((sx + RIM.cx) / 2 - width / 2, 0, VIEW_W - width);
  const y = clamp((sy + RIM.cy) / 2 - height / 2, 0, VIEW_H - height);
  return `${x.toFixed(1)} ${y.toFixed(1)} ${width.toFixed(1)} ${height.toFixed(1)}`;
};
