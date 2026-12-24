/**
 * The one ball on the court. It is passed to whichever spot is picked, shot
 * from there, drops through the hoop or caroms off it, and lies where it stops
 * until the next pick. Picking a spot while a shot is up blocks it: a hand
 * knocks the ball down and over to the new spot.
 *
 * CSS animations can't carry speed from one move into the next, so this steps
 * the ball itself, a frame at a time. ball-player.ts runs it and draws it.
 */
import type { Sound } from "../sound/synth";
import { Report } from "./game-machine";
import { GRAVITY, HOLD_Z, clamp, passPath, shotPath, type Path, type Point } from "./ball-paths";

export type BallShot = {
  readonly n: number;
  readonly made: boolean;
  /** The spot it goes up from. */
  readonly x: number;
  readonly y: number;
};

type Hoop = { readonly cx: number; readonly cy: number; readonly r: number };

/** `t` is seconds in the phase so far. */
type BallPhase =
  /** Nobody has shot yet, so there is no ball. */
  | { readonly type: "out" }
  | { readonly type: "pass"; readonly to: BallShot; readonly path: Path; readonly t: number }
  /** In hand at the spot. It dips, then goes up. */
  | { readonly type: "gather"; readonly shot: BallShot; readonly t: number }
  | { readonly type: "shot"; readonly shot: BallShot; readonly path: Path; readonly next: Next | null; readonly t: number }
  /** Stopped for an instant against the hand that blocks it. */
  | { readonly type: "hit"; readonly next: BallShot; readonly t: number }
  /** Loose, after reaching the hoop. `next` was picked too late to block the shot. */
  | { readonly type: "loose"; readonly scored: boolean; readonly next: BallShot | null; readonly t: number }
  | { readonly type: "rest"; readonly scored: boolean };

/** What a pick does to the shot that is already up: blocks it at `at` seconds, or waits for it. */
type Next =
  | { readonly type: "block"; readonly at: number; readonly shot: BallShot }
  | { readonly type: "wait"; readonly shot: BallShot };

/** The hand that blocks a shot: where, and which way it sends the ball. It follows through after the ball has gone. */
export type Hand = {
  readonly x: number;
  readonly y: number;
  readonly dx: number;
  readonly dy: number;
  readonly t: number;
};

export type BallState = {
  readonly phase: BallPhase;
  readonly hand: Hand | null;
  readonly pos: Point;
  readonly vel: Point;
  readonly size: number;
  readonly spin: number;
};

export type BallEvent =
  /** `still` when motion is reduced: the ball is hidden, so there is nothing to wait for. */
  | { readonly type: "picked"; readonly shot: BallShot; readonly still: boolean }
  /** A frame went by, `dt` seconds after the last. */
  | { readonly type: "stepped"; readonly dt: number };

type BallEffect =
  | { readonly type: "play"; readonly sound: Sound }
  | { readonly type: "report"; readonly report: Report };

type BallTransition = { readonly state: BallState; readonly effects: ReadonlyArray<BallEffect> };

const ZERO: Point = { x: 0, y: 0, z: 0 };

export const NEW_BALL: BallState = { phase: { type: "out" }, hand: null, pos: ZERO, vel: ZERO, size: 1, spin: 0 };

/** The hoop is this far off the floor, so the ball has somewhere to fall. */
const HOOP_Z = 30;

// Seconds.
const GATHER = 0.08;
/** The first ball is held a little longer, so the page is seen before it goes. */
const FIRST_GATHER = -0.12;
export const WINDUP = 0.08;
export const HIT_STOP = 0.055;
export const FOLLOW_THROUGH = 0.26;
/** After a basket the ball drops at least this long before it is passed on. */
const DROP = 0.16;

const NO_EFFECTS: ReadonlyArray<BallEffect> = [];

const play = (sound: Sound): BallEffect => ({ type: "play", sound });
const landed = ({ n, made }: BallShot): BallEffect => ({ type: "report", report: Report.Landed({ n, made }) });

export function transitionBall(state: BallState, event: BallEvent, hoop: Hoop): BallTransition {
  if (event.type === "stepped") return step(state, event.dt, hoop);

  const { shot, still } = event;
  if (still) {
    const phase: BallPhase = { type: "rest", scored: false };
    return { state: { ...NEW_BALL, phase, pos: { x: shot.x, y: shot.y, z: HOLD_Z } }, effects: [landed(shot)] };
  }
  return { state: pick(state, shot), effects: NO_EFFECTS };
}

export const selectMoving = ({ phase, hand }: BallState) =>
  hand !== null || (phase.type !== "out" && phase.type !== "rest");

/** On its way to a spot or the hoop, when it shows any streak it is on. */
export const selectInPlay = ({ phase }: BallState) =>
  phase.type === "pass" || phase.type === "gather" || phase.type === "shot";

/** Went through the hoop, and is still under it or near it. */
export const selectScored = ({ phase }: BallState) => (phase.type === "loose" || phase.type === "rest") && phase.scored;

function pick(state: BallState, shot: BallShot): BallState {
  const { phase } = state;
  switch (phase.type) {
    case "out":
      // Already in hand at the first spot.
      return {
        ...state,
        phase: { type: "gather", shot, t: FIRST_GATHER },
        pos: { x: shot.x, y: shot.y, z: HOLD_Z },
      };

    case "shot": {
      // Already being blocked: it will be knocked to the newer spot.
      if (phase.next?.type === "block") return { ...state, phase: { ...phase, next: { ...phase.next, shot } } };
      if (phase.path.time - phase.t <= WINDUP + 0.03) {
        return { ...state, phase: { ...phase, next: { type: "wait", shot } } };
      }
      const at = phase.t + WINDUP;
      const { x, y: floor, z } = phase.path.at(at);
      const y = floor - z;
      return {
        ...state,
        phase: { ...phase, next: { type: "block", at, shot } },
        hand: { x, y, dx: shot.x - x, dy: shot.y - y, t: 0 },
      };
    }

    case "hit":
      return { ...state, phase: { ...phase, next: shot } };

    case "loose":
      return phase.t < DROP ? { ...state, phase: { ...phase, next: shot } } : pass(state, shot);

    case "pass":
    case "gather":
    case "rest":
      return pass(state, shot);
  }
}

function pass(state: BallState, to: BallShot, swatted = false): BallState {
  const speed = state.phase.type === "pass" ? state.vel : null;
  return { ...state, phase: { type: "pass", to, path: passPath(state.pos, speed, to, swatted), t: 0 } };
}

/** The side of the hoop a shot comes from; straight-on shots take turns. */
const sideOf = (shot: BallShot, hoop: Hoop) => Math.sign(Math.round(shot.x - hoop.cx)) || (shot.n % 2 === 0 ? 1 : -1);

function release(state: BallState, shot: BallShot, hoop: Hoop): BallState {
  const x = shot.made ? hoop.cx : hoop.cx + sideOf(shot, hoop) * hoop.r;
  const path = shotPath(state.pos, { x, y: hoop.cy + HOOP_Z, z: HOOP_Z });
  return { ...state, phase: { type: "shot", shot, path, next: null, t: 0 } };
}

function land(state: BallState, shot: BallShot, next: Next | null, hoop: Hoop): BallTransition {
  const side = sideOf(shot, hoop);
  return {
    state: {
      ...state,
      phase: { type: "loose", scored: shot.made, next: next?.shot ?? null, t: 0 },
      vel: shot.made
        ? // The net takes most of its speed.
          { x: side * (14 + (shot.n % 3) * 12), y: 6, z: -40 }
        : { x: side * (95 + (shot.n % 3) * 25), y: -30, z: 270 },
    },
    effects: [play({ type: shot.made ? "swish" : "clank" }), landed(shot)],
  };
}

function step(before: BallState, dt: number, hoop: Hoop): BallTransition {
  const { state, effects } = move({ ...before, hand: swing(before.hand, dt) }, dt, hoop);
  const { phase, vel } = state;
  // Shrinks on the way into the hoop, which is no wider than the ball.
  const small = phase.type === "shot" ? phase.t / phase.path.time > 0.55 : phase.type === "loose" && phase.t < 0.2;
  return {
    state: {
      ...state,
      size: state.size + ((small ? 0.72 : 1) - state.size) * (1 - Math.exp(-11 * dt)),
      spin: phase.type === "hit" ? state.spin : state.spin + vel.x * dt * 4,
    },
    effects,
  };
}

function swing(hand: Hand | null, dt: number): Hand | null {
  if (hand === null || hand.t + dt > WINDUP + HIT_STOP + FOLLOW_THROUGH) return null;
  return { ...hand, t: hand.t + dt };
}

function move(state: BallState, dt: number, hoop: Hoop): BallTransition {
  const { phase } = state;
  switch (phase.type) {
    case "out":
    case "rest":
      return { state, effects: NO_EFFECTS };

    case "pass": {
      const { path, to } = phase;
      const t = phase.t + dt;
      const next: BallPhase = t >= path.time ? { type: "gather", shot: to, t: 0 } : { ...phase, t };
      const bounced = path.bounce > phase.t && path.bounce <= t;
      return {
        state: { ...state, ...follow(state, path, t, dt), phase: next },
        effects: bounced ? [play({ type: "bounce", hard: 0.5 })] : NO_EFFECTS,
      };
    }

    case "gather": {
      const t = phase.t + dt;
      const z = HOLD_Z - 6 * Math.sin(Math.PI * clamp(t / GATHER, 0, 1));
      const held: BallState = { ...state, phase: { ...phase, t }, pos: { ...state.pos, z }, vel: ZERO };
      return { state: t >= GATHER ? release(held, phase.shot, hoop) : held, effects: NO_EFFECTS };
    }

    case "shot": {
      const { path, shot, next } = phase;
      const t = phase.t + dt;
      if (next?.type === "block" && t >= next.at) {
        return {
          state: { ...state, ...follow(state, path, next.at, dt), phase: { type: "hit", next: next.shot, t: 0 } },
          effects: [play({ type: "smack" }), { type: "report", report: Report.Blocked({ n: shot.n }) }],
        };
      }
      const flown: BallState = { ...state, ...follow(state, path, t, dt), phase: { ...phase, t } };
      return t >= path.time ? land(flown, shot, next, hoop) : { state: flown, effects: NO_EFFECTS };
    }

    case "hit": {
      const t = phase.t + dt;
      return {
        state: t >= HIT_STOP ? pass(state, phase.next, true) : { ...state, phase: { ...phase, t } },
        effects: NO_EFFECTS,
      };
    }

    case "loose": {
      const t = phase.t + dt;
      if (phase.next !== null && t > DROP) return { state: pass(state, phase.next), effects: NO_EFFECTS };
      return roll({ ...state, phase: { ...phase, t } }, phase.scored, dt, hoop);
    }
  }
}

/** Along a path, with the speed that takes. */
function follow({ pos, vel }: BallState, path: Path, t: number, dt: number): Pick<BallState, "pos" | "vel"> {
  const next = path.at(Math.min(t, path.time));
  if (dt === 0) return { pos: next, vel };
  return { pos: next, vel: { x: (next.x - pos.x) / dt, y: (next.y - pos.y) / dt, z: (next.z - pos.z) / dt } };
}

/** Falls, bounces and rolls until it stops. */
function roll(state: BallState, scored: boolean, dt: number, hoop: Hoop): BallTransition {
  let { x: vx, y: vy, z: vz } = state.vel;
  vz -= GRAVITY * dt;
  let x = state.pos.x + vx * dt;
  const y = state.pos.y + vy * dt;
  let z = state.pos.z + vz * dt;
  let effects = NO_EFFECTS;
  if (z <= 0) {
    z = 0;
    if (vz < -70) effects = [play({ type: "bounce", hard: -vz / 600 })];
    vz = vz < -70 ? -vz * 0.55 : 0;
    const drag = Math.exp(-(vz === 0 ? 3.2 * dt : 0.15));
    vx *= drag;
    vy *= drag;
  }
  // Stays in the picture.
  if (x < 12 || x > hoop.cx * 2 - 12) vx *= -0.5;
  x = clamp(x, 12, hoop.cx * 2 - 12);
  const stopped = z === 0 && vz === 0 && Math.hypot(vx, vy) < 4;
  return {
    state: {
      ...state,
      phase: stopped ? { type: "rest", scored } : state.phase,
      pos: { x, y: clamp(y, 0, hoop.cy + 42), z },
      vel: { x: vx, y: vy, z: vz },
    },
    effects,
  };
}
