/**
 * The career shot chart, written with Effect UI (@effect/ui, experimental).
 * It mounts into a plain div through ShotChartIsland.tsx, so the rest of the
 * site stays ordinary Next.js and React.
 */
import { Command, UiSchema } from "@effect/ui";
import { Html } from "@effect/ui/html";
import { Effect, Schema } from "effect";
import { careerSpots, type CareerSpot } from "@/constants/career";
import {
  COURT_DEPTH,
  COURT_WIDTH,
  SCALE,
  courtLines,
  heatColor,
  hexPath,
  hexScale,
  hexbin,
  hoop,
  legendStops,
} from "@/lib/court/geometry";

const HEXES = hexbin(careerSpots);
const MAX_COUNT = Math.max(...HEXES.map((hex) => hex.count));
const LINES = courtLines();
const HOOP = hoop();
const SPOTS = new Map(careerSpots.map((spot) => [spot.id, spot]));
const VIEW_BOX = `0 0 ${COURT_WIDTH * SCALE} ${COURT_DEPTH * SCALE}`;
const LINE_COLOR = "#cfcac0";

export const ShotChartModel = Schema.Struct({
  active: Schema.NullOr(Schema.String),
});

export const ShotChartMessage = UiSchema.TaggedEnum({
  PointedAtSpot: { id: Schema.String },
  LeftChart: {},
  PickedSpot: { id: Schema.String },
});

const OpenSpot = Command.make(
  "OpenSpot",
  { args: { href: Schema.String, external: Schema.Boolean } },
  ({ href, external }) =>
    Effect.sync(() => {
      if (external) window.open(href, "_blank", "noopener,noreferrer");
      else window.location.assign(href);
    })
);

const spotCard = (h: Html.H<typeof ShotChartMessage.Type>, spot: CareerSpot | undefined) =>
  spot === undefined
    ? h.div
        .class("rounded-xl bg-[#F6F7F9] p-4 text-sm text-gray-500")
        .children("Hover a hex to see what it is. Click to open it.")
    : h.div.class("rounded-xl bg-[#F6F7F9] p-4 flex flex-col gap-1").children(
        h.div.class("flex flex-row items-center justify-between gap-2").children(
          h.p.class("font-medium").children(spot.title),
          h.span
            .class("h-3 w-3 rounded-sm shrink-0")
            .attr("style", `background:${heatColor(spot.heat)}`)
        ),
        h.p.class("text-xs uppercase tracking-wide text-gray-500").children(spot.zone),
        h.p.class("text-sm").children(spot.blurb),
        spot.href === null
          ? null
          : h.a
              .class("text-sm underline underline-offset-2 w-fit")
              .attrs(
                spot.external
                  ? { href: spot.href, target: "_blank", rel: "noopener noreferrer" }
                  : { href: spot.href }
              )
              .children(`Open ${spot.title} →`)
      );

const legend = (h: Html.H<typeof ShotChartMessage.Type>) =>
  h.div.class("flex flex-row flex-wrap items-center justify-between gap-3 text-xs text-gray-500").children(
    h.div.class("flex flex-row items-center gap-2").children(
      h.span.children("Less time"),
      h.svg.attrs({ viewBox: "0 0 80 20", width: "80", height: "20", "aria-hidden": "true" }).children(
        [0.15, 0.4, 0.7, 1].map((k, i) =>
          h.path.attrs({
            transform: `translate(${10 + i * 20},10)`,
            d: hexPath(hexScale(k * MAX_COUNT, MAX_COUNT) * 0.6),
            fill: "#b9b4aa",
          })
        )
      ),
      h.span.children("More time")
    ),
    h.div.class("flex flex-row items-center gap-2").children(
      h.span.children("Cold"),
      h.svg.attrs({ viewBox: "0 0 100 20", width: "100", height: "20", "aria-hidden": "true" }).children(
        legendStops.map((stop, i) =>
          h.path.attrs({
            transform: `translate(${10 + i * 20},10)`,
            d: hexPath(0.6),
            fill: heatColor(stop),
          })
        )
      ),
      h.span.children("Hot")
    )
  );

export const ShotChart = Html.component({
  name: "ShotChart",
  model: ShotChartModel,
  message: ShotChartMessage,
}).make({
  init: () => ({ active: null }),
  update: {
    PointedAtSpot: ($, { id }) => $.evolve({ active: id }),
    LeftChart: ($) => $.evolve({ active: null }),
    PickedSpot: ($, { id }) => {
      const spot = SPOTS.get(id);
      return spot === undefined || spot.href === null
        ? $.evolve({ active: id })
        : $.evolve({ active: id }).run(
            OpenSpot.make({ href: spot.href, external: spot.external }).pipe(Command.asNoop)
          );
    },
  },
  view: (h, model) =>
    h.div.class("flex flex-col gap-4").children(
      h.svg
        .class("w-full h-auto select-none")
        .attrs({ viewBox: VIEW_BOX, role: "img", "aria-label": "Career shot chart" })
        .on("pointerleave", ShotChartMessage.LeftChart())
        .children(
          h.rect.attrs({
            x: "0",
            y: "0",
            width: String(COURT_WIDTH * SCALE),
            height: String(COURT_DEPTH * SCALE),
            fill: "#fbfaf7",
            rx: "12",
          }),
          h.g
            .attrs({ fill: "none", stroke: LINE_COLOR, "stroke-width": "2" })
            .children(
              LINES.map((d) => h.path.attr("d", d)),
              h.circle.attrs({ cx: String(HOOP.cx), cy: String(HOOP.cy), r: String(HOOP.r) })
            ),
          h.g.children(
            HEXES.map((hex) => {
              const spot = SPOTS.get(hex.spotId);
              const dimmed = model.active !== null && model.active !== hex.spotId;
              return h.path
                .class("cursor-pointer outline-none transition-opacity duration-150")
                .attrs({
                  transform: `translate(${hex.cx.toFixed(1)},${hex.cy.toFixed(1)})`,
                  d: hexPath(hexScale(hex.count, MAX_COUNT)),
                  fill: heatColor(hex.heat),
                  stroke: "#ffffff",
                  "stroke-width": "1.5",
                  opacity: dimmed ? "0.25" : "1",
                  tabindex: "0",
                  role: "link",
                  "aria-label": spot === undefined ? "Hex" : `${spot.title}, ${spot.zone}`,
                })
                .on("pointerenter", ShotChartMessage.PointedAtSpot({ id: hex.spotId }))
                .on("focus", ShotChartMessage.PointedAtSpot({ id: hex.spotId }))
                .on("click", ShotChartMessage.PickedSpot({ id: hex.spotId }))
                .on("keydown", ({ key }) =>
                  key === "Enter" ? ShotChartMessage.PickedSpot({ id: hex.spotId }) : undefined
                );
            })
          )
        ),
      legend(h),
      spotCard(h, model.active === null ? undefined : SPOTS.get(model.active))
    ),
});
