/** Everything on the court as a list, then where else Josh is. */
import { ledger as lists, spotById, type SpotId } from "@/constants/career";
import { heatColor } from "@/lib/court/chart";
import { hexMark } from "../ui/icons";
import { linkTo } from "../ui/links";
import { section } from "../ui/section";
import type { H } from "./model";
import { spotName } from "./SpotName";

const elsewhere = [
  { label: "X", detail: "@joshbreite", href: "https://x.com/joshbreite" },
  { label: "GitHub", detail: "jbreite", href: "https://github.com/jbreite" },
  { label: "Farcaster", detail: "joshbreite.eth", href: "https://warpcast.com/joshbreite.eth" },
  { label: "Substack", detail: "joshbreite", href: "https://joshbreite.substack.com/" },
  { label: "LinkedIn", detail: "Josh Breite", href: "https://www.linkedin.com/in/josh-breite-0ba696173/" },
  { label: "Email", detail: "joshbreite@gmail.com", href: "mailto:joshbreite@gmail.com" },
] as const;

/** One line per thing; pointing at it shoots from its spot, clicking opens it. */
const row = (h: H, id: SpotId, lit: boolean) => {
  const { title, role, spotName: place, heat } = spotById[id];
  return h.li.key(id).class("border-b border-[#efece6] last:border-b-0").children(
    spotName(h, id, "div")
      .class(
        "court-row -mx-2 flex items-baseline justify-between gap-3 rounded-md px-2 py-2 text-[15px] leading-snug",
        lit && "is-on"
      )
      .children(
        h.span.class("min-w-0").children(
          h.span.class("text-[#1a1a1a]").children(title),
          h.span.class("text-[#6f6a62]").children(`, ${role}`)
        ),
        h.span.class("flex shrink-0 items-center gap-1.5 font-hand text-[17px] leading-none text-[#6f6a62]").children(
          h.span.class("hidden sm:inline").children(place.toLowerCase()),
          hexMark(h, heatColor(heat))
        )
      )
  );
};

export const ledger = (h: H, lit: SpotId | null) =>
  h.div.class("mx-auto flex w-full max-w-3xl flex-col gap-10 pt-14").children(
    lists.map(({ title, ids }) => section(h, title, ids.map((id) => row(h, id, id === lit)))),
    section(
      h,
      "elsewhere",
      elsewhere.map((link) =>
        h.li.key(link.label).class("border-b border-[#efece6] last:border-b-0").children(
          h.a
            .attrs(linkTo(link.href))
            .class("court-row -mx-2 block rounded-md px-2 py-2 text-[15px]")
            .children(
              h.span.class("text-[#1a1a1a]").children(link.label),
              h.span.class("text-[#6f6a62]").children(`, ${link.detail}`)
            )
        )
      )
    ),
    h.p.class("pt-4 font-hand text-[19px] leading-snug text-[#6f6a62]").children(
      "This site is inspired by ",
      h.a
        .attrs(linkTo("https://www.kirkgoldsberry.com"))
        .class("text-[#1a1a1a] underline decoration-[#e07a2e] underline-offset-4 hover:text-[#e07a2e]")
        .children("Sprawlball by Kirk Goldsberry"),
      ", one of my favorite books."
    )
  );
