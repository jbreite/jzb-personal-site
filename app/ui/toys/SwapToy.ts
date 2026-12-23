/**
 * Iceberg: spend USDC like a debit card to buy tokens across chains. Prices
 * are left out on purpose; the toy only shows the flow.
 */
import { UiSchema } from "@effect/ui";
import { Html } from "@effect/ui/html";
import { Schema } from "effect";
import { hint, panel, pill } from "./frame";

const TOKENS = [
  { id: "ETH", chain: "Ethereum" },
  { id: "SOL", chain: "Solana" },
  { id: "DEGEN", chain: "Base" },
] as const;
const AMOUNTS = [10, 25] as const;
const START = 100;

const Holding = Schema.Struct({ token: Schema.String, spent: Schema.Number });

const Model = Schema.Struct({
  token: Schema.String,
  power: Schema.Number,
  holdings: Schema.Array(Holding),
});

const Msg = UiSchema.TaggedEnum({
  PickedToken: { token: Schema.String },
  Bought: { amount: Schema.Number },
  Reset: {},
});

export const SwapToy = Html.component({ name: "SwapToy", model: Model, message: Msg }).make({
  init: () => ({ token: "ETH", power: START, holdings: [] }),
  update: {
    PickedToken: ($, { token }) => $.evolve({ token }),
    Bought: ($, { amount }) => {
      if (amount > $.model.power) return $.model;
      const has = $.model.holdings.some((x) => x.token === $.model.token);
      return $.evolve({
        power: $.model.power - amount,
        holdings: has
          ? $.model.holdings.map((x) => (x.token === $.model.token ? { ...x, spent: x.spent + amount } : x))
          : [...$.model.holdings, { token: $.model.token, spent: amount }],
      });
    },
    Reset: ($) => $.set({ token: $.model.token, power: START, holdings: [] }),
  },
  view: (h, model) => {
    const token = TOKENS.find((t) => t.id === model.token) ?? TOKENS[0];
    return h.div.class("flex flex-col gap-3").children(
      hint(h, "pick a token on any chain, then buy with USDC.", "no real money"),
      h.div.class(panel, "flex flex-col gap-3").children(
        h.div.class("flex flex-col gap-1").children(
          h.div.class("flex flex-row items-baseline justify-between").children(
            h.span.class("text-[12px] text-[#a19c93]").children("buying power"),
            h.span.class("font-mono text-[15px] text-[#2b2925]").children(`$${model.power} USDC`)
          ),
          h.div.class("h-1.5 w-full overflow-hidden rounded-full bg-[#f0ede6]").children(
            h.div
              .class("h-full rounded-full bg-[#e07a2e] transition-[width] duration-300")
              .style({ width: `${(model.power / START) * 100}%` })
          )
        ),
        h.div.class("flex flex-row flex-wrap gap-2").children(
          TOKENS.map((t) =>
            h.button
              .key(t.id)
              .class(pill(model.token === t.id), "font-mono")
              .attr("type", "button")
              .on("click", Msg.PickedToken({ token: t.id }))
              .children(t.id)
          )
        ),
        h.div.class("flex flex-row flex-wrap items-center gap-2").children(
          AMOUNTS.map((amount) =>
            h.button
              .key(String(amount))
              .class(
                "rounded-full bg-[#2b2925] px-4 py-1.5 text-[13px] text-white hover:bg-black disabled:opacity-40"
              )
              .attr("type", "button")
              .attr("disabled", amount > model.power ? "" : undefined)
              .on("click", Msg.Bought({ amount }))
              .children(`Buy $${amount} of ${token.id}`)
          ),
          h.span.class("text-[12px] text-[#a19c93]").children(`on ${token.chain}`)
        ),
        model.holdings.length === 0
          ? h.p.class("text-[13px] text-[#a19c93]").children("nothing bought yet.")
          : h.div.class("flex flex-col border-t border-dashed border-[#ebe8e2] pt-2 font-mono text-[12.5px]").children(
              model.holdings.map((x) =>
                h.div.key(x.token).class("flex flex-row justify-between py-0.5").children(
                  h.span.children(x.token),
                  h.span.class("text-[#8a857c]").children(`$${x.spent} spent`)
                )
              ),
              model.power < START
                ? h.button.class("mt-1 w-fit text-[12px] text-[#a19c93] hover:text-[#2b2925]").attr("type", "button").on("click", Msg.Reset()).children("reset")
                : null
            )
      )
    );
  },
});
