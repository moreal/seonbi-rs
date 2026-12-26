import type { Element } from "solid-js";

interface OptionCheckProps {
  id: string;
  type: "checkbox" | "radio";
  name?: string;
  label: Element;
  disabled?: boolean;
  checked: boolean;
  onChange: (checked: boolean) => void;
}

export function OptionCheck(props: OptionCheckProps) {
  return (
    <div class="form-check form-check-inline">
      <input
        id={props.id}
        class="form-check-input"
        type={props.type}
        name={props.name}
        disabled={props.disabled}
        checked={props.checked}
        onChange={(event) => props.onChange(event.currentTarget.checked)}
      />
      <label class="form-check-label" for={props.id}>
        {props.label}
      </label>
    </div>
  );
}
