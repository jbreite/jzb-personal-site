/**
 * What the card asks for (card-machine.ts), as Effect UI commands. Starting one
 * again gives up on the run before, so only the latest of each is ever going.
 */
import { Effect, Schema } from "effect";
import { Command } from "effect/ui";
import { isOffsite } from "../ui/links";
import type { CardEffect } from "./card-machine";
import { HomeMessage } from "./model";
import { mouseSettled } from "./settle";

const Settle = Command.make("Settle", { args: { cardOpen: Schema.Boolean }, mode: "switch" }, ({ cardOpen }) =>
  Effect.promise((signal) => mouseSettled(cardOpen, signal)).pipe(Effect.as(HomeMessage.Settled()))
);

/** The card stays this long after the mouse leaves it or the court. */
const Linger = Command.make("Linger", { mode: "switch" }, () =>
  Effect.sleep("140 millis").pipe(Effect.as(HomeMessage.Lingered()))
);

/** Longer than a page takes to fade in, in globals.css. */
const Swap = Command.make("Swap", { mode: "switch" }, () =>
  Effect.sleep("260 millis").pipe(Effect.as(HomeMessage.Swapped()))
);

/** Longer than the card's fade in globals.css. */
const Fade = Command.make("Fade", { mode: "switch" }, () =>
  Effect.sleep("300 millis").pipe(Effect.as(HomeMessage.Faded()))
);

export const cardCommand = (effect: Exclude<CardEffect, { readonly type: "shoot" }>) => {
  switch (effect.type) {
    case "settle":
      return Settle.make({ cardOpen: effect.cardOpen });
    case "linger":
      return Linger.make();
    case "swap":
      return Swap.make();
    case "fade":
      return Fade.make();
  }
};

export const OpenLink = Command.make("OpenLink", { args: { href: Schema.String } }, ({ href }) =>
  Effect.sync(() => {
    if (isOffsite(href)) window.open(href, "_blank", "noopener,noreferrer");
    else window.location.assign(href);
  })
);
