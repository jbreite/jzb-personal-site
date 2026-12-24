/* eslint-disable @typescript-eslint/no-require-imports */

/**
 * The parts of Effect UI that start a page, downloaded with this file but not
 * run until they're asked for: `import` would run them as soon as they arrived,
 * which freezes the page for a moment. `require` waits for the call. Asking for
 * each part by itself keeps the rest out of the download.
 */
export const runtime = () => ({
  Effect: require("effect/Effect") as typeof import("effect/Effect"),
  HtmlHydrate: require("effect/ui/html/HtmlHydrate") as typeof import("effect/ui/html/HtmlHydrate"),
});
