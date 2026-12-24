/**
 * The ways the ball gets from one place to another. In the chart's SVG units:
 * `x` and `y` are where it is over the floor, and `z` is how high.
 */

export type Point = { readonly x: number; readonly y: number; readonly z: number };

/** How high the ball is held before a shot. */
export const HOLD_Z = 9;
export const GRAVITY = 1400;

export const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));

/** A stretch of movement with a known end: a position for each moment of it. */
export type Path = {
  readonly time: number;
  readonly at: (t: number) => Point;
  /** When it hits the floor on the way, or 0. */
  readonly bounce: number;
};

/** A pass: a chest pass when close, a bounce pass when not, or after a block. */
export const passPath = (
  from: Point,
  speed: { readonly x: number; readonly y: number } | null,
  to: { readonly x: number; readonly y: number },
  swatted: boolean
): Path => {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const dist = Math.hypot(dx, dy);
  const time = swatted ? 0.24 + dist * 0.0005 : clamp(0.18 + dist * 0.0006, 0.2, 0.4);
  // Changing direction mid-pass bends the path; a fresh pass leaves straight, and a swat leaves fast.
  const push = swatted ? 1.7 : 1;
  const v0 = speed ?? { x: (dx / time) * push, y: (dy / time) * push };
  const v1 = { x: (dx / time) * 0.6, y: (dy / time) * 0.6 };
  const along = (a: number, b: number, va: number, vb: number, u: number) =>
    (2 * u ** 3 - 3 * u ** 2 + 1) * a +
    (u ** 3 - 2 * u ** 2 + u) * time * va +
    (3 * u ** 2 - 2 * u ** 3) * b +
    (u ** 3 - u ** 2) * time * vb;
  /** Height on the way from one height to another, pulled down by gravity. */
  const arc = (a: number, b: number, t: number, total: number) =>
    a + ((b - a) / total + (GRAVITY / 2) * total) * t - (GRAVITY / 2) * t * t;
  const floor = swatted ? time * 0.4 : dist > 110 ? time * 0.55 : 0;
  return {
    time,
    bounce: floor,
    at: (t) => ({
      x: along(from.x, to.x, v0.x, v1.x, t / time),
      y: along(from.y, to.y, v0.y, v1.y, t / time),
      z: Math.max(
        0,
        floor === 0
          ? arc(from.z, HOLD_Z, t, time)
          : t < floor
            ? arc(from.z, 0, t, floor)
            : arc(0, HOLD_Z, t - floor, time - floor)
      ),
    }),
  };
};

/** A shot: straight over the floor, in an arc that is higher from farther out. */
export const shotPath = (from: Point, to: Point): Path => {
  const dist = Math.hypot(to.x - from.x, to.y - from.y);
  const time = 0.46 + dist * 0.0004;
  const lift = 26 + dist * 0.13;
  return {
    time,
    bounce: 0,
    at: (t) => {
      const u = t / time;
      return {
        x: from.x + (to.x - from.x) * u,
        y: from.y + (to.y - from.y) * u,
        z: from.z + (to.z - from.z) * u + 4 * lift * u * (1 - u),
      };
    },
  };
};
