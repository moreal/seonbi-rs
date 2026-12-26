import { For, type Element } from "solid-js";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "~/components/ui/tabs";

export interface PanelTab {
  key: string;
  title: () => string;
  content: () => Element;
}

interface PanelTabsProps {
  label: string;
  tabs: PanelTab[];
  activeKey: string;
  onSelect: (key: string) => void;
}

export function PanelTabs(props: PanelTabsProps) {
  return (
    <Tabs
      class="h-[calc(100svh-25rem)] min-h-88 min-w-0"
      value={props.activeKey}
      onValueChange={(key) => key !== null && props.onSelect(key)}
    >
      <TabsList
        aria-label={props.label}
        class="max-w-full justify-start overflow-x-auto [scrollbar-width:none]"
      >
        <For each={props.tabs}>
          {(tab) => (
            <TabsTrigger value={tab.key} class="flex-none px-1 sm:px-1.5">
              {tab.title()}
            </TabsTrigger>
          )}
        </For>
      </TabsList>
      <For each={props.tabs}>
        {(tab) => (
          <TabsContent
            value={tab.key}
            keepMounted
            class="min-h-0 overflow-hidden rounded-lg border focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/50"
          >
            {tab.content()}
          </TabsContent>
        )}
      </For>
    </Tabs>
  );
}

export function ScrollablePane(props: { children: Element }) {
  return <div class="h-full overflow-auto p-3">{props.children}</div>;
}
