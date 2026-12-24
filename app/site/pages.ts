import type { Component } from "effect/ui";
import type { Html } from "effect/ui/html";

/** Every Effect UI page, by name, for the server and the browser to agree on. */
const pages = {
  home: () => import("./home/Home").then((m) => m.Home),
  project: () => import("./project/ProjectPage").then((m) => m.ProjectPage),
} as const;

export type PageName = keyof typeof pages;
export type PageProps<N extends PageName> = Component.Props<Awaited<ReturnType<(typeof pages)[N]>>>;

/**
 * A page as the code that starts it sees it. Each stands alone, with nothing to
 * provide and no errors to handle. TypeScript can't follow which props go with
 * which name through a union, so they are checked where a page is asked for
 * (EffectPage.tsx) and `any` here.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AnyPage = Component.Component<string, any, any, any, never, never, Html.Elements>;

export const loadPage = (name: PageName): Promise<AnyPage> => pages[name]();
