/**
 * The sketched half court, which the home page and the project pages share.
 * Each cluster of hexes is something Josh worked on, and its size is a rough
 * idea of how much work went into it.
 */
import type { Html } from "effect/ui/html";
import { careerSpots, type SpotId } from "@/constants/career";
import {
  RIM,
  VIEW_H,
  VIEW_W,
  chartHexes,
  courtLines,
  dashedLines,
  sketch,
  zonePaths,
} from "@/lib/court/chart";
import { INK, ORANGE } from "../ui/colors";

const HEXES = chartHexes(careerSpots);
/** Where to point or tap for each spot. */
const ZONES = zonePaths(HEXES);
const LINES = courtLines();
const SKETCH_1 = LINES.map((d) => sketch(d, 1));
const SKETCH_2 = LINES.map((d) => sketch(d, 2));
const DASHED = dashedLines().map((d) => sketch(d, 3));

type CourtOptions<Msg> = {
  /** The spot that is lit. */
  readonly lit: SpotId | null;
  readonly label: string;
  /** What a mouse over a spot's zone, and a click or tap in it, send. Leave out for a picture. */
  readonly on?: { readonly point: (id: SpotId) => Msg; readonly pick: (id: SpotId, touch: boolean) => Msg };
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

const hexes = <Msg>(h: Html.H<Msg>, { lit }: CourtOptions<Msg>) =>
  HEXES.map(({ key, spotId, d, fill, dist }) =>
    h.path
      .key(key)
      .class("court-hex", lit === spotId && "is-active", lit !== null && lit !== spotId && "is-dim")
      .style({ "--d": `${Math.round(dist * 22)}ms` })
      .attrs({ d, fill })
  );

/** Invisible, on top of everything: a tap has no hover, so only a mouse or pen points. */
const zones = <Msg>(h: Html.H<Msg>, on: NonNullable<CourtOptions<Msg>["on"]>) =>
  ZONES.map(({ spotId, d }) =>
    h.path
      .key(`zone-${spotId}`)
      .class("cursor-pointer")
      .attrs({ d, fill: "transparent" })
      .on("pointerenter", ({ pointerType }) => (pointerType === "touch" ? undefined : on.point(spotId)))
      .on("click", ({ pointerType }) => on.pick(spotId, pointerType === "touch"))
  );

/** The court itself: lines, hexes and the rim. */
export const courtSvg = <Msg>(h: Html.H<Msg>, options: CourtOptions<Msg>) =>
  h.svg
    .class("block w-full h-auto touch-manipulation overflow-visible")
    .attrs({
      viewBox: `0 0 ${VIEW_W} ${VIEW_H}`,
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
      options.on === undefined ? null : zones(h, options.on)
    );
