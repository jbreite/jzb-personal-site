/**
 * The home page as a half court, written with Effect UI (@effect/ui,
 * experimental). Every zone of the court is something Josh has worked on.
 * Visitors shoot from a zone to unlock it, and their shots build a
 * Goldsberry-style heat map as they play. A second view shows Josh's own
 * career chart.
 *
 * It mounts into a plain div through CourtIsland.tsx, so the rest of the site
 * stays ordinary Next.js and React.
 */
import { Command, UiSchema } from "@effect/ui";
import { Html, HtmlSubscription } from "@effect/ui/html";
import { Effect, Random, Schema } from "effect";
import { careerSpots, type CareerSpot } from "@/constants/career";
import {
  COURT_DEPTH,
  COURT_WIDTH,
  SCALE,
  courtCells,
  courtLines,
  heatColor,
  hexPath,
  hexScale,
  hexbin,
  hoop,
  makeChance,
  stepCell,
  toSvg,
  type Cell,
} from "@/lib/court/geometry";

// ---------------------------------------------------------------------------
// Static court data
// ---------------------------------------------------------------------------

const CELLS = courtCells();
const CELL_BY_KEY = new Map(CELLS.map((cell) => [cell.key, cell]));
const SPOTS = new Map(careerSpots.map((spot) => [spot.id, spot]));
const SPOT_ORDER = careerSpots.map((spot) => spot.id);
const CAREER_HEXES = hexbin(careerSpots);
const CAREER_MAX = Math.max(...CAREER_HEXES.map((hex) => hex.count));
const LINES = courtLines();
const HOOP = hoop();
const W = COURT_WIDTH * SCALE;
const H = COURT_DEPTH * SCALE;
const START_CELL = CELLS.reduce((best, cell) =>
  Math.hypot(cell.x, cell.y - 25) < Math.hypot(best.x, best.y - 25) ? cell : best
);
/** How long the ball is in the air, in ms. Matches `court-ball` in globals.css. */
const FLIGHT_MS = 750;
const LINE_COLOR = "#d6d1c6";

const cellOf = (key: string): Cell => CELL_BY_KEY.get(key) ?? START_CELL;
const spotOf = (id: string): CareerSpot => SPOTS.get(id) ?? careerSpots[0]!;

// ---------------------------------------------------------------------------
// Model and messages
// ---------------------------------------------------------------------------

const ShotRecord = Schema.Struct({ cell: Schema.String, made: Schema.Boolean });

export const CourtModel = Schema.Struct({
  phase: Schema.Literals(["intro", "play"]),
  view: Schema.Literals(["yours", "career"]),
  cursor: Schema.String,
  shots: Schema.Array(ShotRecord),
  flight: Schema.NullOr(
    Schema.Struct({ id: Schema.Number, cell: Schema.String, made: Schema.Boolean })
  ),
  unlocked: Schema.Array(Schema.String),
  opened: Schema.NullOr(Schema.String),
  streak: Schema.Number,
  points: Schema.Number,
  banner: Schema.String,
});
export type CourtModel = typeof CourtModel.Type;

export const CourtMessage = UiSchema.TaggedEnum({
  TippedOff: {},
  SkippedGame: {},
  Aimed: { cell: Schema.String },
  Moved: { dx: Schema.Number, dy: Schema.Number },
  ShotAt: { cell: Schema.String },
  ShotAtCursor: {},
  Rolled: { cell: Schema.String, made: Schema.Boolean },
  Landed: {},
  OpenedSpot: { id: Schema.String },
  ClosedCard: {},
  SwitchedView: { view: Schema.Literals(["yours", "career"]) },
  Reset: {},
});
type Msg = typeof CourtMessage.Type;

// ---------------------------------------------------------------------------
// Commands
// ---------------------------------------------------------------------------

const RollShot = Command.make(
  "RollShot",
  { args: { cell: Schema.String, chance: Schema.Number } },
  ({ cell, chance }) =>
    Random.next.pipe(Effect.map((roll) => CourtMessage.Rolled({ cell, made: roll < chance })))
);

const BallInAir = Command.make("BallInAir", {}, () =>
  Effect.sleep(FLIGHT_MS).pipe(Effect.as(CourtMessage.Landed()))
);

// ---------------------------------------------------------------------------
// Game rules
// ---------------------------------------------------------------------------

const onFire = (streak: number) => streak >= 3;

const chanceAt = (cell: Cell, streak: number) => {
  const spot = spotOf(cell.spotId);
  return makeChance(spot.kind, spot.heat, onFire(streak));
};

const MAKES = ["Splash.", "Bucket.", "Cash.", "Nothing but net.", "Wet."];
const MISSES = ["Rimmed out.", "Off the back iron.", "Short.", "Brick.", "In and out."];

const pick = (words: ReadonlyArray<string>, n: number) => words[n % words.length]!;

const startShot = (model: CourtModel, cellKey: string) => {
  const cell = cellOf(cellKey);
  return RollShot.make({ cell: cell.key, chance: chanceAt(cell, model.streak) });
};

const land = (model: CourtModel): CourtModel => {
  const flight = model.flight;
  if (flight === null) return model;
  const cell = cellOf(flight.cell);
  const spot = spotOf(cell.spotId);
  const n = model.shots.length;
  const shots = [...model.shots, { cell: cell.key, made: flight.made }];
  if (!flight.made) {
    return {
      ...model,
      flight: null,
      shots,
      streak: 0,
      banner: `${pick(MISSES, n)} ${Math.round(chanceAt(cell, model.streak) * 100)}% from ${spot.zone.split(" · ")[0]!.toLowerCase()}.`,
    };
  }
  const streak = model.streak + 1;
  const fresh = !model.unlocked.includes(spot.id);
  const unlocked = fresh ? [...model.unlocked, spot.id] : model.unlocked;
  const heating =
    streak === 3 ? " You're heating up." : streak > 3 ? " You're on fire." : "";
  const all = fresh && unlocked.length === careerSpots.length ? " That's every spot. Thanks for playing." : "";
  return {
    ...model,
    flight: null,
    shots,
    streak,
    points: model.points + (cell.three ? 3 : 2),
    unlocked,
    opened: fresh ? spot.id : model.opened,
    banner: `${pick(MAKES, n)}${fresh ? ` ${spot.title} unlocked.` : ""}${heating}${all}`,
  };
};

const INITIAL: CourtModel = {
  phase: "intro",
  view: "yours",
  cursor: START_CELL.key,
  shots: [],
  flight: null,
  unlocked: [],
  opened: null,
  streak: 0,
  points: 0,
  banner: "Pick a spot and shoot.",
};

const KEYS = [
  ...(
    [
      ["ArrowLeft", -1, 0],
      ["a", -1, 0],
      ["ArrowRight", 1, 0],
      ["d", 1, 0],
      ["ArrowUp", 0, 1],
      ["w", 0, 1],
      ["ArrowDown", 0, -1],
      ["s", 0, -1],
    ] as const
  ).map(([key, dx, dy]) => ({ key, message: CourtMessage.Moved({ dx, dy }), repeat: true })),
  { key: " ", message: CourtMessage.ShotAtCursor() },
];

// ---------------------------------------------------------------------------
// View helpers
// ---------------------------------------------------------------------------

type H = Html.H<Msg>;

const pct = (n: number) => `${(n * 100).toFixed(2)}%`;

/** Your chart: one hex per cell you shot from, sized by attempts, colored by makes vs. the odds. */
const yourHexes = (h: H, model: CourtModel) => {
  const byCell = new Map<string, { att: number; made: number }>();
  for (const shot of model.shots) {
    const entry = byCell.get(shot.cell) ?? { att: 0, made: 0 };
    entry.att += 1;
    if (shot.made) entry.made += 1;
    byCell.set(shot.cell, entry);
  }
  const max = Math.max(3, ...[...byCell.values()].map((entry) => entry.att));
  return [...byCell.entries()].map(([key, entry]) => {
    const cell = cellOf(key);
    const expected = chanceAt(cell, 0);
    const heat = Math.max(-1, Math.min(1, (entry.made / entry.att - expected) / 0.35));
    return h.path.key(`y${key}`).attrs({
      transform: `translate(${cell.cx.toFixed(1)},${cell.cy.toFixed(1)})`,
      d: hexPath(hexScale(entry.att, max)),
      fill: heatColor(heat),
      stroke: "#ffffff",
      "stroke-width": "1.5",
      "pointer-events": "none",
    });
  });
};

/** Josh's career chart, the prototype's hexbin. */
const careerHexes = (h: H) =>
  CAREER_HEXES.map((hex) =>
    h.path.key(`c${hex.key}`).attrs({
      transform: `translate(${hex.cx.toFixed(1)},${hex.cy.toFixed(1)})`,
      d: hexPath(hexScale(hex.count, CAREER_MAX)),
      fill: heatColor(hex.heat),
      stroke: "#ffffff",
      "stroke-width": "1.5",
      "pointer-events": "none",
    })
  );

/** Invisible hit targets, one per cell, plus the cursor outline. */
const hitCells = (h: H, model: CourtModel) =>
  CELLS.map((cell) =>
    h.path
      .key(cell.key)
      .class("cursor-crosshair")
      .attrs({
        transform: `translate(${cell.cx.toFixed(1)},${cell.cy.toFixed(1)})`,
        d: hexPath(1),
        fill: "transparent",
        stroke: cell.key === model.cursor ? "#1f1f1f" : "none",
        "stroke-width": "2",
      })
      .on("pointerenter", CourtMessage.Aimed({ cell: cell.key }))
      .on("click", CourtMessage.ShotAt({ cell: cell.key }))
  );

/** A marker at each spot: its name once unlocked, a question mark before. */
const spotMarkers = (h: H, model: CourtModel) =>
  careerSpots.map((spot) => {
    const [x, y] = toSvg(spot.x, spot.y);
    const open = model.unlocked.includes(spot.id);
    return h.g
      .key(`m${spot.id}`)
      .attrs({ transform: `translate(${x.toFixed(1)},${y.toFixed(1)})`, "pointer-events": "none" })
      .children(
        open
          ? h.svgText
              .attrs({
                "text-anchor": "middle",
                "dominant-baseline": "middle",
                "font-size": "13",
                "font-weight": "600",
                fill: "#1f1f1f",
                stroke: "#fbfaf7",
                "stroke-width": "4",
                "paint-order": "stroke",
              })
              .children(spot.title)
          : [
              h.circle.attrs({ r: "9", fill: "#fbfaf7", stroke: LINE_COLOR, "stroke-width": "1.5" }),
              h.svgText
                .attrs({
                  "text-anchor": "middle",
                  "dominant-baseline": "central",
                  "font-size": "11",
                  fill: "#9a958b",
                })
                .children("?"),
            ]
      );
  });

const court = (h: H, model: CourtModel) => {
  const flight = model.flight;
  const ball =
    flight === null
      ? null
      : (() => {
          const cell = cellOf(flight.cell);
          // A miss lands a little to the side of the rim.
          const side = cell.x <= 0 ? 1 : -1;
          const endX = HOOP.cx + (flight.made ? 0 : side * 14);
          const endY = HOOP.cy + (flight.made ? 0 : -10);
          return h.div
            .key(`ball${flight.id}`)
            .class("court-ball")
            .attr("aria-hidden", "true")
            .style({
              "--x0": pct(cell.cx / W),
              "--y0": pct(cell.cy / H),
              "--x1": pct(endX / W),
              "--y1": pct(endY / H),
            });
        })();

  return h.div.class("relative w-full").children(
    h.svg
      .class("block w-full h-auto select-none touch-manipulation")
      .attrs({ viewBox: `0 0 ${W} ${H}`, role: "img", "aria-label": "Half court" })
      .children(
        h.rect.attrs({ x: "0", y: "0", width: String(W), height: String(H), fill: "#fbfaf7", rx: "12" }),
        h.g
          .attrs({ fill: "none", stroke: LINE_COLOR, "stroke-width": "2", "pointer-events": "none" })
          .children(
            LINES.map((d, i) => h.path.key(`l${i}`).attr("d", d)),
            h.circle.attrs({
              cx: String(HOOP.cx),
              cy: String(HOOP.cy),
              r: String(HOOP.r),
              stroke: flight === null && model.streak >= 3 ? "#c42828" : LINE_COLOR,
            })
          ),
        h.g.children(model.view === "yours" ? yourHexes(h, model) : careerHexes(h)),
        h.g.children(spotMarkers(h, model)),
        h.g.children(hitCells(h, model))
      ),
    ball,
    model.phase === "intro" ? intro(h) : null
  );
};

const intro = (h: H) =>
  h.div
    .class(
      "absolute inset-0 flex flex-col items-center justify-center gap-4 rounded-xl bg-white/85 backdrop-blur-sm p-6 text-center"
    )
    .children(
      h.p.class("text-xs uppercase tracking-widest text-gray-500").children("Scouting report"),
      h.h2.class("text-2xl font-medium").children("Josh Breite"),
      h.p
        .class("max-w-sm text-sm text-gray-600")
        .children(
          "Every spot on this court is something I've worked on. Hit a shot from a spot to unlock it. Hotter spots are easier."
        ),
      h.div.class("flex flex-row gap-3").children(
        h.button
          .class("rounded-full bg-black px-5 py-2 text-sm text-white hover:bg-gray-800")
          .attr("type", "button")
          .on("click", CourtMessage.TippedOff())
          .children("Tip off"),
        h.button
          .class("rounded-full border border-gray-300 px-5 py-2 text-sm hover:bg-gray-50")
          .attr("type", "button")
          .on("click", CourtMessage.SkippedGame())
          .children("Skip the game")
      ),
      h.p.class("text-xs text-gray-400").children("Tap a spot to shoot. On a keyboard: arrows to move, space to shoot.")
    );

const stat = (h: H, label: string, value: string, hot = false) =>
  h.div.class("flex flex-col").children(
    h.span.class("text-[10px] uppercase tracking-widest text-gray-500").children(label),
    h.span.class("font-mono text-lg tabular-nums", hot && "text-[#c42828]").children(value)
  );

const scoreboard = (h: H, model: CourtModel) => {
  const made = model.shots.filter((shot) => shot.made).length;
  return h.div.class("grid grid-cols-4 gap-2 rounded-xl bg-[#1f1f1f] px-4 py-3 text-white").children(
    stat(h, "Pts", String(model.points)),
    stat(h, "FG", `${made}/${model.shots.length}`),
    stat(h, "Unlocked", `${model.unlocked.length}/${careerSpots.length}`),
    stat(h, "Streak", onFire(model.streak) ? `${model.streak} hot` : String(model.streak), onFire(model.streak))
  );
};

const aimLine = (h: H, model: CourtModel) => {
  const cell = cellOf(model.cursor);
  const spot = spotOf(cell.spotId);
  const known = model.unlocked.includes(spot.id);
  return h.div.class("flex flex-row items-center justify-between gap-3 text-sm").children(
    h.p.class("text-gray-600").attr("aria-live", "polite").children(model.banner),
    h.p
      .class("shrink-0 text-xs text-gray-500")
      .children(
        `${known ? spot.title : spot.zone.split(" · ")[0]} · ${cell.three ? 3 : 2} pts · ${Math.round(
          chanceAt(cell, model.streak) * 100
        )}%`
      )
  );
};

const card = (h: H, spot: CareerSpot) =>
  h.div.class("rounded-xl bg-[#F6F7F9] p-4 flex flex-col gap-1").children(
    h.div.class("flex flex-row items-center justify-between gap-2").children(
      h.p.class("font-medium").children(spot.title),
      h.button
        .class("text-xs text-gray-500 hover:text-gray-800")
        .attr("type", "button")
        .on("click", CourtMessage.ClosedCard())
        .children("Close")
    ),
    h.p.class("text-xs uppercase tracking-wide text-gray-500").children(spot.zone),
    h.p.class("text-sm").children(spot.blurb),
    spot.href === null
      ? null
      : h.a
          .class("text-sm text-blue-500 hover:text-blue-300 w-fit")
          .attrs(
            spot.external
              ? { href: spot.href, target: "_blank", rel: "noopener noreferrer" }
              : { href: spot.href }
          )
          .children(`Open ${spot.title} →`)
  );

const spotList = (h: H, model: CourtModel) =>
  h.div.class("flex flex-row flex-wrap gap-2").children(
    SPOT_ORDER.map((id) => {
      const spot = spotOf(id);
      const open = model.unlocked.includes(id);
      return open
        ? h.button
            .key(`chip${id}`)
            .class(
              "rounded-full border px-3 py-1 text-xs",
              model.opened === id ? "border-black bg-black text-white" : "border-gray-300 hover:bg-gray-50"
            )
            .attr("type", "button")
            .on("click", CourtMessage.OpenedSpot({ id }))
            .children(spot.title)
        : h.span
            .key(`chip${id}`)
            .class("rounded-full border border-dashed border-gray-300 px-3 py-1 text-xs text-gray-400")
            .children(spot.zone.split(" · ")[0]!);
    })
  );

const toggle = (h: H, model: CourtModel) =>
  h.div.class("flex flex-row items-center justify-between gap-2 text-xs").children(
    h.div.class("inline-flex rounded-full border border-gray-300 p-0.5").children(
      (
        [
          ["yours", "Your shots"],
          ["career", "Josh's career chart"],
        ] as const
      ).map(([view, label]) =>
        h.button
          .key(view)
          .class(
            "rounded-full px-3 py-1",
            model.view === view ? "bg-black text-white" : "text-gray-600 hover:text-black"
          )
          .attr("type", "button")
          .on("click", CourtMessage.SwitchedView({ view }))
          .children(label)
      )
    ),
    h.button
      .class("text-gray-500 hover:text-black")
      .attr("type", "button")
      .on("click", CourtMessage.Reset())
      .children("Reset")
  );

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export const CourtGame = Html.component({
  name: "CourtGame",
  model: CourtModel,
  message: CourtMessage,
}).make({
  init: () => INITIAL,
  update: {
    TippedOff: ($) => $.evolve({ phase: "play" }),
    SkippedGame: ($) =>
      $.evolve({
        phase: "play",
        unlocked: SPOT_ORDER,
        opened: SPOT_ORDER[0]!,
        banner: "Everything's unlocked. Shoot around anyway.",
      }),
    Aimed: ($, { cell }) => (cell === $.model.cursor ? $.model : $.evolve({ cursor: cell })),
    Moved: ($, { dx, dy }) =>
      $.model.phase === "intro"
        ? $.model
        : $.evolve({ cursor: stepCell(CELLS, cellOf($.model.cursor), dx, dy).key }),
    ShotAt: ($, { cell }) =>
      $.model.flight !== null
        ? $.evolve({ cursor: cell })
        : $.evolve({ phase: "play", cursor: cell }).run(startShot($.model, cell)),
    ShotAtCursor: ($) =>
      $.model.phase === "intro" || $.model.flight !== null
        ? $.model
        : $.run(startShot($.model, $.model.cursor)),
    Rolled: ($, { cell, made }) =>
      $.evolve({ flight: { id: $.model.shots.length, cell, made } }).run(BallInAir.make()),
    Landed: ($) => $.set(land($.model)),
    OpenedSpot: ($, { id }) => $.evolve({ opened: id }),
    ClosedCard: ($) => $.evolve({ opened: null }),
    SwitchedView: ($, { view }) => $.evolve({ view }),
    Reset: ($) => $.set({ ...INITIAL, phase: "play" }),
  },
  subscriptions: ({ model }) => [model.phase === "play" && HtmlSubscription.shortcuts(KEYS)],
  view: (h, model) =>
    h.div.class("flex flex-col gap-3").children(
      scoreboard(h, model),
      court(h, model),
      aimLine(h, model),
      toggle(h, model),
      model.opened === null ? null : card(h, spotOf(model.opened)),
      spotList(h, model),
      h.p
        .class("text-[11px] text-gray-400")
        .children("Prototype: how hot each spot runs is a placeholder for now.")
    ),
});
