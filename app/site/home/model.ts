/** The home page's state, and what can happen to it. */
import { Schema } from "effect";
import { UiSchema } from "effect/ui";
import type { Html } from "effect/ui/html";
import { Game, Report, Spot } from "../court/game-machine";
import { CardState, cardEvents } from "./card-machine";

export const HomeModel = Schema.Struct({
  /** What is pointed at, and the card that shows it. */
  card: CardState,
  /** The shots, and how they have gone. */
  game: Game,
});
export type HomeModel = typeof HomeModel.Type;

export const HomeMessage = UiSchema.TaggedEnum({
  ...cardEvents,
  /** With a mouse, on the court. */
  Clicked: { id: Spot },
  Reported: { report: Report },
});
export type HomeMessage = typeof HomeMessage.Type;

export type H = Html.H<HomeMessage>;
