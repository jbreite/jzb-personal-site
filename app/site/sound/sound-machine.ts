/**
 * Whether the court makes a sound. It is on unless turned off, but most
 * browsers hold it back until the page is clicked, tapped or typed on. What was
 * missed meanwhile isn't played late.
 */
export type SoundState =
  /** Turned off. `running` when the browser would let it play. */
  | { readonly status: "off"; readonly running: boolean }
  /** On, but the browser is holding it back, or a phone call or the like has stopped it. */
  | { readonly status: "held" }
  | { readonly status: "playing" }
  /** On, but this browser can't make any. */
  | { readonly status: "unavailable" };

export type SoundEvent =
  /** The page is ready. `off` is what was chosen on an earlier visit. */
  | { readonly type: "opened"; readonly off: boolean }
  /** A click, tap or key anywhere, which is when a browser lets sound start. */
  | { readonly type: "page.used" }
  /** `early` when it was clicked before the page was ready (see hydrate.ts). */
  | { readonly type: "button.clicked"; readonly early: boolean }
  | { readonly type: "synth.changed"; readonly running: boolean }
  | { readonly type: "synth.failed" };

/** `thump` lets the button be heard. */
export type SoundEffect = "start" | "remember.on" | "remember.off" | "thump";

type SoundTransition = { readonly state: SoundState; readonly effects: ReadonlyArray<SoundEffect> };

export const NEW_SOUND: SoundState = { status: "held" };

const stay = (state: SoundState): SoundTransition => ({ state, effects: [] });

export function transitionSound(state: SoundState, event: SoundEvent): SoundTransition {
  switch (event.type) {
    case "opened":
      if (event.off) return stay({ status: "off", running: selectRunning(state) });
      return selectRunning(state) ? stay({ status: "playing" }) : { state: { status: "held" }, effects: ["start"] };

    case "page.used":
      return state.status === "held" ? { state, effects: ["start"] } : stay(state);

    case "button.clicked":
      if (state.status === "playing") {
        // A click from before the page was ready was on a sound that wasn't playing yet.
        if (event.early) return { state, effects: ["remember.on", "thump"] };
        return { state: { status: "off", running: true }, effects: ["remember.off"] };
      }
      if (state.status === "off" && state.running) {
        return { state: { status: "playing" }, effects: ["remember.on", "thump"] };
      }
      // Lets a sound that was held back start, rather than turning it off unheard.
      return { state: { status: "held" }, effects: ["remember.on", "start"] };

    case "synth.changed":
      if (state.status === "off") return stay({ status: "off", running: event.running });
      return stay({ status: event.running ? "playing" : "held" });

    case "synth.failed":
      return stay(state.status === "off" ? state : { status: "unavailable" });
  }
}

const selectRunning = (state: SoundState) => state.status === "playing" || (state.status === "off" && state.running);

/** Whether it is on but silent until the page is clicked. */
export const selectSoundHeld = ({ status }: SoundState) => status === "held";

/** What the button shows. */
export const selectSoundOn = ({ status }: SoundState) => status === "held" || status === "playing";
