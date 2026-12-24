import { spotById, type SpotId } from "@/constants/career";
import { linkTo } from "../ui/links";
import { HomeMessage, type H } from "./model";

/** A spot's own link, or a plain element that can still be reached with the keyboard. */
export const spotElement = (h: H, id: SpotId, plain: "span" | "div" = "span") => {
  const { href } = spotById[id];
  return href === null ? h[plain].attrs({ tabindex: "0" }) : h.a.attrs(linkTo(href));
};

/** A spot's name off the court, which lights it and shoots from it. */
export const spotName = (h: H, id: SpotId, plain?: "span" | "div") =>
  spotElement(h, id, plain)
    .on("pointerenter", HomeMessage.Named({ id }))
    .on("focus", HomeMessage.Named({ id }))
    .on("pointerleave", HomeMessage.Left())
    .on("blur", HomeMessage.Left());
