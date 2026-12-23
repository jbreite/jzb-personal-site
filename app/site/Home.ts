/**
 * The home page, written with Effect UI (@effect/ui, experimental): Josh's
 * career as a Kirk Goldsberry style shot chart, then a line for each thing.
 *
 * Pointing at a cluster, a name in the intro or a row in the list shoots a
 * ball from that spot to the rim and lights the cluster. Clicking a lit
 * cluster, a label or a row opens that project. On a phone the first tap on
 * a cluster shoots and the second opens.
 *
 * Next renders this to HTML on the server (EffectPage.tsx), and the browser
 * picks that HTML up and makes it interactive (EffectHydrate.tsx).
 */
import { Command, UiSchema } from "@effect/ui";
import { Html } from "@effect/ui/html";
import { Effect, Schema } from "effect";
import { careerSpots, ledgerOrder, type CareerSpot } from "@/constants/career";
import { heatColor, legendHeats, toPct } from "@/lib/court/chart";
import { SPOTS, courtSvg, nextShot } from "./court";
import { footer, header, hexMark, linkTo, section } from "./shared";

const elsewhere = [
  { label: "X", detail: "@joshbreite", href: "https://x.com/joshbreite" },
  { label: "GitHub", detail: "jbreite", href: "https://github.com/jbreite" },
  { label: "Farcaster", detail: "joshbreite.eth", href: "https://warpcast.com/joshbreite.eth" },
  { label: "Substack", detail: "joshbreite", href: "https://joshbreite.substack.com/" },
  { label: "LinkedIn", detail: "Josh Breite", href: "https://www.linkedin.com/in/josh-breite-0ba696173/" },
  { label: "Email", detail: "joshbreite@gmail.com", href: "mailto:joshbreite@gmail.com" },
] as const;

export const HomeModel = Schema.Struct({
  active: Schema.NullOr(Schema.String),
  shot: Schema.NullOr(Schema.Struct({ id: Schema.String, n: Schema.Number })),
});
type HomeModel = typeof HomeModel.Type;

export const HomeMessage = UiSchema.TaggedEnum({
  PointedAt: { id: Schema.String },
  LeftSpot: {},
  ClickedHex: { id: Schema.String },
});
type Msg = typeof HomeMessage.Type;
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

const spot = (id: string): CareerSpot => SPOTS.get(id)!;

const spotAttrs = (s: CareerSpot) => (s.href === null ? { tabindex: "0" } : linkTo(s.href));

/** Anything that names a spot lights it when pointed at or focused. */
const pointable = <B extends { on: (...args: never[]) => unknown }>(builder: B, id: string): B =>
  (builder as any)
    .on("pointerenter", HomeMessage.PointedAt({ id }))
    .on("focus", HomeMessage.PointedAt({ id }))
    .on("pointerleave", HomeMessage.LeftSpot())
    .on("blur", HomeMessage.LeftSpot());

/** A name in the intro sentence. */
const chip = (h: H, active: string | null, id: string) => {
  const s = spot(id);
  return pointable(
    (s.href === null ? h.span : h.a).attrs(spotAttrs(s)).class("court-chip-inline", active === id && "is-on"),
    id
  ).children(s.title);
};

const labels = (h: H, active: string | null) =>
  careerSpots.map((s) => {
    const { left, top } = toPct(s.label.x, s.label.y);
    const shift = s.label.align === "left" ? "0%" : s.label.align === "right" ? "-100%" : "-50%";
    return pointable(
      (s.href === null ? h.div : h.a.attrs(linkTo(s.href)))
        .key(`label-${s.id}`)
        .class(
          "court-label absolute hidden sm:flex flex-col leading-none transition-opacity duration-200",
          s.label.align === "left"
            ? "items-start text-left"
            : s.label.align === "right"
              ? "items-end text-right"
              : "items-center text-center",
          active !== null && active !== s.id && "opacity-30"
        )
        .style({ left, top, transform: `translate(${shift}, -50%)` }),
      s.id
    ).children(
      h.span.class("court-label-title font-hand text-[#2b2925]").children(s.title),
      h.span.class("court-label-stat text-[#8a857c]").children(s.stat)
    );
  });

/** On a phone the labels are hidden, so the picked cluster's name shows here. */
const phoneChip = (h: H, s: CareerSpot | undefined) =>
  s === undefined
    ? null
    : (s.href === null ? h.span : h.a.attrs(linkTo(s.href)))
        .key(`chip-${s.id}`)
        .class(
          "court-chip absolute left-1 top-1 sm:hidden flex flex-row items-center gap-1.5 rounded-full border border-[#e7e4dd] bg-white/95 px-2.5 py-1 text-[12px] text-[#1a1a1a] shadow-sm"
        )
        .children(
          h.span.class("h-2 w-2 rounded-[2px]").style({ background: heatColor(s.heat) }),
          h.span.class("font-hand text-[15px] leading-none").children(s.title),
          h.span.class("text-[#8a857c]").children(s.stat),
          s.href === null ? null : h.span.class("text-[#8a857c]").children(s.external ? "↗" : "→")
        );

const court = (h: H, model: HomeModel) =>
  h.figure.class("mx-auto w-full max-w-3xl pt-6").children(
    h.div
      .class("relative w-full select-none")
      .on("pointerleave", HomeMessage.LeftSpot())
      .children(
        courtSvg(h, {
          active: model.active,
          shot: model.shot,
          label: "Josh Breite's career as a basketball shot chart",
          onPoint: (id) => HomeMessage.PointedAt({ id }),
          onClick: (id) => HomeMessage.ClickedHex({ id }),
        }),
        labels(h, model.active),
        phoneChip(h, model.active === null ? undefined : SPOTS.get(model.active))
      ),
    h.figcaption
      .class("flex flex-wrap items-center justify-center gap-x-1.5 gap-y-1 pt-3 font-hand text-[16px] text-[#8a857c]")
      .children(
        h.span.children("bigger means more time. cold"),
        h.span
          .class("inline-flex items-center gap-0.5")
          .children(legendHeats.map((heat) => h.span.key(`legend-${heat}`).class("inline-flex").children(hexMark(h, heatColor(heat))))),
        h.span.children("hot means it went well.")
      )
  );

/** One line per thing; pointing at it shoots from its spot, clicking opens it. */
const row = (h: H, active: string | null, s: CareerSpot) =>
  h.li.key(s.id).class("border-b border-[#efece6] last:border-b-0").children(
    pointable(
      (s.href === null ? h.div : h.a)
        .attrs(spotAttrs(s))
        .class(
          "court-row -mx-2 flex items-baseline justify-between gap-3 rounded-md px-2 py-2 text-[15px] leading-snug",
          active === s.id && "is-on"
        ),
      s.id
    ).children(
      h.span.class("min-w-0").children(
        h.span.class("text-[#1a1a1a]").children(s.title),
        h.span.class("text-[#9a968e]").children(`, ${s.role}`)
      ),
      h.span.class("flex shrink-0 items-center gap-1.5 font-hand text-[17px] leading-none text-[#a19c93]").children(
        h.span.class("hidden sm:inline").children(s.spotName.toLowerCase()),
        hexMark(h, heatColor(s.heat))
      )
    )
  );

const ledger = (h: H, active: string | null) =>
  h.div.class("mx-auto flex w-full max-w-3xl flex-col gap-10 pt-14").children(
    ledgerOrder.map(({ section: title, ids }) =>
      section(h, title.toLowerCase(), ids.map((id) => row(h, active, spot(id))))
    ),
    section(
      h,
      "elsewhere",
      elsewhere.map((link) =>
        h.li.key(link.label).class("border-b border-[#efece6] last:border-b-0").children(
          h.a
            .attrs(linkTo(link.href))
            .class("court-row -mx-2 flex items-baseline gap-1 rounded-md px-2 py-2 text-[15px]")
            .children(
              h.span.class("text-[#1a1a1a]").children(link.label),
              h.span.class("text-[#9a968e]").children(`, ${link.detail}`)
            )
        )
      )
    )
  );

export const Home = Html.component({
  name: "Home",
  model: HomeModel,
  message: HomeMessage,
}).make({
  init: () => ({ active: null, shot: null }),
  update: {
    PointedAt: ($, { id }) =>
      $.model.active === id ? $.model : $.set({ active: id, shot: nextShot($.model.shot, id) }),
    LeftSpot: ($) => ($.model.active === null ? $.model : $.evolve({ active: null })),
    // With a mouse, pointing already lit the cluster, so a click opens it.
    // On a phone the first tap lights it (and shoots), the second opens it.
    ClickedHex: ($, { id }) => {
      const s = SPOTS.get(id);
      if ($.model.active !== id || s === undefined || s.href === null) {
        return $.set({ active: id, shot: nextShot($.model.shot, id) });
      }
      return $.run(OpenSpot.make({ href: s.href, external: s.external }).pipe(Command.asNoop));
    },
  },
  view: (h, model) =>
    h.div.class("mx-auto flex w-full max-w-5xl flex-col").children(
      header(h),
      h.p
        .class("mx-auto w-full max-w-3xl pt-8 text-[17px] leading-[1.7] text-[#3d3a35] sm:text-[19px]")
        .children(
          "I'm a product engineer at ",
          chip(h, model.active, "pogo"),
          ". Before that I co-founded ",
          chip(h, model.active, "fire"),
          ", a crypto security tool that was acquired. On the side I build ",
          chip(h, model.active, "bashkit"),
          " and ",
          chip(h, model.active, "jzbui"),
          ". Here's all of it as a shot chart."
        ),
      court(h, model),
      ledger(h, model.active),
      footer(h)
    ),
});
