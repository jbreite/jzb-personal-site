import type { View } from "effect/ui";
import type { Html } from "effect/ui/html";

/** A section of rows, with its name in the hand font on the left. */
export const section = <Msg, C extends View.Children<Msg>>(h: Html.H<Msg>, title: string, rows: C) =>
  h.section
    .key(`section-${title}`)
    .class("grid grid-cols-1 gap-y-2 sm:grid-cols-[7rem_1fr] sm:gap-x-6")
    .children(
      h.h2.class("font-hand text-[18px] leading-none text-[#e07a2e] sm:pt-2").children(title),
      h.ul.class("flex flex-col").children(rows)
    );
