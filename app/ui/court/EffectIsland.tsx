"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Mounts one Effect UI component into a div. Effect UI owns everything inside
 * the div; React only gives it a place to live and tears it down on unmount.
 * Each piece is loaded on its own, so a toy's code arrives only with its section.
 */
const pieces = {
  court: () => import("./CourtChart").then((m) => m.CourtChart),
  fire: () => import("../toys/FireToy").then((m) => m.FireToy),
  bashkit: () => import("../toys/BashkitToy").then((m) => m.BashkitToy),
  herd: () => import("../toys/HerdToy").then((m) => m.HerdToy),
  bsquared: () => import("../toys/BetToy").then((m) => m.BetToy),
  iceberg: () => import("../toys/SwapToy").then((m) => m.SwapToy),
} as const;

export type IslandName = keyof typeof pieces;
/** Every piece is a self-contained component with no props and no services, so one type fits them all. */
type Piece = Awaited<ReturnType<(typeof pieces)["court"]>>;

export default function EffectIsland({ name, className }: { name: IslandName; className?: string }) {
  const root = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const el = root.current;
    if (el === null) return;
    let stop: (() => void) | undefined;
    let cancelled = false;

    (async () => {
      try {
        const [{ Effect, Fiber, Layer }, { BrowserHost }, component] = await Promise.all([
          import("effect"),
          import("@effect/ui/html"),
          pieces[name](),
        ]);
        if (cancelled) return;
        const fiber = Layer.launch(BrowserHost.mount(component as Piece, {}, el)).pipe(Effect.runFork);
        stop = () => {
          Effect.runFork(Fiber.interrupt(fiber));
        };
      } catch (error) {
        console.error(`The ${name} piece failed to load`, error);
        setFailed(true);
      }
    })();

    return () => {
      cancelled = true;
      stop?.();
      el.replaceChildren();
    };
  }, [name]);

  return (
    <div className={className}>
      <div ref={root} />
      {failed && <p className="text-[13px] text-[#a19c93]">This one didn&apos;t load.</p>}
    </div>
  );
}
