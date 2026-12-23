/**
 * Bsquared: a bet slip that pays in USDC from a smart wallet, so there is no
 * gas to pay. Teams and odds are made up for the toy.
 */
import { Command, UiSchema } from "@effect/ui";
import { Html } from "@effect/ui/html";
import { Effect, Schema } from "effect";
import { hint, panel, pill } from "./frame";

const SIDES = [
  { id: "home", team: "Home", odds: -120 },
  { id: "away", team: "Away", odds: 105 },
] as const;
const STAKES = [5, 10, 25] as const;

const payout = (stake: number, odds: number) =>
  stake + (odds > 0 ? (stake * odds) / 100 : (stake * 100) / -odds);

const Model = Schema.Struct({
  side: Schema.Literals(["home", "away"]),
  stake: Schema.Number,
  step: Schema.Number,
});

const Msg = UiSchema.TaggedEnum({
  PickedSide: { side: Schema.Literals(["home", "away"]) },
  PickedStake: { stake: Schema.Number },
  Placed: {},
  Advanced: {},
  Reset: {},
});

const STEPS = ["", "signing with your smart wallet…", "no gas. paid in USDC.", "bet placed."];

const Next = Command.make("Next", {}, () => Effect.sleep(650).pipe(Effect.as(Msg.Advanced())));

export const BetToy = Html.component({ name: "BetToy", model: Model, message: Msg }).make({
  init: () => ({ side: "home" as const, stake: 10, step: 0 }),
  update: {
    PickedSide: ($, { side }) => $.evolve({ side, step: 0 }),
    PickedStake: ($, { stake }) => $.evolve({ stake, step: 0 }),
    Placed: ($) => ($.model.step !== 0 ? $.model : $.evolve({ step: 1 }).run(Next.make())),
    Advanced: ($) =>
      $.model.step >= STEPS.length - 1 || $.model.step === 0
        ? $.model
        : $.model.step + 1 < STEPS.length - 1
          ? $.evolve({ step: $.model.step + 1 }).run(Next.make())
          : $.evolve({ step: $.model.step + 1 }),
    Reset: ($) => $.evolve({ step: 0 }),
  },
  view: (h, model) => {
    const side = SIDES.find((s) => s.id === model.side)!;
    const win = payout(model.stake, side.odds);
    const done = model.step === STEPS.length - 1;
    return h.div.class("flex flex-col gap-3").children(
      hint(h, "pick a side and a stake, then place it.", "made-up odds"),
      h.div.class(panel, "flex flex-col gap-3").children(
        h.div.class("grid grid-cols-2 gap-2").children(
          SIDES.map((s) =>
            h.button
              .key(s.id)
              .class(
                "flex flex-col items-start rounded-lg border px-3 py-2 text-left transition-colors",
                model.side === s.id ? "border-[#2b2925] bg-[#2b2925] text-white" : "border-[#e2ded6] hover:border-[#2b2925]"
              )
              .attr("type", "button")
              .on("click", Msg.PickedSide({ side: s.id }))
              .children(
                h.span.class("text-[14px]").children(s.team),
                h.span.class("font-mono text-[12px] opacity-70").children(s.odds > 0 ? `+${s.odds}` : String(s.odds))
              )
          )
        ),
        h.div.class("flex flex-row items-center gap-2").children(
          h.span.class("text-[12px] text-[#a19c93]").children("stake"),
          STAKES.map((stake) =>
            h.button
              .key(String(stake))
              .class(pill(model.stake === stake), "font-mono")
              .attr("type", "button")
              .on("click", Msg.PickedStake({ stake }))
              .children(`$${stake}`)
          )
        ),
        h.div.class("flex flex-row items-center justify-between border-t border-dashed border-[#ebe8e2] pt-3").children(
          h.div.class("flex flex-col").children(
            h.span.class("text-[12px] text-[#a19c93]").children("to win"),
            h.span.class("font-mono text-[15px] text-[#2b2925]").children(`$${win.toFixed(2)}`)
          ),
          done
            ? h.button
                .class(pill(false))
                .attr("type", "button")
                .on("click", Msg.Reset())
                .children("again")
            : h.button
                .class("rounded-full bg-[#e07a2e] px-4 py-2 text-[13px] text-white hover:bg-[#c96a22] disabled:opacity-60")
                .attr("type", "button")
                .attr("disabled", model.step !== 0 ? "" : undefined)
                .on("click", Msg.Placed())
                .children("Place bet")
        ),
        model.step === 0
          ? null
          : h.p.class("font-mono text-[12.5px]", done ? "text-[#2f6b2a]" : "toy-blink text-[#8a857c]").children(STEPS[model.step]!)
      )
    );
  },
});
