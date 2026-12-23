"use client";

import { useEffect } from "react";

/**
 * Tells the Effect UI chart which row of the lists is hovered or focused, so
 * the matching cluster lights up. Rows are marked with `data-spot`. The chart
 * answers by setting `data-active` on the rows itself.
 */
export default function CourtSync() {
  useEffect(() => {
    let current: string | null = null;
    const send = (id: string | null) => {
      if (id === current) return;
      current = id;
      document.dispatchEvent(new CustomEvent("court:point", { detail: { id } }));
    };
    const spotOf = (target: EventTarget | null) =>
      target instanceof Element ? target.closest<HTMLElement>("[data-spot]")?.dataset.spot ?? null : null;
    const over = (event: Event) => {
      const id = spotOf(event.target);
      if (id !== null) send(id);
    };
    const out = (event: Event) => {
      const next = spotOf((event as PointerEvent | FocusEvent).relatedTarget);
      if (spotOf(event.target) !== null && next === null) send(null);
    };
    document.addEventListener("pointerover", over);
    document.addEventListener("pointerout", out);
    document.addEventListener("focusin", over);
    document.addEventListener("focusout", out);
    return () => {
      document.removeEventListener("pointerover", over);
      document.removeEventListener("pointerout", out);
      document.removeEventListener("focusin", over);
      document.removeEventListener("focusout", out);
    };
  }, []);
  return null;
}
