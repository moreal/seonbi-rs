import { createMemo, Show } from "solid-js";
import type { HighlighterCore } from "shiki/core";

interface CodeExampleTabProps {
  code: string;
  language: "javascript" | "python" | "http";
  highlighter: HighlighterCore | null;
}

export function CodeExampleTab(props: CodeExampleTabProps) {
  const code = createMemo(() => props.code);
  const html = createMemo(() => {
    if (!props.highlighter) return null;
    return props.highlighter.codeToHtml(code(), {
      lang: props.language,
      theme: "github-light",
    });
  });

  return (
    <Show when={html()} fallback={<pre class="text-sm">{code()}</pre>}>
      {(highlighted) => <div class="text-sm" innerHTML={highlighted()} />}
    </Show>
  );
}
