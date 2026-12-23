"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Mounts the Effect UI shot chart into a div. Effect UI owns everything inside
 * the div; React only gives it a place to live and tears it down on unmount.
 */
export default function ShotChartIsland() {
  const root = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const el = root.current;
    if (el === null) return;
    let stop: (() => void) | undefined;
    let cancelled = false;

    (async () => {
      try {
        const [{ Effect, Fiber, Layer }, { BrowserHost }, { ShotChart }] = await Promise.all([
          import("effect"),
          import("@effect/ui/html"),
          import("./ShotChart"),
        ]);
        if (cancelled) return;
        const fiber = Layer.launch(BrowserHost.mount(ShotChart, {}, el)).pipe(Effect.runFork);
        stop = () => {
          Effect.runFork(Fiber.interrupt(fiber));
        };
      } catch (error) {
        console.error("Shot chart failed to mount", error);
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
      <div ref={root} className="min-h-[200px]" />
      {failed && <p className="text-sm text-gray-500">The chart couldn&apos;t load.</p>}
    </div>
  );
}
