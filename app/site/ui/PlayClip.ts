import { Effect } from "effect";
import { Component, Mount } from "effect/ui";

/**
 * Plays a silent clip as soon as it is on the page, in place of the `autoplay`
 * attribute, which ignores reduced motion. With that on, the clip stays still.
 * Muting has to be done on the element itself, since browsers ignore the
 * `muted` attribute on a video made by script and then refuse to play it.
 */
export const PlayClip = Mount.make("PlayClip", {}, (video: HTMLVideoElement) =>
  Effect.sync(() => {
    video.muted = true;
    // Refused in low power mode: it stays still, which is fine.
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) video.play().catch(() => {});
    return Component.noop;
  })
);
