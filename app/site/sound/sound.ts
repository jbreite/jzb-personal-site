/** The page's one sound (sound-machine.ts): its button, its memory of being turned off, and what the ball plays. */
import {
  NEW_SOUND,
  selectSoundHeld,
  selectSoundOn,
  transitionSound,
  type SoundEffect,
  type SoundEvent,
  type SoundState,
} from "./sound-machine";
import { makeSynth, type Sound, type Synth } from "./synth";

/** Set in the browser's storage when it is turned off. */
const OFF = "sound-off";

/** Runs as the page's HTML arrives, before any of it shows, so a button left off never shows as on. */
export const SOUND_BEFORE_PAINT = `try {
  if (localStorage.getItem("${OFF}") !== null) document.querySelector(".sound-button")?.classList.add("is-off");
} catch {}`;

let state: SoundState = NEW_SOUND;
/** Made the first time it is wanted. */
let synth: Synth | null = null;
let show: () => void = () => {};

const send = (event: SoundEvent) => {
  const next = transitionSound(state, event);
  state = next.state;
  next.effects.forEach(run);
  show();
};

const run = (effect: SoundEffect) => {
  switch (effect) {
    case "start":
      try {
        synth ??= makeSynth((running) => send({ type: "synth.changed", running }));
        synth.start();
      } catch {
        send({ type: "synth.failed" });
      }
      return;

    case "thump":
      return playSound({ type: "bounce", hard: 0.7 });

    case "remember.on":
    case "remember.off":
      try {
        if (effect === "remember.off") localStorage.setItem(OFF, "1");
        else localStorage.removeItem(OFF);
      } catch {
        // Storage is blocked, so nothing is remembered.
      }
      return;
  }
};

const wasTurnedOff = () => {
  try {
    return localStorage.getItem(OFF) !== null;
  } catch {
    return false;
  }
};

/** Plays it now or not at all. */
export const playSound = (sound: Sound) => {
  if (state.status === "playing") synth?.play(sound);
};

/**
 * Makes `button` turn the sound on and off, and starts it as soon as the
 * browser allows. Returns a way to stop.
 */
export const soundSwitch = (button: HTMLElement) => {
  const done = new AbortController();
  const { signal } = done;
  show = () => {
    button.classList.toggle("is-off", !selectSoundOn(state));
    button.classList.toggle("is-held", selectSoundHeld(state));
    button.setAttribute("aria-pressed", String(selectSoundOn(state)));
  };
  window.addEventListener("click", () => send({ type: "page.used" }), { capture: true, signal });
  window.addEventListener(
    "keydown",
    ({ target }) => {
      // A key on the button is about to click it. Starting the sound first would have that turn it off.
      if (target !== button) send({ type: "page.used" });
    },
    { capture: true, signal }
  );
  // A script's click is one from before the page was ready, passed on by hydrate.ts.
  button.addEventListener("click", ({ isTrusted }) => send({ type: "button.clicked", early: !isTrusted }), { signal });
  send({ type: "opened", off: wasTurnedOff() });
  return () => {
    done.abort();
    show = () => {};
  };
};
