/** The top of every page. */
import { Effect } from "effect";
import { Mount } from "effect/ui";
import type { Html } from "effect/ui/html";
import { soundSwitch } from "../sound/sound";
import { icon } from "./icons";

const SoundSwitch = Mount.make("SoundSwitch", {}, (button: HTMLButtonElement) =>
  Effect.acquireRelease(
    Effect.sync(() => soundSwitch(button)),
    (stop) => Effect.sync(stop)
  ).pipe(Effect.andThen(Effect.never))
);

/** Turns the court's sounds off and on. sound.ts marks it when they are off, or waiting for a click. */
const soundButton = <Msg>(h: Html.H<Msg>) =>
  h.button
    .attrs({ type: "button", "aria-label": "Sound" })
    .class("sound-button relative -m-2 h-[34px] w-[34px] hover:text-[#e07a2e]")
    .onMount(SoundSwitch())
    .children(
      h.span
        .class("sound-hint absolute right-full top-1/2 -translate-y-1/2 whitespace-nowrap leading-none text-[#b4530f]")
        .children("click for sound"),
      h.span.class("absolute inset-2 flex").children(icon(h, "speaker", 18)),
      h.span.class("sound-waves absolute inset-2 flex").children(icon(h, "waves", 18)),
      h.span.class("sound-mute absolute inset-2 flex").children(icon(h, "mute", 18))
    );

/** The top bar: avatar, name, a title that turns over on hover, and the city. */
export const header = <Msg>(h: Html.H<Msg>) =>
  h.header
    .class("mx-auto flex w-full max-w-3xl items-center justify-between border-b border-[#ebe8e2] pb-3")
    .children(
      h.a.attrs({ href: "/" }).class("flex items-center gap-2.5").children(
        h.img.class("h-7 w-7 rounded-full").attrs({ src: "/avatar.jpg", alt: "", width: "28", height: "28" }),
        h.div.class("flex flex-col leading-tight").children(
          h.span.class("text-[15px] text-[#1a1a1a]").children("Josh Breite"),
          h.span
            .class("swap-title group relative block h-[16px] overflow-hidden text-left text-[13px] text-[#6f6a62]")
            .children(
              h.span.class("block transition-transform duration-300 group-hover:-translate-y-full").children("product engineer"),
              h.span.class("block transition-transform duration-300 group-hover:-translate-y-full").children("building at Pogo")
            )
        )
      ),
      h.div.class("flex items-center gap-4 font-hand text-[18px] text-[#6f6a62]").children(
        soundButton(h),
        h.p.children("new york")
      )
    );
