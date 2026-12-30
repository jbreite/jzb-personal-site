/**
 * A project page, written with Effect UI like the home page: a short write-up
 * beside a small court with that project's spot lit, then straight into the
 * videos and screenshots. Tapping the court shoots again.
 */
import { Schema } from "effect";
import { UiSchema } from "effect/ui";
import { Html } from "effect/ui/html";
import { spotById } from "@/constants/career";
import { projectIds, projects, type Work } from "@/constants/projects";
import { ballSvg } from "../court/Ball";
import { courtSvg } from "../court/Court";
import { Game, NEW_GAME, Report, shoot, transitionGame } from "../court/game-machine";
import { header } from "../ui/Header";
import { icon } from "../ui/icons";
import { PlayClip } from "../ui/PlayClip";

const ProjectProps = Schema.Struct({
  id: Schema.Literals(projectIds),
});

const ProjectModel = Schema.Struct({
  game: Game,
});

const ProjectMessage = UiSchema.TaggedEnum({
  ClickedCourt: {},
  Reported: { report: Report },
});
type Msg = typeof ProjectMessage.Type;
type H = Html.H<Msg>;

/** As big as fits in most of the screen, uncropped, and never blown up past its own size. */
const fit = ({ width, height }: Work) => ({
  aspectRatio: `${width} / ${height}`,
  width: `min(100%, ${width}px, calc(64vh * ${(width / height).toFixed(4)}))`,
});

const video = (h: H, work: Work, first: boolean) => {
  const player = h.video
    .class("h-auto rounded-md sm:rounded-xl")
    .style(fit(work))
    .attrs({
      "aria-label": work.title,
      controls: "",
      loop: "",
      muted: "",
      playsinline: "",
      preload: first ? "auto" : "metadata",
    })
    .children(h.source.attrs({ src: work.url, type: "video/mp4" }));
  return first ? player.onMount(PlayClip()) : player;
};

const media = (h: H, work: Work, first: boolean) =>
  h.div
    .class(
      "relative -mx-6 flex items-center justify-center overflow-hidden bg-[#f4f2ee] px-6 py-4 sm:mx-0 sm:rounded-xl sm:border sm:border-[#ebe8e2] sm:py-6"
    )
    .children(
      work.type === "video"
        ? video(h, work, first)
        : h.img
            .class("h-auto rounded-md sm:rounded-xl")
            .style(fit(work))
            .attrs({ src: work.url, alt: work.title, loading: first ? "eager" : "lazy" })
    );

export const ProjectPage = Html.component({
  name: "ProjectPage",
  props: ProjectProps,
  model: ProjectModel,
  message: ProjectMessage,
}).make({
  // The page opens with a shot.
  init: ($) => ({ game: shoot(NEW_GAME, $.props.id) }),
  update: {
    ClickedCourt: ($) => $.set({ game: shoot($.model.game, $.props.id) }),
    Reported: ($, { report }) => $.set({ game: transitionGame($.model.game, report) }),
  },
  view: (h, model) => {
    const { id } = h.props;
    const project = projects[id];
    return h.div.class("mx-auto flex w-full max-w-5xl flex-col").children(
      header(h),
      h.div.class("mx-auto flex w-full max-w-3xl flex-col pt-8").children(
        h.a
          .attrs({ href: "/" })
          .class("court-back inline-flex w-fit items-center gap-1.5 font-hand text-[18px] leading-none text-[#6f6a62] hover:text-[#e07a2e]")
          .children(icon(h, "left"), "back to the court"),
        h.div.class("flex items-start justify-between gap-5 pt-6 sm:gap-10").children(
          h.div.class("min-w-0 flex-1").children(
            h.h1.class("flex items-center gap-2 text-[22px] text-[#1a1a1a]").children(
              h.img.class("h-6 w-6 rounded-md").attrs({ src: project.logo, alt: "", width: "24", height: "24" }),
              project.title
            ),
            h.p.class("pt-2 text-[17px] leading-relaxed text-[#3d3a35]").children(project.description)
          ),
          h.button
            .attrs({ type: "button", "aria-label": `Shoot again from the ${spotById[id].spotName.toLowerCase()}` })
            .class("relative w-24 shrink-0 select-none sm:w-48")
            .on("click", ProjectMessage.ClickedCourt())
            .children(
              courtSvg(h, {
                lit: id,
                label: `Where ${project.title} sits on Josh Breite's career shot chart`,
              }),
              ballSvg(h, model.game, (report) => ProjectMessage.Reported({ report }))
            )
        ),
        h.dl.class("flex flex-col gap-x-10 gap-y-2 pt-4 sm:flex-row").children(
          project.facts.map((fact) =>
            h.div.key(fact.label).class("flex flex-col gap-0.5").children(
              h.dt.class("font-hand text-[18px] leading-none text-[#b4530f]").children(fact.label),
              h.dd.class("text-[15px] text-[#3d3a35]").children(fact.value)
            )
          )
        )
      ),
      h.ul.class("mx-auto flex w-full max-w-3xl flex-col gap-20 pt-10").children(
        project.content.map((work, index) =>
          h.li.key(work.url).class("flex flex-col gap-5").children(
            // Above its picture, which can be as tall as the screen.
            h.div.class("flex max-w-[33rem] flex-col").children(
              h.span.class("-ml-0.5 font-hand text-[18px] leading-none text-[#b4530f]").children(
                String(index + 1).padStart(2, "0")
              ),
              h.h2.class("pt-2 text-[16px] leading-snug text-[#1a1a1a]").children(work.title),
              h.p.class("text-pretty pt-1 text-[15px] leading-relaxed text-[#6f6a62]").children(work.description)
            ),
            media(h, work, index === 0)
          )
        )
      )
    );
  },
});
