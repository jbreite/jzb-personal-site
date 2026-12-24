/** The small marks the pages share. */
import type { Html } from "effect/ui/html";

/** A small flat hex, as in the chart. */
export const hexMark = <Msg>(h: Html.H<Msg>, color: string, size = 10) =>
  h.svg
    .class("inline-block shrink-0")
    .attrs({ width: String(size), height: String(size), viewBox: "-5 -5 10 10", "aria-hidden": "true" })
    .children(h.path.attrs({ d: "M4.33,-2.5L4.33,2.5L0,5L-4.33,2.5L-4.33,-2.5L0,-5Z", fill: color }));

/**
 * Drawn to look like the court's pen lines: the strokes bow a little, the ends
 * overshoot, and no two sides match. On a 16 by 16 grid.
 */
const ICONS = {
  out: "M3.1 13C5.4 11.3 8.8 7.6 12.7 3.2M6 4.2C8.3 3.5 10.6 3.2 13 2.9C13.1 5.2 12.8 7.5 12.1 9.7",
  right: "M1.6 8.9C5 7.4 9.4 7.3 14.2 8.1M9.6 3.7C10.8 5.6 12.4 7.1 14.4 8.1C12.5 9 10.9 10.5 9.9 12.6",
  left: "M14.4 7.3C10.9 8.7 6.6 8.8 1.9 8M6.6 3.5C5.3 5.5 3.7 7 1.7 8C3.5 9.1 5 10.6 5.9 12.7",
  speaker: "M1.9 6.1C2.9 5.9 3.9 5.9 4.8 6C6.1 5 7.3 3.9 8.4 2.6C8.8 6.2 8.7 9.9 8.3 13.5C7.2 12.3 6 11.1 4.7 10.1C3.7 10.2 2.8 10.2 1.8 10C1.7 8.7 1.7 7.4 1.9 6.1Z",
  waves: "M10.9 5.8C11.8 7.2 11.8 8.9 10.8 10.3M12.9 3.9C14.7 6.4 14.6 9.8 12.7 12.2",
  mute: "M11.2 6.1C12.3 7.1 13.5 8.4 14.6 10M14.5 5.9C13.3 7.1 12.2 8.5 11.1 10.2",
  close: "M3 3.5C6 5.8 9.6 9.4 13.1 13.2M12.8 2.9C10.1 6.4 6.6 9.9 2.8 12.7",
} as const;

/** A small hand-drawn icon in the color of the text around it. */
export const icon = <Msg>(h: Html.H<Msg>, name: keyof typeof ICONS, size = 13) =>
  h.svg
    .class("inline-block shrink-0")
    .attrs({
      width: String(size),
      height: String(size),
      viewBox: "0 0 16 16",
      fill: "none",
      stroke: "currentColor",
      "stroke-width": "1.6",
      "stroke-linecap": "round",
      "stroke-linejoin": "round",
      "aria-hidden": "true",
    })
    .children(h.path.attrs({ d: ICONS[name] }));

