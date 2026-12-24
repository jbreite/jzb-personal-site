/**
 * What shows when a shot goes up: a short silent clip, a line about the spot,
 * and where it leads. card-machine.ts says when.
 */
import { Effect } from "effect";
import { Component, Mount } from "effect/ui";
import type { Html } from "effect/ui/html";
import { careerSpots, spotById, type CareerSpot } from "@/constants/career";
import { heatColor } from "@/lib/court/chart";
import { hexMark, icon } from "../ui/icons";
import { isOffsite, linkTo } from "../ui/links";
import type { Page } from "./card-machine";

/**
 * Plays a clip on a loop. Muting has to be done on the element itself, since
 * browsers ignore the `muted` attribute on a video made by script and then
 * refuse to autoplay it. With reduced motion it keeps to the poster.
 */
const PlayClip = Mount.make("PlayClip", {}, (video: HTMLVideoElement) =>
  Effect.sync(() => {
    video.muted = true;
    // Refused in low power mode: the poster stays up, which is fine.
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) video.play().catch(() => {});
    return Component.noop;
  })
);

const media = <Msg>(h: Html.H<Msg>, spot: CareerSpot, frame: string) => {
  const { clip } = spot;
  if (clip === null) {
    return h.div
      .class(frame, "flex items-center justify-center px-4 text-center font-hand text-[22px] leading-none text-[#2b2925]")
      .style({ background: heatColor(spot.heat) })
      .attrs({ "aria-hidden": "true" })
      .children(spot.title);
  }
  const picture = `${frame} border border-[#e7e4dd] object-cover`;
  return clip.kind === "image"
    ? h.img.class(picture).attrs({ src: clip.src, alt: clip.alt, width: "720", height: "540" })
    : h.video
        .class(picture)
        .attrs({
          src: clip.src,
          poster: clip.poster,
          "aria-label": clip.alt,
          width: "720",
          height: "540",
          loop: "",
          muted: "",
          playsinline: "",
          preload: "none",
        })
        .onMount(PlayClip());
};

const words = <Msg>(h: Html.H<Msg>, spot: CareerSpot) => [
  h.p.class("court-card-title flex items-center gap-2 text-[#1a1a1a]").children(hexMark(h, heatColor(spot.heat), 12), spot.title),
  h.p.class("court-card-blurb pt-1 leading-snug text-[#5f5a52]").children(spot.blurb),
  spot.take === null
    ? null
    : h.p.class("pt-1.5 font-hand text-[19px] leading-tight text-[#2b2925]").children(spot.take),
];

const hostOf = (href: string) => new URL(href).hostname.replace(/^www\./, "");

/** The same link the cluster is. It covers the whole card. */
const link = <Msg>(h: Html.H<Msg>, href: string) =>
  h.a
    .attrs({ ...linkTo(href), tabindex: "-1" })
    .class("court-card-link inline-flex items-center gap-1 pt-2 text-[13px] text-[#6f6a62] after:absolute after:inset-0")
    .children(
      isOffsite(href) ? `Open ${hostOf(href)}` : "See the project",
      icon(h, isOffsite(href) ? "out" : "right")
    );

/** Fetches every spot's picture up front, so the card never opens on a blank one. */
const WarmPictures = Mount.make("WarmPictures", {}, () =>
  Effect.sync(() => {
    // Nine pictures is a lot for a phone that may only tap one.
    if (!window.matchMedia("(hover: hover)").matches) return Component.noop;
    for (const { clip } of careerSpots) {
      if (clip !== null) new Image().src = clip.kind === "video" ? clip.poster : clip.src;
    }
    return Component.noop;
  })
);

/**
 * There is one, always in the page. Each spot's page fades in over the last.
 * `pages` has the newest first.
 *
 * With a mouse it takes the place of the intro while a spot on the court, or
 * the card itself, is pointed at, so it never covers the ball. On a touch screen or in a narrow
 * window it is a card under the court instead (globals.css), over the list so
 * nothing moves, until it is closed.
 */
export const shotCard = <Msg>(
  h: Html.H<Msg>,
  pages: ReadonlyArray<Page>,
  {
    open,
    onEnter,
    onLeave,
    onClose,
  }: { readonly open: boolean; readonly onEnter: Msg; readonly onLeave: Msg; readonly onClose: Msg }
) =>
  h.div
    .key("card")
    .class("court-card", open && "is-open")
    .onMount(WarmPictures())
    .on("pointerenter", ({ pointerType }) => (pointerType === "touch" ? undefined : onEnter))
    .on("pointerleave", ({ pointerType }) => (pointerType === "touch" ? undefined : onLeave))
    // Keeps a tap on the card from reaching the page, which closes it.
    .on("click", () => undefined)
    .children(
      // The box stays put. Only the pages in it come and go.
      h.div.class("court-card-box").children(
        pages.map(({ id, key }) => {
          const spot = spotById[id];
          return h.div.key(`page-${key}`).class("court-page").children(
            media(h, spot, "court-clip aspect-[4/3] shrink-0 rounded-lg bg-[#f4f2ec]"),
            h.div.class("court-card-words flex min-w-0 flex-1 flex-col items-start justify-center self-stretch").children(
              words(h, spot),
              spot.href === null ? null : link(h, spot.href)
            )
          );
        }),
        h.button
          .key("close")
          .attrs({ type: "button", "aria-label": "Close" })
          .class("court-if-touch absolute right-0 top-0 z-10 h-11 w-11 text-[#6f6a62]")
          .on("click", onClose)
          // Reached with the keyboard, it keeps the card up like a mouse on it does.
          .on("focus", onEnter)
          .on("blur", onLeave)
          .children(icon(h, "close", 16))
      )
    );
