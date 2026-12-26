import { createUniqueId, flush, For, type Element } from "solid-js";

export interface TabItem {
  key: string;
  title: () => string;
  content: () => Element;
}

interface TabsProps {
  items: TabItem[];
  activeKey: string;
  onSelect: (key: string) => void;
}

const KEY_OFFSETS: Record<string, number> = {
  ArrowLeft: -1,
  ArrowUp: -1,
  ArrowRight: 1,
  ArrowDown: 1,
};

export function Tabs(props: TabsProps) {
  const id = createUniqueId();
  const tabId = (item: TabItem) => `${id}-tab-${item.key}`;
  const paneId = (item: TabItem) => `${id}-tabpane-${item.key}`;
  const isActive = (item: TabItem) => item.key === props.activeKey;

  function handleKeyDown(event: KeyboardEvent) {
    const offset = KEY_OFFSETS[event.key];
    if (!offset) return;

    event.preventDefault();
    const { items } = props;
    const next = items[(items.findIndex(isActive) + offset + items.length) % items.length];
    props.onSelect(next.key);
    flush();
    document.getElementById(tabId(next))?.focus();
  }

  return (
    <>
      <ul class="nav nav-tabs" role="tablist" onKeyDown={handleKeyDown}>
        <For each={props.items}>
          {(item) => (
            <li class="nav-item" role="presentation">
              <button
                type="button"
                id={tabId(item)}
                class={["nav-link", { active: isActive(item) }]}
                role="tab"
                aria-controls={paneId(item)}
                aria-selected={isActive(item) ? "true" : "false"}
                tabindex={isActive(item) ? undefined : -1}
                onClick={() => props.onSelect(item.key)}
              >
                {item.title()}
              </button>
            </li>
          )}
        </For>
      </ul>
      <div class="tab-content">
        <For each={props.items}>
          {(item) => (
            <div
              id={paneId(item)}
              class={["tab-pane fade", { "active show": isActive(item) }]}
              role="tabpanel"
              aria-labelledby={tabId(item)}
            >
              {item.content()}
            </div>
          )}
        </For>
      </div>
    </>
  );
}
