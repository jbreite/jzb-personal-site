/**
 * The home page: Josh's career as a Kirk Goldsberry style shot chart, written
 * with Effect UI (@effect/ui, experimental). Each cluster of hexes is
 * something he has worked on. Hover or tap a cluster to light it up and read
 * about it, and click it (or its label) to open it.
 *
 * It mounts into a plain div through CourtIsland.tsx, so the rest of the site
 * stays ordinary Next.js and React.
 */
import { Command, UiSchema } from "@effect/ui";
import { Html } from "@effect/ui/html";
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
  legendHeats,
  rim,
  toPct,
} from "@/lib/court/chart";

const HEXES = chartHexes(careerSpots);
const LINES = courtLines();
const DASHED = dashedLines();
const RIM = rim();
const SPOTS = new Map(careerSpots.map((spot) => [spot.id, spot]));
const LINE = "#8f8b84";
const TWITTER = "https://x.com/joshbreite";

export const CourtModel = Schema.Struct({ active: Schema.NullOr(Schema.String) });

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

const labels = (h: H, active: string | null) =>
  careerSpots.map((spot) => {
    const { left, top } = toPct(spot.label.x, spot.label.y);
    const shift =
      spot.label.align === "left" ? "0%" : spot.label.align === "right" ? "-100%" : "-50%";
    const tag = spot.href === null ? h.div : h.a.attrs(linkAttrs(spot));
    return tag
      .key(`label-${spot.id}`)
      .class(
        "court-label absolute flex flex-col leading-tight transition-opacity duration-200",
        spot.label.align === "left" ? "items-start text-left" : spot.label.align === "right" ? "items-end text-right" : "items-center text-center",
        active !== null && active !== spot.id && "opacity-30"
      )
      .style({ left, top, transform: `translate(${shift}, -50%)` })
      .on("pointerenter", CourtMessage.PointedAt({ id: spot.id }))
      .on("focus", CourtMessage.PointedAt({ id: spot.id }))
      .children(
        h.span
          .class("court-label-title font-semibold text-[#2b2b2b]", active === spot.id && "underline underline-offset-2")
          .children(spot.title),
        h.span.class("court-label-stat text-[#77736c]").children(spot.stat)
      );
  });

const court = (h: H, active: string | null) =>
  h.div
    .class("relative w-full select-none")
    .on("pointerleave", CourtMessage.LeftCourt())
    .children(
      h.svg
        .class("block w-full h-auto touch-manipulation")
        .attrs({
          viewBox: `0 0 ${VIEW_W} ${VIEW_H}`,
          role: "img",
          "aria-label": "Josh Breite's career as a basketball shot chart",
        })
        .children(
          h.g
            .attrs({ fill: "none", stroke: LINE, "stroke-width": "1.3", "pointer-events": "none" })
            .children(
              LINES.map((d, i) => h.path.key(`l${i}`).attr("d", d)),
              DASHED.map((d, i) =>
                h.path.key(`dl${i}`).attrs({ d, "stroke-dasharray": "6 6" })
              )
            ),
          h.g.children(hexes(h, active)),
          h.circle.attrs({
            cx: String(RIM.cx),
            cy: String(RIM.cy),
            r: String(RIM.r),
            fill: "none",
            stroke: "#d9641e",
            "stroke-width": "2",
            "pointer-events": "none",
          })
        ),
      labels(h, active),
      h.a
        .class("court-byline absolute tracking-[0.18em] text-[#4a4741] hover:text-black")
        .style({ ...toPct(0, 1.4), transform: "translate(-50%, -50%)" })
        .attrs({ href: TWITTER, target: "_blank", rel: "noopener noreferrer" })
        .children("BY: @JOSHBREITE")
    );

const legend = (h: H) => {
  const hex = (fill: string, k: number, i: number) =>
    h.path.key(`${fill}${i}`).attr("d", hexAt(9 + i * 17, 10, k)).attr("fill", fill);
  return h.div.class("flex flex-row flex-wrap items-end justify-between gap-4 text-[11px] text-[#77736c]").children(
    h.div.class("flex flex-col items-start gap-1").children(
      h.span.children("Time spent"),
      h.div.class("flex flex-row items-center gap-1").children(
        h.span.children("Less"),
        h.svg
          .attrs({ viewBox: "0 0 60 20", width: "60", height: "20", "aria-hidden": "true" })
          .children([0.45, 0.7, 1].map((k, i) => hex("#bdb8ae", k, i))),
        h.span.children("More")
      )
    ),
    h.div.class("flex flex-col items-end gap-1").children(
      h.span.children("How it went"),
      h.div.class("flex flex-row items-center gap-1").children(
        h.span.children("Cold"),
        h.svg
          .attrs({ viewBox: "0 0 104 20", width: "104", height: "20", "aria-hidden": "true" })
          .children(legendHeats.map((heat, i) => hex(heatColor(heat), 1, i))),
        h.span.children("Hot")
      )
    )
  );
};

const card = (h: H, spot: CareerSpot | undefined) =>
  h.div
    .class("min-h-[112px] rounded-xl bg-[#efece5] p-4 flex flex-col gap-1")
    .attr("aria-live", "polite")
    .children(
      spot === undefined
        ? h.p
            .class("text-sm text-[#77736c]")
            .children("Every cluster is something I've worked on. Hover or tap one to read about it.")
        : [
            h.div.class("flex flex-row items-center gap-2").children(
              h.span
                .class("h-3 w-3 shrink-0 rounded-sm")
                .style({ background: heatColor(spot.heat) }),
              h.p.class("font-medium").children(spot.title),
              h.p.class("text-xs uppercase tracking-wide text-[#77736c]").children(spot.zone)
            ),
            h.p.class("text-sm").children(spot.blurb),
            spot.href === null
              ? null
              : h.a
                  .class("text-sm text-blue-500 hover:text-blue-300 w-fit")
                  .attrs(linkAttrs(spot))
                  .children(`Open ${spot.title} →`),
          ]
    );

export const CourtChart = Html.component({
  name: "CourtChart",
  model: CourtModel,
  message: CourtMessage,
}).make({
  init: () => ({ active: null }),
  update: {
    PointedAt: ($, { id }) => ($.model.active === id ? $.model : $.evolve({ active: id })),
    LeftCourt: ($) => $.evolve({ active: null }),
    // A touch screen has no hover, so the first tap picks a cluster and the
    // second opens it. With a mouse, hovering already picked it.
    ClickedHex: ($, { id }) => {
      const spot = SPOTS.get(id);
      if ($.model.active !== id || spot === undefined || spot.href === null) {
        return $.evolve({ active: id });
      }
      return $.run(OpenSpot.make({ href: spot.href, external: spot.external }).pipe(Command.asNoop));
    },
  },
  view: (h, model) =>
    h.div.class("flex flex-col gap-4").children(
      court(h, model.active),
      legend(h),
      card(h, model.active === null ? undefined : SPOTS.get(model.active)),
      h.p
        .class("text-[11px] text-[#a19c93]")
        .children("Prototype: cluster sizes and colors are rough placeholders for now.")
    ),
});
