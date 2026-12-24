/** Runs the ball (ball-machine.ts) in a page: a frame at a time, and only while it moves. */
import { RIM } from "@/lib/court/chart";
import { playSound } from "../sound/sound";
import { drawBall, readBallParts } from "./ball-drawing";
import { NEW_BALL, selectMoving, transitionBall, type BallEvent, type BallShot } from "./ball-machine";
import { clamp } from "./ball-paths";
import type { Report } from "./game-machine";

/** Takes over the ball drawn in `svg`. `report` hears when each shot gets to the hoop or is blocked on the way. */
export const makeBallPlayer = (svg: SVGSVGElement, report: (report: Report) => void) => {
  const parts = readBallParts(svg);
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let state = NEW_BALL;
  let frame: number | null = null;
  let last = 0;

  const send = (event: BallEvent) => {
    const next = transitionBall(state, event, RIM);
    state = next.state;
    for (const effect of next.effects) {
      if (effect.type === "play") playSound(effect.sound);
      else report(effect.report);
    }
  };

  const tick = (now: number) => {
    send({ type: "stepped", dt: clamp((now - last) / 1000, 0, 0.04) });
    last = now;
    drawBall(parts, state);
    frame = selectMoving(state) ? requestAnimationFrame(tick) : null;
  };

  return {
    shoot: (shot: BallShot) => {
      send({ type: "picked", shot, still: reducedMotion.matches });
      if (frame !== null || !selectMoving(state)) return;
      last = performance.now();
      frame = requestAnimationFrame(tick);
    },
    stop: () => {
      if (frame !== null) cancelAnimationFrame(frame);
    },
  };
};
