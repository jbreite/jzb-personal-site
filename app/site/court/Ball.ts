/**
 * The ball, in a layer of its own over the court and its labels, with what
 * happens when a shot gets to the hoop. ball-player.ts moves it.
 */
import { Effect, Queue, Schema, Stream } from "effect";
import { Component, Mount } from "effect/ui";
import type { Html } from "effect/ui/html";
import { spotById } from "@/constants/career";
import { RIM, VIEW_H, VIEW_W, toSvg } from "@/lib/court/chart";
import { playSound } from "../sound/sound";
import { INK, ORANGE, PAPER } from "../ui/colors";
import { BALL_PARTS } from "./ball-drawing";
import { makeBallPlayer } from "./ball-player";
import { Shot, selectBangs, selectOnFire, selectScoredOnFire, selectShot, type Game, type Report } from "./game-machine";

/** Moves the ball for as long as the court is up, and reports how each shot goes. */
const PlayBall = Mount.makeStream(
  "PlayBall",
  { args: { shot: Schema.NullOr(Shot) } },
  (svg: SVGSVGElement, _args, changes) =>
    Stream.callback<Report>(
      Effect.fnUntraced(function* (queue) {
        const player = yield* Effect.acquireRelease(
          Effect.sync(() => makeBallPlayer(svg, (report) => Queue.offerUnsafe(queue, report))),
          ({ stop }) => Effect.sync(stop)
        );
        yield* Stream.runForEach(changes, ({ shot }) =>
          Effect.sync(() => {
            if (shot === null) return;
            const [x, y] = toSvg(spotById[shot.id].x, spotById[shot.id].y);
            player.shoot({ n: shot.n, made: shot.made, x, y });
          })
        ).pipe(Effect.forkScoped);
      })
    )
);

const Roar = Mount.make("Roar", {}, () =>
  Effect.sync(() => {
    // With reduced motion there is no ball, so nothing on the court makes a sound.
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) playSound({ type: "roar" });
    return Component.noop;
  })
);

/** An open hand, fingers up, its wrist at 0,0. Drawn in ink, then again thinner in paper to leave an outline. */
const HAND =
  "M-4,-8 L4,-8 L4,-1 L-3,-1 Z M-4,-9 L-6,-18 M-1.3,-9 L-1.8,-21 M1.5,-9 L2.4,-20 M4,-8 L6.5,-16 M-4,-3 L-10,-9 M0,0 L0,9";

/** Swings in and hits the ball. ball-drawing.ts places it and turns the wrist. */
const hand = <Msg>(h: Html.H<Msg>) =>
  h.g
    .class(BALL_PARTS.hand)
    .attrs({ opacity: "0", "stroke-linecap": "round", "stroke-linejoin": "round" })
    .children(
      h.g.class(BALL_PARTS.swing).children(
        h.path.attrs({ d: HAND, fill: INK, stroke: INK, "stroke-width": "6" }),
        h.path.attrs({ d: HAND, fill: PAPER, stroke: PAPER, "stroke-width": "3.8" })
      )
    );

/** Lines that burst from the ball where it is hit, on the side it leaves by. */
const smack = <Msg>(h: Html.H<Msg>) =>
  h.path.class(BALL_PARTS.smack).attrs({
    d: [-80, -40, 0, 40, 80]
      .map((deg) => {
        const [c, s] = [Math.cos((deg * Math.PI) / 180), Math.sin((deg * Math.PI) / 180)];
        return `M${(c * 12).toFixed(1)},${(s * 12).toFixed(1)} L${(c * 19).toFixed(1)},${(s * 19).toFixed(1)}`;
      })
      .join(" "),
    opacity: "0",
    fill: "none",
    stroke: INK,
    "stroke-width": "1.8",
    "stroke-linecap": "round",
  });

const flame = <Msg>(h: Html.H<Msg>) =>
  h.g.class("court-flame").children(
    h.path.attrs({
      d: "M-8,3 C-12,-7 -5,-10 -7,-19 C-2,-15 -1,-20 1,-29 C3,-20 8,-18 8,-9 C11,-4 10,2 7,5 Z",
      fill: "#e5482d",
      stroke: INK,
      "stroke-width": "1.1",
      "stroke-linejoin": "round",
    }),
    h.path.attrs({ d: "M-5,0 C-7,-7 -2,-9 -2,-16 C2,-12 6,-8 5,0 Z", fill: "#ffc247" })
  );

/** Mike Breen's call, for the shot that gets hot, and twice if the ball on fire goes in too. */
const bang = <Msg>(h: Html.H<Msg>, twice: boolean) =>
  h.g.onMount(Roar()).children(
    (twice ? [-1, 1] : [0]).map((side) =>
      h.svgText
        .key(`bang-${side}`)
        .class("court-bang font-hand", side === 1 && "is-second")
        .attrs({
          x: String(RIM.cx + side * 72),
          y: String(RIM.cy - 62 - side * 30),
          "text-anchor": "middle",
          "font-size": "66",
          "font-weight": "700",
          fill: "#e5482d",
          stroke: PAPER,
          "stroke-width": "9",
          "stroke-linejoin": "round",
          "paint-order": "stroke",
        })
        .children("BANG!")
    )
  );

/** When a shot gets there the net shivers, or the rim rattles. */
const landing = <Msg>(h: Html.H<Msg>, game: Game) => {
  if (game.landed === null) return null;
  const { n, made } = game.landed;
  const bangs = selectBangs(game);
  const onFire = selectScoredOnFire(game);
  return h.g.key(`landed-${n}`).children(
    h.circle.class(made ? "court-swish" : "court-rattle").attrs({
      cx: String(RIM.cx),
      cy: String(RIM.cy),
      r: String(made ? RIM.r + 4 : RIM.r),
      fill: "none",
      stroke: onFire ? "#e5482d" : ORANGE,
      "stroke-width": onFire ? "4" : "2",
    }),
    made ? (bangs === 0 ? null : bang(h, bangs === 2)) : clank(h)
  );
};

const clank = <Msg>(h: Html.H<Msg>) =>
  h.svgText
    .class("court-clank font-hand")
    .attrs({
      x: String(RIM.cx),
      y: String(RIM.cy - 16),
      "text-anchor": "middle",
      "font-size": "19",
      fill: INK,
    })
    .children("Clank!");

/** `onReport` is sent as each shot is settled. */
export const ballSvg = <Msg>(h: Html.H<Msg>, game: Game, onReport: (report: Report) => Msg) =>
  h.svg
    .key("ball")
    .class("court-balls pointer-events-none absolute inset-0 h-full w-full overflow-visible")
    .attrs({ viewBox: `0 0 ${VIEW_W} ${VIEW_H}`, "aria-hidden": "true" })
    .onMount(PlayBall({ shot: selectShot(game) }).pipe(Mount.map(onReport)))
    .children(
      landing(h, game),
      h.ellipse.key("shadow").class(BALL_PARTS.shadow).attrs({ rx: "8", ry: "3.2", fill: INK, opacity: "0" }),
      smack(h).key("smack"),
      h.g
        .key("ball")
        .class(BALL_PARTS.ball)
        .children(
          h.g.class(BALL_PARTS.flame).children(selectOnFire(game) ? flame(h) : null),
          h.g.class(BALL_PARTS.seams).children(
            h.circle.attrs({ r: "7", fill: ORANGE, stroke: INK, "stroke-width": "1.2" }),
            h.path.attrs({
              d: "M-7,0 Q0,-3 7,0 M0,-7 Q-3,0 0,7",
              fill: "none",
              stroke: INK,
              "stroke-width": "0.9",
              opacity: "0.7",
            })
          )
        ),
      // The near side of the rim, over a ball that is dropping through it.
      h.path
        .key("rim-front")
        .class(BALL_PARTS.rim)
        .attrs({
          d: `M${RIM.cx - RIM.r},${RIM.cy} A${RIM.r},${RIM.r} 0 0 0 ${RIM.cx + RIM.r},${RIM.cy}`,
          fill: "none",
          stroke: ORANGE,
          "stroke-width": "2.2",
        }),
      hand(h).key("hand")
    );
