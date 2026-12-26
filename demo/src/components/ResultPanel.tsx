import { createMemo, For, Match, Show, Switch } from "solid-js";
import type { HighlighterCore } from "shiki/core";
import type { AppState, Dispatch, TransformResult } from "../types";
import { parseHtmlWithoutInlineScripts } from "../html";
import { renderMarkdown } from "../markdown";
import { PanelTabs, ScrollablePane, type PanelTab } from "./PanelTabs";

interface ResultPanelProps {
  state: AppState;
  dispatch: Dispatch;
  highlighter: HighlighterCore | null;
}

function RenderView(props: { result: TransformResult }) {
  return (
    <Switch fallback={<>{parseHtmlWithoutInlineScripts(props.result.content)}</>}>
      <Match when={props.result.contentType === "text/plain"}>
        <For each={props.result.content.split("\n")} keyed={false}>
          {(line) => (
            <span>
              {line()}
              <br />
            </span>
          )}
        </For>
      </Match>
      <Match when={props.result.contentType === "text/markdown"}>
        <>{parseHtmlWithoutInlineScripts(renderMarkdown(props.result.content))}</>
      </Match>
    </Switch>
  );
}

function CodeView(props: { result: TransformResult; highlighter: HighlighterCore | null }) {
  const html = createMemo(() => {
    const { content, contentType } = props.result;
    if (
      !content ||
      !(contentType === "text/html" || contentType === "application/xhtml+xml") ||
      !props.highlighter
    ) {
      return null;
    }
    return props.highlighter.codeToHtml(content, {
      lang: "xml",
      theme: "github-light",
    });
  });

  return (
    <Show when={html()} fallback={<pre class="text-sm">{props.result.content}</pre>}>
      {(highlighted) => <div class="text-sm" innerHTML={highlighted()} />}
    </Show>
  );
}

export function ResultPanel(props: ResultPanelProps) {
  const result = createMemo(() => props.state.result);

  const tabs: PanelTab[] = [
    {
      key: "render",
      title: () => "Render",
      content: () => (
        <ScrollablePane>
          <Show when={result()}>
            {(shown) => (
              <div class="rendered-result prose max-w-none prose-neutral prose-h1:text-3xl prose-a:[font-weight:inherit] prose-blockquote:font-normal prose-blockquote:not-italic prose-code:font-normal prose-code:before:content-none prose-code:after:content-none">
                <RenderView result={shown()} />
              </div>
            )}
          </Show>
        </ScrollablePane>
      ),
    },
    {
      key: "code",
      title: () => "Code",
      content: () => (
        <ScrollablePane>
          <Show when={result()}>
            {(shown) => <CodeView result={shown()} highlighter={props.highlighter} />}
          </Show>
        </ScrollablePane>
      ),
    },
  ];

  return (
    <PanelTabs
      label="Result"
      tabs={tabs}
      activeKey={props.state.resultTab}
      onSelect={(tab) => props.dispatch({ type: "SET_RESULT_TAB", tab })}
    />
  );
}
