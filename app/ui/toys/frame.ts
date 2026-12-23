/** Shared bits for the small toys on the home page. */
import type { Html } from "@effect/ui/html";

/** The one-line hint above a toy, like "tap a transaction". */
export const hint = <M>(h: Html.H<M>, text: string, note?: string) =>
  h.p.class("toy-hint flex flex-row flex-wrap items-baseline gap-x-2 text-[13px]").children(
    h.span.class("text-[#e07a2e]").children("▸"),
    h.span.class("text-[#2b2925]").children(text),
    note === undefined ? null : h.span.class("text-[#a19c93]").children(note)
  );

export const panel = "rounded-xl border border-[#ebe8e2] bg-white p-3 sm:p-4";

export const pill = (on: boolean) =>
  [
    "rounded-full border px-3 py-1.5 text-[13px] transition-colors",
    on ? "border-[#2b2925] bg-[#2b2925] text-white" : "border-[#e2ded6] bg-white text-[#2b2925] hover:border-[#2b2925]",
  ].join(" ");
