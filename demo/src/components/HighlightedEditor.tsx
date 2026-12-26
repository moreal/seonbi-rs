import { createEffect, createMemo, createSignal, Show } from "solid-js";
import type { HighlighterCore } from "shiki/core";

type HighlightLanguage = "markdown" | "xml";

interface HighlightedEditorProps {
  value: string;
  onChange: (value: string) => void;
  language: HighlightLanguage | null;
  highlighter: HighlighterCore | null;
}

export function HighlightedEditor(props: HighlightedEditorProps) {
  let textarea: HTMLTextAreaElement | undefined;
  let highlight: HTMLDivElement | undefined;
  const [isComposing, setIsComposing] = createSignal(false);

  const value = createMemo(() => props.value);
  const html = createMemo(() => {
    if (!props.highlighter || !props.language) {
      return null;
    }

    return props.highlighter.codeToHtml(value() || " ", {
      lang: props.language,
      theme: "github-light",
    });
  });
  const shownHtml = createMemo(() => (isComposing() ? null : html()));

  function syncScrollPosition() {
    if (!textarea || !highlight) return;
    highlight.scrollTop = textarea.scrollTop;
    highlight.scrollLeft = textarea.scrollLeft;
  }

  createEffect(shownHtml, syncScrollPosition);

  return (
    <div class="highlighted-editor">
      <Show when={shownHtml()}>
        {(highlighted) => (
          <div
            ref={(element) => (highlight = element)}
            aria-hidden="true"
            class="highlighted-editor__highlight"
            innerHTML={highlighted()}
          />
        )}
      </Show>
      <textarea
        ref={(element) => (textarea = element)}
        class={[
          "highlighted-editor__input",
          { "highlighted-editor__input--overlay": shownHtml() !== null },
        ]}
        spellcheck="false"
        value={value()}
        wrap="off"
        onInput={(event) => props.onChange(event.currentTarget.value)}
        onCompositionEnd={() => setIsComposing(false)}
        onCompositionStart={() => setIsComposing(true)}
        onScroll={syncScrollPosition}
      />
    </div>
  );
}
