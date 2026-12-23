/**
 * A project page, written with Effect UI like the home page. It opens on the
 * court zoomed in on that project's spot, with the ball already in the air,
 * then the write-up and the screenshots and videos. Tapping the court shoots
 * again.
 */
import { UiSchema } from "@effect/ui";
import { Html } from "@effect/ui/html";
import { Schema } from "effect";
import { projects } from "@/constants/projects";
import { heatColor } from "@/lib/court/chart";
import { SPOTS, courtSvg, nextShot, zoomOn } from "./court";
import { footer, header, hexMark } from "./shared";

export type ProjectId = keyof typeof projects;
export const projectIds = Object.keys(projects) as ReadonlyArray<ProjectId>;

export const ProjectProps = Schema.Struct({ id: Schema.String });

export const ProjectModel = Schema.Struct({
  shot: Schema.NullOr(Schema.Struct({ id: Schema.String, n: Schema.Number })),
});

export const ProjectMessage = UiSchema.TaggedEnum({
  Shoot: {},
});
type Msg = typeof ProjectMessage.Type;
type H = Html.H<Msg>;

const isVideo = (url: string) => /\.(gif|mp4|mov)$/i.test(url);

type Work = (typeof projects)[ProjectId]["content"][number];

const media = (h: H, work: Work, first: boolean) =>
  h.div
    .class(
      "relative -mx-6 flex items-center justify-center overflow-hidden bg-[#f4f2ee] px-6 py-4 sm:mx-0 sm:rounded-xl sm:border sm:border-[#ebe8e2] sm:py-6"
    )
    .children(
      isVideo(work.url)
        ? h.video
            .class("aspect-square w-full rounded-md object-cover sm:rounded-xl")
            .attrs({
              controls: "",
              loop: "",
              muted: "",
              playsinline: "",
              preload: first ? "auto" : "metadata",
              ...(first ? { autoplay: "" } : {}),
            })
            .children(h.source.attrs({ src: work.url, type: "video/mp4" }))
        : h.img
            .class("max-h-96 w-full rounded-md object-contain sm:rounded-2xl")
            .attrs({ src: work.url, alt: work.title, loading: first ? "eager" : "lazy" })
    );

export const ProjectPage = Html.component({
  name: "ProjectPage",
  props: ProjectProps,
  model: ProjectModel,
  message: ProjectMessage,
}).make({
  // The page opens with the ball already in the air, so the HTML carries it.
  init: ($) => ({ shot: nextShot(null, $.props.id) }),
  update: {
    Shoot: ($) => $.set({ shot: nextShot($.model.shot, $.props.id) }),
  },
  view: (h, model) => {
    const id = h.props.id;
    const project = projects[id as ProjectId];
    const spot = SPOTS.get(id);
    if (project === undefined) {
      return h.div.class("mx-auto flex w-full max-w-5xl flex-col").children(
        header(h),
        h.p.class("mx-auto w-full max-w-3xl pt-8 text-[17px] text-[#3d3a35]").children("Nothing here.")
      );
    }
    return h.div.class("mx-auto flex w-full max-w-5xl flex-col").children(
      header(h),
      h.div.class("mx-auto flex w-full max-w-3xl flex-col pt-8").children(
        h.a
          .attrs({ href: "/" })
          .class("court-back w-fit font-hand text-[18px] leading-none text-[#a19c93] hover:text-[#e07a2e]")
          .children("← back to the court"),
        h.div.class("flex items-baseline justify-between gap-4 pt-6").children(
          h.h1.class("flex items-center gap-2 text-[22px] text-[#1a1a1a]").children(
            h.img.class("h-6 w-6 rounded-md").attrs({ src: project.logo, alt: "", width: "24", height: "24" }),
            project.title
          ),
          spot === undefined
            ? null
            : h.span.class("flex shrink-0 items-center gap-1.5 font-hand text-[18px] leading-none text-[#a19c93]").children(
                spot.spotName.toLowerCase(),
                hexMark(h, heatColor(spot.heat))
              )
        ),
        spot === undefined ? null : h.p.class("pt-1 text-[15px] text-[#9a968e]").children(`${spot.role}. ${spot.stat}.`)
      ),
      h.figure
        .class("mx-auto w-full max-w-3xl pt-6")
        .children(
          h.div.class("relative w-full select-none overflow-hidden rounded-xl border border-[#ebe8e2] bg-[#fcfcfa]").children(
            courtSvg(h, {
              active: id,
              shot: model.shot,
              viewBox: zoomOn(id),
              label: `Where ${project.title} sits on Josh Breite's career shot chart`,
              onClick: () => ProjectMessage.Shoot(),
            })
          )
        ),
      h.p
        .class("mx-auto w-full max-w-3xl pt-8 text-[17px] leading-[1.7] text-[#3d3a35] sm:text-[19px]")
        .children(project.description),
      h.ul.class("mx-auto flex w-full max-w-3xl flex-col gap-12 pt-12").children(
        project.content.map((work, index) =>
          h.li.key(work.url).class("flex flex-col gap-3").children(
            h.div.class("grid grid-cols-1 gap-y-1 sm:grid-cols-[7rem_1fr] sm:gap-x-6").children(
              h.span.class("font-hand text-[18px] leading-none text-[#e07a2e] sm:pt-1").children(
                String(index + 1).padStart(2, "0")
              ),
              h.div.class("flex flex-col gap-1").children(
                h.h2.class("text-[15px] text-[#1a1a1a]").children(work.title),
                h.p.class("text-[15px] leading-relaxed text-[#6f6a62]").children(work.description)
              )
            ),
            media(h, work, index === 0)
          )
        )
      ),
      footer(h)
    );
  },
});
