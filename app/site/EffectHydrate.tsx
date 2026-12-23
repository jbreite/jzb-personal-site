"use client";

import { useEffect } from "react";
import type { Layer as LayerType } from "effect";
import { pages, type PageName } from "./pages";

/**
 * Makes a server-rendered Effect UI page interactive. Effect UI owns the
 * markup inside the target; React renders nothing here and only starts and
 * stops it. If this fails, the page still works as plain HTML and links.
 */
export default function EffectHydrate({
  name,
  props,
  state,
  target,
}: {
  name: PageName;
  props: unknown;
  state: string;
  target: string;
}) {
  useEffect(() => {
    const el = document.getElementById(target);
    if (el === null) return;
    let stop: (() => void) | undefined;
    let cancelled = false;

    (async () => {
      try {
        const [{ Effect, Fiber, Layer }, { HtmlHydrate }, component] = await Promise.all([
          import("effect"),
          import("@effect/ui/html"),
          pages[name](),
        ]);
        if (cancelled) return;
        // Every page is self-contained: no services, no errors to handle.
        const app = HtmlHydrate.hydrate(component as never, props as never, el, JSON.parse(state)) as LayerType.Layer<never>;
        const fiber = Layer.launch(app).pipe(Effect.runFork);
        stop = () => {
          Effect.runFork(Fiber.interrupt(fiber));
        };
      } catch (error) {
        console.error(`The ${name} page didn't become interactive`, error);
      }
    })();

    return () => {
      cancelled = true;
      stop?.();
    };
  }, [name, props, state, target]);

  return null;
}
