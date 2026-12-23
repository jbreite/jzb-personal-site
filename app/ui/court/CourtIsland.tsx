"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Mounts the Effect UI court game into a div. Effect UI owns everything inside
 * the div; React only gives it a place to live and tears it down on unmount.
 */
export default function CourtIsland() {
  const root = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const el = root.current;
    if (el === null) return;
    let stop: (() => void) | undefined;
    let cancelled = false;

    (async () => {
      try {
        const [{ Effect, Fiber, Layer }, { BrowserHost }, { CourtGame }] = await Promise.all([
          import("effect"),
          import("@effect/ui/html"),
          import("./CourtGame"),
        ]);
        if (cancelled) return;
        const fiber = Layer.launch(BrowserHost.mount(CourtGame, {}, el)).pipe(Effect.runFork);
        stop = () => {
          Effect.runFork(Fiber.interrupt(fiber));
        };
      } catch (error) {
        console.error("The court failed to load", error);
        setFailed(true);
      }
    })();

    return () => {
      cancelled = true;
      stop?.();
      el.replaceChildren();
    };
  }, []);

  return (
    <div>
      <div ref={root} className="min-h-[420px]" />
      {failed && (
        <p className="text-sm text-gray-500">
          The court couldn&apos;t load. Everything is in the scouting report below.
        </p>
      )}
    </div>
  );
}
