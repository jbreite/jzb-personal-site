/**
 * The court at the top of the home page: Josh's career as a Kirk Goldsberry
 * style shot chart, written with Effect UI (@effect/ui, experimental). Each
 * cluster of hexes is something he has worked on.
 *
 * Pointing at a cluster, or at any name on the page that carries
 * `data-spot`, shoots a ball from that spot to the rim. Clicking a lit
 * cluster, or its label, opens that project.
 *
 * The rest of the page is server-rendered HTML. It talks to the court through
 * the DOM: names send a `court:point` event when pointed at (CourtSync.tsx),
 * and the court marks the matching names with `data-active`.
 */
import { Command, UiSchema } from "@effect/ui";
import { Html, HtmlSubscription } from "@effect/ui/html";
import { Effect, Schema } from "effect";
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
  toPct,
  toSvg,
} from "@/lib/court/chart";

const HEXES = chartHexes(careerSpots);
const LINES = courtLines();
const DASHED = dashedLines();
const RIM = rim();
const SKETCH_1 = LINES.map((d) => sketch(d, 1));
const SKETCH_2 = LINES.map((d) => sketch(d, 2));
const SPOTS = new Map(careerSpots.map((spot) => [spot.id, spot]));
const INK = "#2b2925";

export const CourtModel = Schema.Struct({
  active: Schema.NullOr(Schema.String),
  /** The ball in the air: which spot it left from, and a count so each shot restarts the animation. */
  shot: Schema.NullOr(Schema.Struct({ id: Schema.String, n: Schema.Number })),
});
type CourtModel = typeof CourtModel.Type;

export const CourtMessage = UiSchema.TaggedEnum({
  PointedAt: { id: Schema.String },
  LeftCourt: {},
  ClickedHex: { id: Schema.String },
});
type Msg = typeof CourtMessage.Type;
type H = Html.H<Msg>;

const OpenSpot = Command.make(
  "OpenSpot",
  { args: { href: Schema.String, external: Schema.Boolean } },
  ({ href, external }) =>
    Effect.sync(() => {
      if (external) window.open(href, "_blank", "noopener,noreferrer");
      else window.location.assign(href);
    })
);

const linkAttrs = (spot: CareerSpot) =>
  spot.href === null
    ? {}
    : spot.external
      ? { href: spot.href, target: "_blank", rel: "noopener noreferrer" }
      : { href: spot.href };

/** Marks the matching names elsewhere on the page, which live outside Effect UI. */
const Broadcast = Command.make(
  "Broadcast",
  { args: { id: Schema.NullOr(Schema.String) } },
  ({ id }) =>
    Effect.sync(() => {
      for (const el of document.querySelectorAll<HTMLElement>("[data-spot]")) {
        el.toggleAttribute("data-active", el.dataset.spot === id);
      }
    })
);

const point = (id: string | null) => Broadcast.make({ id }).pipe(Command.asNoop);

const shoot = (model: CourtModel, id: string): CourtModel => ({
  active: id,
  shot: { id, n: (model.shot?.n ?? 0) + 1 },
});

const lines = (h: H) =>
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
      DASHED.map((d, i) => h.path.key(`dl${i}`).attrs({ d: sketch(d, 3), "stroke-dasharray": "5 7" }))
    );

const hexes = (h: H, active: string | null) =>
  HEXES.map((hex) =>
    h.path
      .key(hex.key)
      .class(
        "court-hex cursor-pointer",
        active === hex.spotId && "is-active",
        active !== null && active !== hex.spotId && "is-dim"
      )
      .style({ "--d": `${Math.round(hex.dist * 22)}ms` })
      .attrs({ d: hexAt(hex.cx, hex.cy, hex.size), fill: heatColor(hex.heat) })
      .on("pointerenter", CourtMessage.PointedAt({ id: hex.spotId }))
      .on("click", CourtMessage.ClickedHex({ id: hex.spotId }))
  );

/**
 * The ball: three nested groups, so x moves evenly, y eases toward the rim,
 * and a third lifts it in an arc. Keyed by shot so each one starts over.
 */
const ball = (h: H, shot: CourtModel["shot"]) => {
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
                  h.circle.attrs({ r: "7", fill: "#e07a2e", stroke: INK, "stroke-width": "1.2" }),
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
      h.circle
        .class("court-swish")
        .attrs({ cx: String(RIM.cx), cy: String(RIM.cy), r: String(RIM.r + 4), fill: "none", stroke: "#e07a2e", "stroke-width": "2" })
    );
};

const labels = (h: H, active: string | null) =>
  careerSpots.map((spot) => {
    const { left, top } = toPct(spot.label.x, spot.label.y);
    const shift =
      spot.label.align === "left" ? "0%" : spot.label.align === "right" ? "-100%" : "-50%";
    return (spot.href === null ? h.div : h.a.attrs(linkAttrs(spot)))
      .key(`label-${spot.id}`)
      .class(
        "court-label absolute hidden sm:flex flex-col leading-none transition-opacity duration-200",
        spot.label.align === "left" ? "items-start text-left" : spot.label.align === "right" ? "items-end text-right" : "items-center text-center",
        active !== null && active !== spot.id && "opacity-30"
      )
      .style({ left, top, transform: `translate(${shift}, -50%)` })
      .on("pointerenter", CourtMessage.PointedAt({ id: spot.id }))
      .on("focus", CourtMessage.PointedAt({ id: spot.id }))
      .children(
        h.span.class("court-label-title font-hand text-[#2b2925]").children(spot.title),
        h.span.class("court-label-stat text-[#8a857c]").children(spot.stat)
      );
  });

/** On a phone the labels are hidden, so the picked cluster's name shows here. */
const chip = (h: H, spot: CareerSpot | undefined) =>
  spot === undefined
    ? null
    : (spot.href === null ? h.span : h.a.attrs(linkAttrs(spot)))
        .key(`chip-${spot.id}`)
        .class(
          "court-chip absolute left-1 top-1 sm:hidden flex flex-row items-center gap-1.5 rounded-full border border-[#e7e4dd] bg-white/95 px-2.5 py-1 text-[12px] text-[#1a1a1a] shadow-sm"
        )
        .children(
          h.span.class("h-2 w-2 rounded-[2px]").style({ background: heatColor(spot.heat) }),
          h.span.class("font-hand text-[15px] leading-none").children(spot.title),
          h.span.class("text-[#8a857c]").children(spot.stat),
          spot.href === null ? null : h.span.class("text-[#8a857c]").children(spot.external ? "↗" : "→")
        );

export const CourtChart = Html.component({
  name: "CourtChart",
  model: CourtModel,
  message: CourtMessage,
}).make({
  init: () => ({ active: null, shot: null }),
  update: {
    PointedAt: ($, { id }) =>
      $.model.active === id ? $.model : $.set(shoot($.model, id)).run(point(id)),
    LeftCourt: ($) =>
      $.model.active === null ? $.model : $.evolve({ active: null }).run(point(null)),
    // With a mouse, pointing already lit the cluster, so a click opens it.
    // On a phone the first tap lights it (and shoots), the second opens it.
    ClickedHex: ($, { id }) => {
      const spot = SPOTS.get(id);
      if ($.model.active !== id || spot === undefined || spot.href === null) {
        return $.set(shoot($.model, id)).run(point(id));
      }
      return $.run(OpenSpot.make({ href: spot.href, external: spot.external }).pipe(Command.asNoop));
    },
  },
  subscriptions: () => [
    HtmlSubscription.onCustomEvent("court:point", ({ detail }) => {
      if (typeof detail !== "object" || detail === null || !("id" in detail)) return undefined;
      const id = (detail as { readonly id: unknown }).id;
      return typeof id === "string" ? CourtMessage.PointedAt({ id }) : CourtMessage.LeftCourt();
    }),
  ],
  view: (h, model) =>
    h.div
      .class("relative w-full select-none")
      .on("pointerleave", CourtMessage.LeftCourt())
      .children(
        h.svg
          .class("block w-full h-auto touch-manipulation overflow-visible")
          .attrs({
            viewBox: `0 0 ${VIEW_W} ${VIEW_H}`,
            role: "img",
            "aria-label": "Josh Breite's career as a basketball shot chart",
          })
          .children(
            lines(h),
            h.g.children(hexes(h, model.active)),
            h.circle.attrs({
              cx: String(RIM.cx),
              cy: String(RIM.cy),
              r: String(RIM.r),
              fill: "none",
              stroke: "#e07a2e",
              "stroke-width": "2.2",
              "pointer-events": "none",
            }),
            ball(h, model.shot)
          ),
        labels(h, model.active),
        chip(h, model.active === null ? undefined : SPOTS.get(model.active))
      ),
});
