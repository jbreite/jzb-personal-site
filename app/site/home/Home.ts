/**
 * The home page: Josh's career as a Kirk Goldsberry style shot chart, then a
 * line for each thing.
 *
 * Pointing at a cluster, a name in the intro or a row in the list shoots a
 * ball from that spot to the rim and lights the cluster. On the court it
 * also puts the project in the intro's place (ShotCard.ts), and clicking it
 * there or on the court opens it. A touch screen has no hover, so there a tap
 * shoots, and the project shows on a card under the court.
 */
import { Command } from "effect/ui";
import { Html, HtmlSubscription } from "effect/ui/html";
import { spotById, type SpotId } from "@/constants/career";
import { NEW_GAME, selectUpFrom, shoot, transitionGame, type Game } from "../court/game-machine";
import { header } from "../ui/Header";
import {
  NEW_CARD,
  selectCardOpen,
  selectLit,
  selectPages,
  transitionCard,
  type CardEvent,
} from "./card-machine";
import { OpenLink, cardCommand } from "./commands";
import { homeCourt } from "./HomeCourt";
import { ledger } from "./Ledger";
import { HomeMessage, HomeModel, type H } from "./model";
import { shotCard } from "./ShotCard";
import { spotName } from "./SpotName";

/** The page opens with a shot from here. */
const OPENING_SPOT = "fire";

/** Moves the card on, and takes the shots it asks for. */
const moveCard = (model: HomeModel, event: CardEvent) => {
  const { state, effects } = transitionCard(model.card, event);
  let game: Game = model.game;
  const commands = [];
  for (const effect of effects) {
    if (effect.type !== "shoot") commands.push(cardCommand(effect));
    else if (effect.again || !selectUpFrom(game, effect.id)) game = shoot(game, effect.id);
  }
  return { model: { card: state, game }, commands };
};

/** A name in the intro sentence. */
const chip = (h: H, id: SpotId, lit: SpotId | null) =>
  spotName(h, id).class("court-chip-inline", lit === id && "is-on").children(spotById[id].title);

export const Home = Html.component({
  name: "Home",
  model: HomeModel,
  message: HomeMessage,
}).make({
  init: () => ({ card: NEW_CARD, game: shoot(NEW_GAME, OPENING_SPOT) }),
  update: ($, message) => {
    switch (message._tag) {
      case "Clicked": {
        const { href } = spotById[message.id];
        return href === null
          ? $.evolve({ game: shoot($.model.game, message.id) })
          : $.run(OpenLink.make({ href }).pipe(Command.asNoop));
      }

      case "Reported":
        return $.evolve({ game: transitionGame($.model.game, message.report) });

      default: {
        const { model, commands } = moveCard($.model, message);
        return $.set(model).run(...commands);
      }
    }
  },
  subscriptions: ({ model }) => [
    selectLit(model.card) !== null &&
      HtmlSubscription.onDocument("keydown", ({ key }) => (key === "Escape" ? HomeMessage.Dismissed() : undefined)),
  ],
  view: (h, model) => {
    const lit = selectLit(model.card);
    return h.div
      .class("mx-auto flex w-full max-w-5xl flex-col")
      // Taps on the court and the card are theirs; one anywhere else closes the card.
      .on("click", ({ pointerType }) => (pointerType === "touch" && lit !== null ? HomeMessage.Dismissed() : undefined))
      .children(
        header(h),
        // The header shows the name on every page; here it is also the page's title.
        h.h1.class("sr-only").children("Josh Breite, product engineer"),
        // One grid, so the card can take the intro's place, or go under the court.
        h.div.class("relative mx-auto grid w-full max-w-3xl grid-cols-1").children(
          h.p
            .class("court-intro row-start-1 pt-8 text-[17px] leading-[1.7] text-[#3d3a35] sm:text-[19px]")
            .children(
              "I interned at ",
              chip(h, "pogo", lit),
              ", co-founded ",
              chip(h, "fire", lit),
              ", and now I'm back at Pogo. Each spot on the court is something I worked on. Pick one to take a shot."
            ),
          homeCourt(h, model),
          shotCard(h, selectPages(model.card), {
            open: selectCardOpen(model.card),
            onEnter: HomeMessage.EnteredCard(),
            onLeave: HomeMessage.Left(),
            onClose: HomeMessage.Dismissed(),
          })
        ),
        ledger(h, lit)
      );
  },
});
