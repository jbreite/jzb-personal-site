/**
 * Resolves once the mouse has all but stopped, so the spots it only crosses on
 * its way light up and nothing more. A mouse that keeps drifting has to be
 * looking at something, so it doesn't wait long. Without a mouse it is quick.
 *
 * With the card open, a mouse on its way up may be going to the card, so then
 * only a stop will do. Otherwise the card would change before it got there.
 */
export const mouseSettled = (cardOpen: boolean, signal: AbortSignal) =>
  new Promise<void>((resolve) => {
    const SAMPLE = 45;
    let from: PointerEvent | null = null;
    let to: PointerEvent | null = null;
    let samples = 0;
    // Quiet samples still wanted since the mouse was last on its way up, which it may already be.
    let doubt = cardOpen ? 3 : 0;
    const done = new AbortController();
    const moved = (event: PointerEvent) => {
      from ??= event;
      to = event;
    };
    window.addEventListener("pointermove", moved, { passive: true, signal: done.signal });
    const timer = window.setInterval(() => {
      samples += 1;
      const dx = from === null || to === null ? 0 : to.clientX - from.clientX;
      const dy = from === null || to === null ? 0 : to.clientY - from.clientY;
      from = to;
      const rising = cardOpen && dy < -3 && -dy > Math.abs(dx) * 0.5;
      // A quiet sample or two can be a hitch rather than a stop.
      doubt = rising ? 3 : doubt - 1;
      if (samples < 2 || doubt > 0 || (Math.hypot(dx, dy) > 12 && samples < 8)) return;
      done.abort();
      resolve();
    }, SAMPLE);
    done.signal.addEventListener("abort", () => window.clearInterval(timer));
    // Pointing at something else first gives up on this one.
    signal.addEventListener("abort", () => done.abort(), { signal: done.signal });
  });
