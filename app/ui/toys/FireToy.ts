/**
 * Fire: simulate a transaction before you sign it. An illustration of what
 * the Fire extension did, not live data.
 */
import { Command, UiSchema } from "@effect/ui";
import { Html } from "@effect/ui/html";
import { Effect, Schema } from "effect";
import { hint, panel, pill } from "./frame";

type Tx = {
  readonly id: string;
  readonly label: string;
  readonly detail: string;
  readonly verdict: "safe" | "rekt";
  readonly changes: ReadonlyArray<readonly [string, string]>;
  readonly note: string;
};

const TXS: ReadonlyArray<Tx> = [
  {
    id: "mint",
    label: "Mint a card",
    detail: "0.05 ETH to the minting contract",
    verdict: "safe",
    changes: [
      ["ETH", "−0.05"],
      ["Cards", "+1"],
    ],
    note: "You pay what you expected and get the card.",
  },
  {
    id: "approve",
    label: "Approve all NFTs",
    detail: "setApprovalForAll to a contract you've never used",
    verdict: "rekt",
    changes: [
      ["NFTs", "all 4 can be taken"],
      ["ETH", "0"],
    ],
    note: "Nothing moves yet, but this contract could take every NFT you own. Don't sign.",
  },
  {
    id: "swap",
    label: "Swap ETH for USDC",
    detail: "1 ETH through a known exchange",
    verdict: "safe",
    changes: [
      ["ETH", "−1"],
      ["USDC", "+ at the quoted rate"],
    ],
    note: "Matches the quote you were shown.",
  },
];

const Model = Schema.Struct({
  picked: Schema.NullOr(Schema.String),
  running: Schema.Boolean,
});

const Msg = UiSchema.TaggedEnum({
  Picked: { id: Schema.String },
  Simulated: {},
});

const Simulate = Command.make("Simulate", {}, () =>
  Effect.sleep(550).pipe(Effect.as(Msg.Simulated()))
);

export const FireToy = Html.component({ name: "FireToy", model: Model, message: Msg }).make({
  init: () => ({ picked: null, running: false }),
  update: {
    Picked: ($, { id }) => $.set({ picked: id, running: true }).run(Simulate.make()),
    Simulated: ($) => $.evolve({ running: false }),
  },
  view: (h, model) => {
    const tx = TXS.find((t) => t.id === model.picked);
    return h.div.class("flex flex-col gap-3").children(
      hint(h, "tap a transaction to simulate it.", "an illustration"),
      h.div.class("flex flex-row flex-wrap gap-2").children(
        TXS.map((t) =>
          h.button
            .key(t.id)
            .class(pill(model.picked === t.id))
            .attr("type", "button")
            .on("click", Msg.Picked({ id: t.id }))
            .children(t.label)
        )
      ),
      h.div.class(panel, "min-h-[132px] font-mono text-[12.5px]").children(
        tx === undefined
          ? h.p.class("text-[#a19c93]").children("waiting for a transaction…")
          : model.running
            ? h.p.class("toy-blink text-[#8a857c]").children(`simulating ${tx.label.toLowerCase()}…`)
            : h.div.children(
                h.div.class("flex flex-row items-center justify-between gap-2 pb-2").children(
                  h.span.class("text-[#8a857c]").children(tx.detail),
                  h.span
                    .class(
                      "shrink-0 rounded px-1.5 py-0.5 text-[11px] uppercase tracking-wider",
                      tx.verdict === "safe" ? "bg-[#e7f0e4] text-[#2f6b2a]" : "bg-[#b2203e] text-white"
                    )
                    .children(tx.verdict)
                ),
                tx.changes.map(([k, v]) =>
                  h.div
                    .key(k)
                    .class("flex flex-row justify-between border-t border-dashed border-[#ebe8e2] py-1")
                    .children(h.span.children(k), h.span.class(tx.verdict === "rekt" ? "text-[#b2203e]" : "").children(v))
                ),
                h.p.class("pt-2 font-sans text-[13px] text-[#3d3a35]").children(tx.note)
              )
      )
    );
  },
});
