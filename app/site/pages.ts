/** Every Effect UI page, by name, for the server and the browser to agree on. */
export const pages = {
  home: () => import("./Home").then((m) => m.Home),
  project: () => import("./ProjectPage").then((m) => m.ProjectPage),
} as const;

export type PageName = keyof typeof pages;
export type PageProps = { home: Record<string, never>; project: { readonly id: string } };
