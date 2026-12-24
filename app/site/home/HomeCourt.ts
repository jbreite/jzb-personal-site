/** The court on the home page, with a name over each cluster. */
import { careerSpots, type SpotId } from "@/constants/career";
import { toPct } from "@/lib/court/chart";
import { ballSvg } from "../court/Ball";
import { courtSvg } from "../court/Court";
import { selectOnFire, type Game } from "../court/game-machine";
import { selectLit } from "./card-machine";
import { HomeMessage, type H, type HomeModel } from "./model";
import { spotElement } from "./SpotName";

const SHIFT = { left: "0%", center: "-50%", right: "-100%" } as const;

/**
 * The name over each cluster, a link to its project. Only the court's edge or
 * another spot ends the pointing, so the mouse can go from a name to its
 * cluster.
 */
const labels = (h: H, lit: SpotId | null) =>
  careerSpots.map(({ id, title, label }) => {
    const pointed = HomeMessage.PointedAt({ id });
    return spotElement(h, id)
      .key(`label-${id}`)
      .class(
        "court-label absolute whitespace-nowrap py-1 font-hand leading-none text-[#2b2925]",
        lit !== null && lit !== id && "is-dim"
      )
      .style({ ...toPct(label.x, label.y), transform: `translate(${SHIFT[label.align]}, -50%)` })
      .on("pointerenter", ({ pointerType }) => (pointerType === "touch" ? undefined : pointed))
      .on("focus", pointed)
      .on("blur", HomeMessage.Left())
      // A tap shows the spot; any other click follows the link.
      .on("click", ({ pointerType }) => (pointerType === "touch" ? HomeMessage.Tapped({ id }) : undefined), {
        preventDefault: true,
      })
      .children(title);
  });

/** Notes in the empty corner of the court, once there is something to note. */
const scorebook = (h: H, game: Game) =>
  h.div
    .class("pointer-events-none absolute flex flex-col items-start font-hand leading-none text-[#2b2925]")
    .style(toPct(-20.5, 6.6))
    .children(
      // Keyed by the count, so each new one pops.
      game.blocks > 0
        ? h.span.key(`blocks-${game.blocks}`).class("court-note").children(`blocked: ${game.blocks}`)
        : null,
      selectOnFire(game) ? h.span.key("heat").class("court-note text-[#c8381d]").children("heat check!") : null
    );

export const homeCourt = (h: H, { card, game }: HomeModel) => {
  const lit = selectLit(card);
  return h.div.class("row-start-2 pt-6").children(
    h.div
      .class("relative w-full select-none")
      .on("pointerleave", ({ pointerType }) => (pointerType === "touch" ? undefined : HomeMessage.Left()))
      .children(
        courtSvg(h, {
          lit,
          label: "Josh Breite's career as a basketball shot chart",
          on: {
            point: (id) => HomeMessage.PointedAt({ id }),
            pick: (id, touch) => (touch ? HomeMessage.Tapped({ id }) : HomeMessage.Clicked({ id })),
          },
        }),
        labels(h, lit),
        scorebook(h, game),
        ballSvg(h, game, (report) => HomeMessage.Reported({ report }))
      )
  );
};
