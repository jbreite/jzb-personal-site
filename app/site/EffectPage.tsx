import { HtmlServer } from "@effect/ui/html";
import { Effect } from "effect";
import EffectHydrate from "./EffectHydrate";
import { pages, type PageName, type PageProps } from "./pages";

/**
 * Renders one Effect UI page to HTML on the server, at build time for these
 * static pages, so it shows before any code runs. EffectHydrate then picks
 * that HTML up in the browser and makes it interactive.
 */
export default async function EffectPage<N extends PageName>({ name, props }: { name: N; props: PageProps[N] }) {
  const component = await pages[name]();
  const rendered = await Effect.runPromise(
    HtmlServer.renderToHtml(component as never, props as never, { budget: 0 }) as Effect.Effect<
      HtmlServer.Rendered<unknown>
    >
  );
  for (const failure of rendered.failures) console.error(`The ${name} page failed to render on the server`, failure);
  const id = `effect-${name}`;
  return (
    <>
      <div id={id} dangerouslySetInnerHTML={{ __html: rendered.html }} />
      <EffectHydrate name={name} props={props} state={HtmlServer.serializeState(rendered.state)} target={id} />
    </>
  );
}
