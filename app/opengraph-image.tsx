/** The picture shown when someone shares a link to the site: the court, with a shot in the air. */
import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { Effect, Schema } from "effect";
import { UiSchema } from "effect/ui";
import { Html, HtmlServer } from "effect/ui/html";
import { careerSpots } from "@/constants/career";
import { VIEW_H, VIEW_W, toPct } from "@/lib/court/chart";
import { courtSvg } from "./site/court/Court";
import { INK, ORANGE, PAPER } from "./site/ui/colors";

export const alt = "Josh Breite, product engineer in New York, and a shot chart of what Josh has worked on";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const COURT_W = 716;
const COURT_H = (COURT_W * VIEW_H) / VIEW_W;
/** Room around the court, in its own units. */
const EDGE = 5;
const EDGE_PX = (EDGE * COURT_W) / VIEW_W;
const SHIFT = { left: "0%", center: "-50%", right: "-100%" } as const;

const assets = join(process.cwd(), "assets");
const [inter, interSemiBold, caveat, avatar] = await Promise.all([
  readFile(join(assets, "Inter-400.woff")),
  readFile(join(assets, "Inter-600.woff")),
  readFile(join(assets, "Caveat-600.woff")),
  readFile(join(assets, "avatar.jpg"), "base64"),
]);

/** The same court the pages draw. */
const CourtPicture = Html.component({
  name: "CourtPicture",
  props: Schema.Struct({}),
  model: Schema.Struct({}),
  message: UiSchema.TaggedEnum({ Nothing: {} }),
}).make({
  init: () => ({}),
  update: { Nothing: ($) => $.set({}) },
  view: (h) => courtSvg(h, { lit: null, label: alt }),
});

const svgSource = (svg: string) => `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`;

export default async function Image() {
  const { html } = await Effect.runPromise(HtmlServer.renderToHtml(CourtPicture, {}));
  // A page doesn't need the first of these, but a file does. The rest is room for lines that wander over the edge.
  const court = html
    .replace("<svg", '<svg xmlns="http://www.w3.org/2000/svg"')
    .replace(`viewBox="0 0 ${VIEW_W} ${VIEW_H}"`, `viewBox="${-EDGE} ${-EDGE} ${VIEW_W + 2 * EDGE} ${VIEW_H + 2 * EDGE}"`);

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          background: PAPER,
          color: INK,
          fontFamily: "Inter",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", width: 340, marginLeft: 72 }}>
          <img
            src={`data:image/jpeg;base64,${avatar}`}
            width={112}
            height={112}
            style={{ borderRadius: 56, objectFit: "cover" }}
            alt=""
          />
          <div style={{ fontSize: 58, fontWeight: 600, letterSpacing: -1.8, lineHeight: 1, marginTop: 32 }}>
            Josh Breite
          </div>
          <div style={{ fontSize: 30, color: "#6f6a62", marginTop: 16 }}>product engineer</div>
          <div style={{ fontFamily: "Caveat", fontSize: 40, color: ORANGE, marginTop: 10 }}>new york</div>
        </div>
        <div
          style={{ display: "flex", position: "absolute", right: 48, top: (630 - COURT_H) / 2, width: COURT_W, height: COURT_H }}
        >
          <img
            src={svgSource(court)}
            width={COURT_W + 2 * EDGE_PX}
            height={COURT_H + 2 * EDGE_PX}
            style={{ position: "absolute", left: -EDGE_PX, top: -EDGE_PX }}
            alt=""
          />
          {careerSpots.map(({ id, title, label }) => (
            <div
              key={id}
              style={{
                position: "absolute",
                ...toPct(label.x, label.y),
                transform: `translate(${SHIFT[label.align]}, -50%)`,
                fontFamily: "Caveat",
                fontSize: 30,
                lineHeight: 1,
              }}
            >
              {title}
            </div>
          ))}
          <svg
            viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
            width={COURT_W}
            height={COURT_H}
            style={{ position: "absolute", left: 0, top: 0 }}
          >
            {/* A corner three. */}
            <path
              d="M50,340 Q86,262 126,316"
              fill="none"
              stroke={INK}
              strokeWidth="2"
              strokeLinecap="round"
              strokeDasharray="1 7"
            />
            <g transform="translate(133 327) rotate(-25) scale(1.9)" stroke={INK} fill="none">
              <circle r="7" fill={ORANGE} strokeWidth="1.2" />
              <path d="M-7,0 Q0,-3 7,0 M0,-7 Q-3,0 0,7" strokeWidth="0.9" opacity="0.7" />
            </g>
          </svg>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Inter", data: inter, style: "normal", weight: 400 },
        { name: "Inter", data: interSemiBold, style: "normal", weight: 600 },
        { name: "Caveat", data: caveat, style: "normal", weight: 600 },
      ],
    }
  );
}
