interface TransformButtonProps {
  wasmReady: boolean;
  wasmError: string | null;
  sourceUnchanged: boolean;
  error: string | null;
  onTransform: () => void;
}

export function TransformButton(props: TransformButtonProps) {
  const label = () => {
    if (props.wasmError) return `(Error: ${props.wasmError})`;
    if (!props.wasmReady) return "(Loading WASM...)";
    if (props.error) return `(Error: ${props.error})`;
    return "Transform";
  };

  return (
    <button
      type="button"
      class={["btn btn-lg w-100", props.error || props.wasmError ? "btn-secondary" : "btn-primary"]}
      disabled={!props.wasmReady || props.sourceUnchanged}
      onClick={() => props.onTransform()}
    >
      {label()}
    </button>
  );
}
