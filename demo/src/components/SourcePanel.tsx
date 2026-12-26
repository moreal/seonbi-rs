import { createMemo } from "solid-js";
import type { JSX } from "@solidjs/web";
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
import { Tabs, type TabItem } from "./Tabs";

interface SourcePanelProps {
  state: AppState;
  dispatch: Dispatch;
  highlighter: HighlighterCore | null;
}

const CODE_TAB_PANE_STYLE: JSX.CSSProperties = {
  "margin-top": "1rem",
  height: "calc(100vh - 450px)",
  width: "540px",
  overflow: "scroll",
};

const EDITOR_TAB_PANE_STYLE: JSX.CSSProperties = {
  ...CODE_TAB_PANE_STYLE,
  overflow: "hidden",
};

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

  const markdownTab: TabItem = {
    key: "commonmark",
    title: () => (props.state.source.contentType === "text/plain" ? "Text" : "Markdown"),
    content: () => (
      <div style={EDITOR_TAB_PANE_STYLE}>
        <HighlightedEditor
          value={textValue()}
          language={props.state.source.contentType === "text/plain" ? null : "markdown"}
          highlighter={props.highlighter}
          onChange={(text) => props.dispatch({ type: "UPDATE_SOURCE_TEXT", text })}
        />
      </div>
    ),
  };

  const htmlTab: TabItem = {
    key: "html",
    title: () => "HTML",
    content: () => (
      <div style={EDITOR_TAB_PANE_STYLE}>
        <HighlightedEditor
          value={props.state.source.html}
          language="xml"
          highlighter={props.highlighter}
          onChange={(html) => props.dispatch({ type: "UPDATE_SOURCE_HTML", html })}
        />
      </div>
    ),
  };

  const codeTab = (
    key: string,
    title: string,
    language: "javascript" | "python" | "http",
    buildCode: (state: AppState) => string,
  ): TabItem => ({
    key,
    title: () => title,
    content: () => (
      <div style={CODE_TAB_PANE_STYLE}>
        <CodeExampleTab
          code={buildCode(props.state)}
          language={language}
          highlighter={props.highlighter}
        />
      </div>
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
    <Tabs
      items={tabs()}
      activeKey={props.state.sourceTab}
      onSelect={(tab) => props.dispatch({ type: "SET_SOURCE_TAB", tab })}
    />
  );
}
