import { createSignal, onSettled, type Accessor } from "solid-js";
import { createHighlighterCore, type HighlighterCore } from "shiki/core";
import { createJavaScriptRegexEngine } from "shiki/engine/javascript";

let highlighterPromise: Promise<HighlighterCore> | null = null;

function getHighlighter(): Promise<HighlighterCore> {
  if (!highlighterPromise) {
    highlighterPromise = createHighlighterCore({
      themes: [import("shiki/themes/github-light.mjs")],
      langs: [
        import("shiki/langs/javascript.mjs"),
        import("shiki/langs/markdown.mjs"),
        import("shiki/langs/python.mjs"),
        import("shiki/langs/http.mjs"),
        import("shiki/langs/xml.mjs"),
      ],
      engine: createJavaScriptRegexEngine(),
    }).catch((err) => {
      highlighterPromise = null;
      throw err;
    });
  }
  return highlighterPromise;
}

export function useShiki(): Accessor<HighlighterCore | null> {
  const [highlighter, setHighlighter] = createSignal<HighlighterCore | null>(null);

  onSettled(() => {
    getHighlighter()
      .then((loaded) => setHighlighter(() => loaded))
      .catch(() => {});
  });

  return highlighter;
}
