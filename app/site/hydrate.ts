/**
 * Makes a server-rendered page interactive, once its opening has played. Until
 * then it is plain HTML and links, and stays that way if this fails.
 */
import { loadPage, type PageName } from "./pages";

/** What someone did before anything was listening. */
type Early = { readonly mouse: PointerEvent | undefined; readonly click: MouseEvent | undefined };

/**
 * Waits for the page's opening animations, which starting Effect UI would
 * freeze part way, unless someone starts using the page first.
 */
const opened = async (el: HTMLElement, stopped: AbortSignal): Promise<Early> => {
  let mouse: PointerEvent | undefined;
  let click: MouseEvent | undefined;
  const done = new AbortController();
  const signal = AbortSignal.any([done.signal, stopped]);
  await new Promise<unknown>((resolve) => {
    window.addEventListener("pointermove", (event) => (mouse = event), { signal });
    window.addEventListener("click", (event) => resolve((click = event)), { signal });
    window.addEventListener("keydown", resolve, { signal });
    stopped.addEventListener("abort", resolve, { signal: done.signal });
    Promise.allSettled(el.getAnimations({ subtree: true }).map((animation) => animation.finished)).then(resolve);
  });
  done.abort();
  return { mouse, click };
};

/** Tells the page about a mouse that is already over something in it. */
const enter = (el: HTMLElement, { pointerType, clientX, clientY }: PointerEvent) => {
  const over: Element[] = [];
  let at = document.elementFromPoint(clientX, clientY);
  if (!el.contains(at)) return;
  for (; at !== null && at !== el; at = at.parentElement) over.unshift(at);
  for (const node of over) node.dispatchEvent(new PointerEvent("pointerenter", { pointerType, clientX, clientY }));
};

/** Clicks again on what was clicked too early. Links worked without us. */
const clickAgain = (el: HTMLElement, click: MouseEvent) => {
  const { target } = click;
  if (target instanceof Element && el.contains(target) && target.closest("a") === null)
    target.dispatchEvent(new PointerEvent("click", click));
};

/** Runs the page in `el` until `signal` aborts. `state` is what the server rendered it with. */
export const hydrate = async (name: PageName, el: HTMLElement, state: string, signal: AbortSignal) => {
  const code = import("./runtime");
  const { mouse, click } = await opened(el, signal);
  const { Effect, HtmlHydrate } = (await code).runtime();
  const page = await loadPage(name);
  if (signal.aborted) return;

  const rendered = JSON.parse(state);
  const replay = Effect.sync(() => {
    if (mouse?.pointerType === "mouse") enter(el, mouse);
    if (click !== undefined) clickAgain(el, click);
  });
  const app = HtmlHydrate.hydrateEffect(page, HtmlHydrate.decodeProps(page, rendered), el, rendered).pipe(
    Effect.flatMap((root) => root.adopted),
    Effect.andThen(replay),
    Effect.andThen(Effect.never),
    Effect.scoped
  );
  await Effect.runPromise(app, { signal });
};
