import { createMemo, For, Match, Show, Switch } from "solid-js";
import type { JSX } from "@solidjs/web";
import type { HighlighterCore } from "shiki/core";
import type { AppState, Dispatch, TransformResult } from "../types";
import { parseHtmlWithoutInlineScripts } from "../html";
import { renderMarkdown } from "../markdown";
import { Tabs, type TabItem } from "./Tabs";

interface ResultPanelProps {
  state: AppState;
  dispatch: Dispatch;
  highlighter: HighlighterCore | null;
}

const TAB_PANE_STYLE: JSX.CSSProperties = {
  "margin-top": "1rem",
  height: "calc(100vh - 450px)",
  width: "540px",
  overflow: "scroll",
};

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
    <Show when={html()} fallback={<pre>{props.result.content}</pre>}>
      {(highlighted) => <div innerHTML={highlighted()} />}
    </Show>
  );
}

export function ResultPanel(props: ResultPanelProps) {
  const result = createMemo(() => props.state.result);

  const tabs: TabItem[] = [
    {
      key: "render",
      title: () => "Render",
      content: () => (
        <div style={TAB_PANE_STYLE}>
          <Show when={result()}>{(shown) => <RenderView result={shown()} />}</Show>
        </div>
      ),
    },
    {
      key: "code",
      title: () => "Code",
      content: () => (
        <div style={TAB_PANE_STYLE}>
          <Show when={result()}>
            {(shown) => <CodeView result={shown()} highlighter={props.highlighter} />}
          </Show>
        </div>
      ),
    },
  ];

  return (
    <Tabs
      items={tabs}
      activeKey={props.state.resultTab}
      onSelect={(tab) => props.dispatch({ type: "SET_RESULT_TAB", tab })}
    />
  );
}
