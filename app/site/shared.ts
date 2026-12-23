/** Small view pieces the Effect UI pages share. */
import type { Html } from "@effect/ui/html";

/** Link attributes for an href: off-site links open in a new tab. */
export const linkTo = (href: string) =>
  href.startsWith("http") || href.startsWith("mailto:")
    ? { href, target: "_blank", rel: "noopener noreferrer" }
    : { href };

/** A small flat hex, as in the chart. */
export const hexMark = <Msg>(h: Html.H<Msg>, color: string, size = 10) =>
  h.svg
    .class("inline-block shrink-0")
    .attrs({ width: String(size), height: String(size), viewBox: "-5 -5 10 10", "aria-hidden": "true" })
    .children(h.path.attrs({ d: "M4.33,-2.5L4.33,2.5L0,5L-4.33,2.5L-4.33,-2.5L0,-5Z", fill: color }));

/** The top bar: avatar, name, a title that turns over on hover, and the city. */
export const header = <Msg>(h: Html.H<Msg>) =>
  h.header
    .class("mx-auto flex w-full max-w-3xl items-center justify-between border-b border-[#ebe8e2] pb-3")
    .children(
      h.a.attrs({ href: "/" }).class("flex items-center gap-2.5").children(
        h.img.class("h-7 w-7 rounded-full").attrs({ src: "/avatar.jpg", alt: "", width: "28", height: "28" }),
        h.div.class("flex flex-col leading-tight").children(
          h.span.class("text-[15px] text-[#1a1a1a]").children("Josh Breite"),
          h.span
            .class("swap-title group relative block h-[16px] overflow-hidden text-left text-[13px] text-[#a19c93]")
            .children(
              h.span.class("block transition-transform duration-300 group-hover:-translate-y-full").children("product engineer"),
              h.span.class("block transition-transform duration-300 group-hover:-translate-y-full").children("leads AI at Pogo")
            )
        )
      ),
      h.p.class("font-hand text-[18px] text-[#a19c93]").children("new york")
    );

/** A section of rows, with its name in the hand font on the left. */
export const section = <Msg>(h: Html.H<Msg>, title: string, rows: ReadonlyArray<unknown>) =>
  h.section
    .key(`section-${title}`)
    .class("grid grid-cols-1 gap-y-2 sm:grid-cols-[7rem_1fr] sm:gap-x-6")
    .children(
      h.h2.class("font-hand text-[18px] leading-none text-[#e07a2e] sm:pt-2").children(title),
      h.ul.class("flex flex-col").children(rows as never)
    );

export const footer = <Msg>(h: Html.H<Msg>) =>
  h.p
    .class("pt-20 text-center font-hand text-[16px] text-[#b5b0a6]")
    .children("this site is written with Effect UI, as an experiment.");
