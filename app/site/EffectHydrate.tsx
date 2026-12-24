"use client";

import { useEffect } from "react";
import { hydrate } from "./hydrate";
import type { PageName } from "./pages";

/**
 * Effect UI owns the markup inside the target; React renders nothing here and
 * only starts and stops it.
 */
export default function EffectHydrate({ name, state, target }: { name: PageName; state: string; target: string }) {
  useEffect(() => {
    const el = document.getElementById(target);
    if (el === null) return;
    const running = new AbortController();
    hydrate(name, el, state, running.signal).catch((error) => {
      if (!running.signal.aborted) console.error(`The ${name} page didn't become interactive`, error);
    });
    return () => running.abort();
  }, [name, state, target]);

  return null;
}
