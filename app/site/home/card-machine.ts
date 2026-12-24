/**
 * What is pointed at on the home page, and the card that shows it.
 *
 * Pointing at a spot lights it at once. Once the mouse settles there the ball
 * comes, and if that was on the court the card opens too. A spot's name off the
 * court leaves the card shut: it would cover the very sentence being read, or be
 * scrolled away.
 *
 * Each timer has a phase that waits for it, and one that finishes after its
 * phase is over changes nothing.
 */
import { Schema } from "effect";
import { UiSchema } from "effect/ui";
import type { SpotId } from "@/constants/career";
import { Spot } from "../court/game-machine";

/** What the card holds: a spot, and a key that is new each time one is shown. */
export const Page = Schema.Struct({ id: Spot, key: Schema.Number });
export type Page = typeof Page.Type;

const Pages = {
  page: Page,
  /** The one before, which stays under it while it fades in. */
  under: Schema.NullOr(Page),
};

const Pointer = UiSchema.TaggedEnum({
  Away: {},
  /** On a spot, or crossing it on the way somewhere else. */
  Settling: { id: Spot, on: Schema.Literals(["court", "name"]) },
  Settled: { id: Spot },
});

const Card = UiSchema.TaggedEnum({
  Shut: {},
  Open: Pages,
  /** Shut, but still to be seen for a moment. */
  Fading: Pages,
});

export const CardState = Schema.Struct({ pointer: Pointer, card: Card });
export type CardState = typeof CardState.Type;

/** Shared with the page's messages (model.ts). */
export const cardEvents = {
  /** On the court. */
  PointedAt: { id: Spot },
  /** On a spot's name in the intro or the list. */
  Named: { id: Spot },
  Left: {},
  EnteredCard: {},
  /** On a touch screen, which has no pointing. */
  Tapped: { id: Spot },
  /** The close button, Escape, or a tap elsewhere. */
  Dismissed: {},
  // Timers.
  Settled: {},
  Lingered: {},
  Swapped: {},
  Faded: {},
} as const;
export const CardEvent = UiSchema.TaggedEnum(cardEvents);
export type CardEvent = typeof CardEvent.Type;

export type CardEffect =
  /** Sends `Settled` once the mouse has stopped. */
  | { readonly type: "settle"; readonly cardOpen: boolean }
  | { readonly type: "linger" }
  | { readonly type: "swap" }
  | { readonly type: "fade" }
  /** `again` shoots even when a shot from there is already on its way. */
  | { readonly type: "shoot"; readonly id: SpotId; readonly again: boolean };

type CardTransition = { readonly state: CardState; readonly effects: ReadonlyArray<CardEffect> };

export const NEW_CARD: CardState = { pointer: Pointer.Away(), card: Card.Shut() };

const stay = (state: CardState): CardTransition => ({ state, effects: [] });

export function transitionCard(state: CardState, event: CardEvent): CardTransition {
  const { pointer, card } = state;
  switch (event._tag) {
    case "PointedAt": {
      const { id } = event;
      if (selectLit(state) === id) return stay(state);
      // Back before it settled anywhere else.
      if (selectShows(card, id)) return stay({ pointer: Pointer.Settled({ id }), card });
      return {
        state: { pointer: Pointer.Settling({ id, on: "court" }), card },
        effects: [{ type: "settle", cardOpen: card._tag === "Open" }],
      };
    }

    case "Named": {
      const { id } = event;
      if (selectLit(state) === id) return stay(state);
      const closed = close(card);
      return {
        state: { pointer: Pointer.Settling({ id, on: "name" }), card: closed.card },
        effects: [...closed.effects, { type: "settle", cardOpen: false }],
      };
    }

    case "Settled": {
      if (pointer._tag !== "Settling") return stay(state);
      const { id, on } = pointer;
      const shot: CardEffect = { type: "shoot", id, again: false };
      return on === "court" ? show(card, id, shot) : { state: { pointer: Pointer.Settled({ id }), card }, effects: [shot] };
    }

    case "Left":
      if (pointer._tag === "Away") return stay(state);
      // It stays a moment, since the mouse may only be crossing between it and the court.
      return { state: { pointer: Pointer.Away(), card }, effects: card._tag === "Open" ? [{ type: "linger" }] : [] };

    case "Lingered": {
      if (pointer._tag !== "Away") return stay(state);
      const closed = close(card);
      return { state: { pointer, card: closed.card }, effects: closed.effects };
    }

    case "EnteredCard":
      return stay(card._tag === "Open" ? { pointer: Pointer.Settled({ id: card.page.id }), card } : state);

    case "Tapped": {
      const { id } = event;
      // Tapped again with its card up: just another shot.
      if (selectShows(card, id)) {
        return { state: { pointer: Pointer.Settled({ id }), card }, effects: [{ type: "shoot", id, again: true }] };
      }
      return show(card, id, { type: "shoot", id, again: false });
    }

    case "Dismissed": {
      const closed = close(card);
      return { state: { pointer: Pointer.Away(), card: closed.card }, effects: closed.effects };
    }

    case "Swapped":
      return stay(card._tag === "Open" ? { pointer, card: Card.Open({ page: card.page, under: null }) } : state);

    case "Faded":
      // Emptied once it can't be seen, so its video stops.
      return stay(card._tag === "Fading" ? { pointer, card: Card.Shut() } : state);
  }
}

/** Opens the card on a spot, or turns it to that spot. */
function show(card: Card, id: SpotId, shot: CardEffect): CardTransition {
  const under = card._tag === "Shut" ? null : card.page;
  const page = { id, key: (under?.key ?? 0) + 1 };
  return {
    state: { pointer: Pointer.Settled({ id }), card: Card.Open({ page, under }) },
    effects: [shot, { type: "swap" }],
  };
}

function close(card: Card): { readonly card: Card; readonly effects: ReadonlyArray<CardEffect> } {
  if (card._tag !== "Open") return { card, effects: [] };
  return { card: Card.Fading({ page: card.page, under: card.under }), effects: [{ type: "fade" }] };
}

type Card = typeof Card.Type;

const selectShows = (card: Card, id: SpotId) => card._tag === "Open" && card.page.id === id;

/** The spot that is lit, if any. */
export const selectLit = ({ pointer }: CardState) => (pointer._tag === "Away" ? null : pointer.id);

export const selectCardOpen = ({ card }: CardState) => card._tag === "Open";

/** What is on the card, newest first. */
export const selectPages = ({ card }: CardState): ReadonlyArray<Page> =>
  card._tag === "Shut" ? [] : card.under === null ? [card.page] : [card.page, card.under];
