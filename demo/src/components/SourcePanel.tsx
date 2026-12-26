import { createMemo } from "solid-js";
import type { HighlighterCore } from "shiki/core";
import type { AppState, Dispatch } from "../types";
import {
  buildHttpRequestBody,
  buildWasmExample,
  buildNodeExample,
  buildPythonExample,
} from "../App";
import { CodeExampleTab } from "./CodeExampleTab";
import { HighlightedEditor } from "./HighlightedEditor";
import { PanelTabs, ScrollablePane, type PanelTab } from "./PanelTabs";

interface SourcePanelProps {
  state: AppState;
  dispatch: Dispatch;
  highlighter: HighlighterCore | null;
}

function buildHttpRequestText(state: AppState): string {
  const body = buildHttpRequestBody(state);
  const json = JSON.stringify(body, null, 2);
  return `POST / HTTP/1.1\nHost: localhost:3800\nContent-Type: application/json\n\n${json}`;
}

export function SourcePanel(props: SourcePanelProps) {
  const isHtml = createMemo(
    () =>
      props.state.source.contentType === "text/html" ||
      props.state.source.contentType === "application/xhtml+xml",
  );

  const textValue = () =>
    props.state.source.text ??
    "(HTML cannot be reverted to Markdown.  If you change this Markdown text, the raw HTML you wrote will go.)";

  const markdownTab: PanelTab = {
    key: "commonmark",
    title: () => (props.state.source.contentType === "text/plain" ? "Text" : "Markdown"),
    content: () => (
      <HighlightedEditor
        value={textValue()}
        language={props.state.source.contentType === "text/plain" ? null : "markdown"}
        highlighter={props.highlighter}
        onChange={(text) => props.dispatch({ type: "UPDATE_SOURCE_TEXT", text })}
      />
    ),
  };

  const htmlTab: PanelTab = {
    key: "html",
    title: () => "HTML",
    content: () => (
      <HighlightedEditor
        value={props.state.source.html}
        language="xml"
        highlighter={props.highlighter}
        onChange={(html) => props.dispatch({ type: "UPDATE_SOURCE_HTML", html })}
      />
    ),
  };

  const codeTab = (
    key: string,
    title: string,
    language: "javascript" | "python" | "http",
    buildCode: (state: AppState) => string,
  ): PanelTab => ({
    key,
    title: () => title,
    content: () => (
      <ScrollablePane>
        <CodeExampleTab
          code={buildCode(props.state)}
          language={language}
          highlighter={props.highlighter}
        />
      </ScrollablePane>
    ),
  });

  const codeTabs = [
    codeTab("http", "HTTP", "http", buildHttpRequestText),
    codeTab("wasm", "WASM", "javascript", buildWasmExample),
    codeTab("nodejs", "Node.js", "javascript", buildNodeExample),
    codeTab("python", "Python", "python", buildPythonExample),
  ];

  const tabs = createMemo(() =>
    isHtml() ? [markdownTab, htmlTab, ...codeTabs] : [markdownTab, ...codeTabs],
  );

  return (
    <PanelTabs
      label="Source"
      tabs={tabs()}
      activeKey={props.state.sourceTab}
      onSelect={(tab) => props.dispatch({ type: "SET_SOURCE_TAB", tab })}
    />
  );
}
