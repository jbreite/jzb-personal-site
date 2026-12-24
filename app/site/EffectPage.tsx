import { Effect } from "effect";
import { HtmlServer } from "effect/ui/html";
import EffectHydrate from "./EffectHydrate";
import { loadPage, type PageName, type PageProps } from "./pages";
import { SOUND_BEFORE_PAINT } from "./sound/sound";

/**
 * Renders one Effect UI page to HTML on the server, at build time for these
 * static pages, so it shows before any code runs. EffectHydrate then picks
 * that HTML up in the browser and makes it interactive.
 */
export default async function EffectPage<N extends PageName>({ name, props }: { name: N; props: PageProps<N> }) {
  const page = await loadPage(name);
  const rendered = await Effect.runPromise(HtmlServer.renderToHtml(page, props, { budget: 0, includeProps: true }));
  for (const failure of rendered.failures) console.error(`The ${name} page failed to render on the server`, failure);
  const id = `effect-${name}`;
  return (
    <>
      {/* The script below may change it before React looks. */}
      <div id={id} suppressHydrationWarning dangerouslySetInnerHTML={{ __html: rendered.html }} />
      <script dangerouslySetInnerHTML={{ __html: SOUND_BEFORE_PAINT }} />
      <EffectHydrate name={name} state={HtmlServer.serializeState(rendered.state)} target={id} />
    </>
  );
}
