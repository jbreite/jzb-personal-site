/**
 * The game on the court: one shot at a time, and how they have gone. The ball
 * (ball-machine.ts) says how each shot ends.
 */
import { Schema } from "effect";
import { UiSchema } from "effect/ui";
import { spotById, spotIds, type SpotId } from "@/constants/career";

export const Spot = Schema.Literals(spotIds);

export const Shot = Schema.Struct({
  /** The spot it is taken from. */
  id: Spot,
  /** Which shot this is, counting from 1. */
  n: Schema.Number,
  /** Whether it drops, if nothing blocks it. */
  made: Schema.Boolean,
});
export type Shot = typeof Shot.Type;

const Play = UiSchema.TaggedEnum({
  Waiting: {},
  /** Asked for and not at the hoop yet. The ball may still be on its way to the spot. */
  Up: { shot: Shot },
  Down: { shot: Shot },
});

export const Game = Schema.Struct({
  play: Play,
  /** The last shot that got to the hoop, which is an earlier one while another is up. */
  landed: Schema.NullOr(Schema.Struct({ n: Schema.Number, made: Schema.Boolean })),
  /** Shots made in a row. */
  streak: Schema.Number,
  blocks: Schema.Number,
});
export type Game = typeof Game.Type;

/** What became of a shot, from the ball itself. */
export const Report = UiSchema.TaggedEnum({
  Landed: { n: Schema.Number, made: Schema.Boolean },
  Blocked: { n: Schema.Number },
});
export type Report = typeof Report.Type;

type GameEvent =
  /** A spot was picked. If the last shot is still up, the ball gets blocked on the way. */
  { readonly _tag: "Shot"; readonly id: SpotId } | Report;

export const NEW_GAME: Game = { play: Play.Waiting(), landed: null, streak: 0, blocks: 0 };

/** Made shots in a row that set the next ball on fire. */
const HEAT_CHECK = 3;

/** Hot spots never miss; the colder the spot, the more it does. */
const chanceOf = (heat: number) => (heat >= 0.5 ? 1 : Math.max(0.25, 0.65 + heat * 0.5));

/** 0 to 1 from the shot itself rather than at random, so server and browser agree on it. */
const roll = (id: SpotId, n: number) => {
  let x = Math.imul(n, 374761393);
  for (const c of id) x = Math.imul(x ^ c.charCodeAt(0), 668265263);
  x = Math.imul(x ^ (x >>> 13), 1274126177);
  return ((x ^ (x >>> 16)) >>> 0) / 2 ** 32;
};

export function transitionGame(game: Game, event: GameEvent): Game {
  switch (event._tag) {
    case "Shot": {
      const { id } = event;
      const n = (selectShot(game)?.n ?? 0) + 1;
      return { ...game, play: Play.Up({ shot: { id, n, made: roll(id, n) < chanceOf(spotById[id].heat) } }) };
    }

    case "Blocked":
      return { ...game, streak: 0, blocks: game.blocks + 1 };

    case "Landed": {
      const { n, made } = event;
      const { play } = game;
      return {
        ...game,
        play: play._tag === "Up" && play.shot.n === n ? Play.Down({ shot: play.shot }) : play,
        landed: { n, made },
        streak: made ? game.streak + 1 : 0,
      };
    }
  }
}

export const shoot = (game: Game, id: SpotId) => transitionGame(game, { _tag: "Shot", id });

/** The latest shot asked for. */
export const selectShot = ({ play }: Game) => (play._tag === "Waiting" ? null : play.shot);

/** Whether a shot from this spot is already on its way. */
export const selectUpFrom = ({ play }: Game, id: SpotId) => play._tag === "Up" && play.shot.id === id;

export const selectOnFire = ({ streak }: Game) => streak >= HEAT_CHECK;

/** Whether the shot that just went in was itself on fire. */
export const selectScoredOnFire = ({ landed, streak }: Game) => landed !== null && landed.made && streak > HEAT_CHECK;

/** How many bangs the shot that just landed gets: one for the third in a row, two if the ball on fire goes in too. */
export const selectBangs = ({ landed, streak }: Game) =>
  landed === null || !landed.made ? 0 : streak === HEAT_CHECK ? 1 : streak === HEAT_CHECK + 1 ? 2 : 0;
