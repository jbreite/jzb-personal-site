"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Mounts the Effect UI court chart into a div. Effect UI owns everything inside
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
        const [{ Effect, Fiber, Layer }, { BrowserHost }, { CourtChart }] = await Promise.all([
          import("effect"),
          import("@effect/ui/html"),
          import("./CourtChart"),
        ]);
        if (cancelled) return;
        const fiber = Layer.launch(BrowserHost.mount(CourtChart, {}, el)).pipe(Effect.runFork);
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
      <div ref={root} className="aspect-[50/36]" />
      {failed && (
        <p className="text-sm text-gray-500">
          The court couldn&apos;t load. Everything is below.
        </p>
      )}
    </div>
  );
}
