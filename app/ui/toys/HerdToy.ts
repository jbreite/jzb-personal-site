/**
 * Herd: a health history as one timeline, and a question asked against it.
 * The patient and records are made up for the toy.
 */
import { UiSchema } from "@effect/ui";
import { Html } from "@effect/ui/html";
import { Schema } from "effect";
import { hint, panel, pill } from "./frame";

const EVENTS = [
  { year: "2018", kind: "Bloodwork", text: "Vitamin D low. Started a supplement." },
  { year: "2019", kind: "Urgent care", text: "Sprained ankle. X-ray clear." },
  { year: "2021", kind: "Allergy test", text: "Tree pollen. Spring antihistamine." },
  { year: "2023", kind: "Bloodwork", text: "Vitamin D back in range." },
  { year: "2025", kind: "Checkup", text: "All clear. Recheck bloodwork in two years." },
] as const;

const QUESTIONS = [
  { q: "Has my vitamin D improved?", a: "Yes. It was low in 2018 and back in range in 2023.", refs: [0, 3] },
  { q: "When is my next bloodwork?", a: "Your 2025 checkup says to recheck in two years, so 2027.", refs: [4] },
] as const;

const Model = Schema.Struct({ at: Schema.Number, asked: Schema.NullOr(Schema.Number) });

const Msg = UiSchema.TaggedEnum({
  Scrubbed: { value: Schema.String },
  Asked: { i: Schema.Number },
});

export const HerdToy = Html.component({ name: "HerdToy", model: Model, message: Msg }).make({
  init: () => ({ at: 0, asked: null }),
  update: {
    Scrubbed: ($, { value }) => $.evolve({ at: Math.max(0, Math.min(EVENTS.length - 1, Number(value) || 0)) }),
    Asked: ($, { i }) => $.evolve({ asked: i, at: QUESTIONS[i]?.refs[0] ?? $.model.at }),
  },
  view: (h, model) => {
    const event = EVENTS[model.at]!;
    const asked = model.asked === null ? undefined : QUESTIONS[model.asked];
    const lit = new Set<number>(asked?.refs ?? [model.at]);
    return h.div.class("flex flex-col gap-3").children(
      hint(h, "drag through the years, or ask a question.", "a made-up patient"),
      h.div.class(panel, "flex flex-col gap-3").children(
        h.div.class("relative flex flex-row justify-between px-1").children(
          h.div.class("absolute left-2 right-2 top-[7px] h-px bg-[#e2ded6]"),
          EVENTS.map((e, i) =>
            h.div.key(e.year).class("relative flex flex-col items-center gap-1").children(
              h.span.class(
                "h-[15px] w-[15px] rounded-full border-2 transition-colors",
                lit.has(i) ? "border-[#2b2925] bg-[#e07a2e]" : "border-[#d9d5cc] bg-white"
              ),
              h.span.class("text-[11px] tabular-nums", lit.has(i) ? "text-[#2b2925]" : "text-[#a19c93]").children(e.year)
            )
          )
        ),
        h.input
          .class("toy-range w-full")
          .attrs({ type: "range", min: "0", max: String(EVENTS.length - 1), step: "1", "aria-label": "Year" })
          .value(String(model.at))
          .on("input", ({ value }) => Msg.Scrubbed({ value })),
        h.div.class("min-h-[44px]").children(
          h.p.class("text-[12px] uppercase tracking-wider text-[#a19c93]").children(`${event.year} · ${event.kind}`),
          h.p.class("text-[14px] text-[#2b2925]").children(event.text)
        ),
        asked === undefined
          ? null
          : h.p.class("rounded-lg bg-[#f6f4ef] px-3 py-2 text-[13px] text-[#2b2925]").children(asked.a)
      ),
      h.div.class("flex flex-row flex-wrap gap-2").children(
        QUESTIONS.map((q, i) =>
          h.button
            .key(q.q)
            .class(pill(model.asked === i))
            .attr("type", "button")
            .on("click", Msg.Asked({ i }))
            .children(q.q)
        )
      )
    );
  },
});
