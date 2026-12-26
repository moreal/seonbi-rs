import { createUniqueId, For, type Element } from "solid-js";
import { Checkbox } from "~/components/ui/checkbox";
import { Label } from "~/components/ui/label";
import { RadioGroup, RadioGroupItem } from "~/components/ui/radio-group";
import { cn } from "~/lib/utils";

interface OptionRowProps {
  label: string;
  class?: string;
  children: Element;
}

export function OptionRow(props: OptionRowProps) {
  return (
    <div class={cn("grid gap-2 md:grid-cols-[6rem_1fr] md:items-center", props.class)}>
      <span class="text-sm font-medium">{props.label}</span>
      <div class="flex min-h-8 flex-wrap items-center gap-x-4 gap-y-2">{props.children}</div>
    </div>
  );
}

interface OptionCheckboxProps {
  label: string;
  disabled: boolean;
  checked: boolean;
  onChange: (checked: boolean) => void;
}

export function OptionCheckbox(props: OptionCheckboxProps) {
  const id = createUniqueId();

  return (
    <div class="flex items-center gap-2">
      <Checkbox
        id={id}
        disabled={props.disabled}
        checked={props.checked}
        onCheckedChange={(checked) => props.onChange(checked === true)}
      />
      <Label for={id} class="font-normal">
        {props.label}
      </Label>
    </div>
  );
}

export interface RadioOption<T extends string> {
  value: T;
  label: string;
}

interface OptionRadiosProps<T extends string> {
  label: string;
  value: T | null;
  options: RadioOption<T>[];
  disabled?: boolean;
  onChange: (value: T) => void;
}

export function OptionRadios<T extends string>(props: OptionRadiosProps<T>) {
  const id = createUniqueId();
  const select = (value: string | null) => {
    const option = props.options.find((candidate) => candidate.value === value);
    if (option) props.onChange(option.value);
  };

  return (
    <RadioGroup
      aria-label={props.label}
      class="flex flex-wrap gap-x-4 gap-y-2"
      value={props.value}
      disabled={props.disabled}
      onValueChange={select}
    >
      <For each={props.options}>
        {(option) => (
          <div
            class="group flex items-center gap-2"
            data-disabled={props.disabled ? "true" : undefined}
          >
            <RadioGroupItem id={`${id}-${option.value}`} value={option.value} />
            <Label for={`${id}-${option.value}`} class="font-normal">
              {option.label}
            </Label>
          </div>
        )}
      </For>
    </RadioGroup>
  );
}
