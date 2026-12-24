/** Draws the ball, and the hand that blocks it, on the parts of the SVG in Ball.ts. */
import {
  FOLLOW_THROUGH,
  HIT_STOP,
  WINDUP,
  selectInPlay,
  selectScored,
  type BallState,
  type Hand,
} from "./ball-machine";
import { clamp } from "./ball-paths";

/** The class of each part that moves. Ball.ts puts them in the picture, and `readBallParts` finds them. */
export const BALL_PARTS = {
  ball: "court-ball",
  seams: "court-seams",
  flame: "court-flame-turn",
  shadow: "court-shadow",
  hand: "court-hand",
  swing: "court-hand-swing",
  smack: "court-smack",
  rim: "court-rim-front",
} as const;

type BallParts = Readonly<Record<keyof typeof BALL_PARTS, SVGElement>>;

export const readBallParts = (svg: SVGSVGElement): BallParts => {
  const part = (name: keyof typeof BALL_PARTS) => {
    const found = svg.querySelector<SVGElement>(`.${BALL_PARTS[name]}`);
    if (found === null) throw new Error(`The ball's picture has no ${name}`);
    return found;
  };
  return {
    ball: part("ball"),
    seams: part("seams"),
    flame: part("flame"),
    shadow: part("shadow"),
    hand: part("hand"),
    swing: part("swing"),
    smack: part("smack"),
    rim: part("rim"),
  };
};

const DEG = 180 / Math.PI;

export const drawBall = (parts: BallParts, state: BallState) => {
  const { pos, vel, size, spin } = state;
  parts.ball.setAttribute(
    "transform",
    `translate(${pos.x} ${pos.y - pos.z}) ${squash(state)} scale(${size * (1 + pos.z * 0.004)})`
  );
  parts.seams.setAttribute("transform", `rotate(${spin % 360})`);
  const high = clamp(pos.z / 90, 0, 1);
  parts.shadow.setAttribute("transform", `translate(${pos.x} ${pos.y + 6}) scale(${1 - high * 0.45})`);
  parts.shadow.setAttribute("opacity", String(0.24 - high * 0.14));
  // In front of a ball that is dropping through the hoop.
  parts.rim.style.opacity = selectScored(state) ? "1" : "0";

  // The flame trails the ball but always licks upward a little.
  parts.flame.style.opacity = selectInPlay(state) ? "1" : "0";
  const speed = Math.hypot(vel.x, vel.y - vel.z);
  if (speed > 0) {
    const angle = Math.atan2((-vel.x / speed) * 0.8, 0.6 + ((vel.y - vel.z) / speed) * 0.8) * DEG;
    parts.flame.setAttribute("transform", `rotate(${angle})`);
  }

  drawHand(parts, state.hand);
};

/** Flattened against the hand, or smeared a little along the way it is going. */
const squash = ({ phase, hand, vel }: BallState) => {
  if (phase.type === "hit" && hand !== null) {
    const angle = Math.atan2(hand.dy, hand.dx) * DEG;
    return `rotate(${angle}) scale(0.62 1.28) rotate(${-angle})`;
  }
  if (phase.type !== "pass" && phase.type !== "shot") return "";
  const vy = vel.y - vel.z;
  const k = clamp(Math.hypot(vel.x, vy) / 5000, 0, 0.24);
  const angle = Math.atan2(vy, vel.x) * DEG;
  return `rotate(${angle}) scale(${1 + k} ${1 - k * 0.7}) rotate(${-angle})`;
};

/** Swings in fast, stops dead on the ball, then follows through. */
const drawHand = (parts: BallParts, hand: Hand | null) => {
  if (hand === null) {
    parts.hand.setAttribute("opacity", "0");
    parts.smack.setAttribute("opacity", "0");
    return;
  }
  const { t, x, y, dx, dy } = hand;
  const after = t - WINDUP - HIT_STOP;
  const swing =
    t < WINDUP ? -85 * (1 - (t / WINDUP) ** 2) : after < 0 ? 0 : 62 * (1 - (1 - clamp(after / FOLLOW_THROUGH, 0, 1)) ** 3);
  const facing = dx < 0 ? -1 : 1;
  const tilt = clamp(Math.atan2(dy, Math.abs(dx)) * DEG, -50, 60);
  parts.hand.setAttribute(
    "transform",
    `translate(${x} ${y}) scale(${facing} 1) rotate(${tilt}) scale(1.25) translate(-9 12)`
  );
  parts.hand.setAttribute("opacity", String(clamp(t / 0.025, 0, 1) * (1 - clamp((after - 0.1) / 0.16, 0, 1))));
  parts.swing.setAttribute("transform", `rotate(${swing})`);
  const burst = clamp((t - WINDUP) / 0.24, 0, 1);
  parts.smack.setAttribute(
    "transform",
    `translate(${x} ${y}) rotate(${Math.atan2(dy, dx) * DEG}) scale(${0.9 + burst * 0.9})`
  );
  parts.smack.setAttribute("opacity", String(t < WINDUP ? 0 : 1 - burst ** 2));
};
