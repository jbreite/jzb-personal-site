/**
 * The home page: Josh's career as a Kirk Goldsberry style shot chart, written
 * with Effect UI (@effect/ui, experimental). Each cluster of hexes is
 * something he has worked on. Hover or tap a cluster to light it up, and click
 * it again (or its label) to open it.
 *
 * The lists under the chart are plain server-rendered HTML. They stay in step
 * with the chart through the DOM: a row sends a `court:point` event when it's
 * hovered (see CourtSync.tsx), and the chart marks the active row with
 * `data-active` when a cluster is.
 *
 * It mounts into a plain div through CourtIsland.tsx, so the rest of the site
 * stays ordinary Next.js and React.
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
  toPct,
} from "@/lib/court/chart";

const HEXES = chartHexes(careerSpots);
const LINES = courtLines();
const DASHED = dashedLines();
const RIM = rim();
const SPOTS = new Map(careerSpots.map((spot) => [spot.id, spot]));
const LINE = "#c4c0b8";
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

/** Marks the matching rows in the lists under the chart, which live outside Effect UI. */
const Broadcast = Command.make(
  "Broadcast",
  { args: { id: Schema.NullOr(Schema.String) } },
  ({ id }) =>
    Effect.sync(() => {
      for (const row of document.querySelectorAll<HTMLElement>("[data-spot]")) {
        row.toggleAttribute("data-active", row.dataset.spot === id);
      }
    })
);

const point = (id: string | null) => Broadcast.make({ id }).pipe(Command.asNoop);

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
        "court-label absolute hidden sm:flex flex-col leading-tight transition-opacity duration-200",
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
      chip(h, active === null ? undefined : SPOTS.get(active)),
      h.a
        .class("court-byline absolute tracking-[0.18em] text-[#4a4741] hover:text-black")
        .style({ ...toPct(0, 1.4), transform: "translate(-50%, -50%)" })
        .attrs({ href: TWITTER, target: "_blank", rel: "noopener noreferrer" })
        .children("BY: @JOSHBREITE")
    );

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
          h.span.children(spot.title),
          h.span.class("text-[#9a968e]").children(spot.stat),
          spot.href === null ? null : h.span.class("text-[#9a968e]").children("→")
        );

export const CourtChart = Html.component({
  name: "CourtChart",
  model: CourtModel,
  message: CourtMessage,
}).make({
  init: () => ({ active: null }),
  update: {
    PointedAt: ($, { id }) =>
      $.model.active === id ? $.model : $.evolve({ active: id }).run(point(id)),
    LeftCourt: ($) => ($.model.active === null ? $.model : $.evolve({ active: null }).run(point(null))),
    // A touch screen has no hover, so the first tap picks a cluster and the
    // second opens it. With a mouse, hovering already picked it.
    ClickedHex: ($, { id }) => {
      const spot = SPOTS.get(id);
      if ($.model.active !== id || spot === undefined || spot.href === null) {
        return $.evolve({ active: id }).run(point(id));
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
  view: (h, model) => court(h, model.active),
});
