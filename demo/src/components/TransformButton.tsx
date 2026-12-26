import { Button } from "~/components/ui/button";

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
    <Button
      size="lg"
      variant={props.error || props.wasmError ? "destructive" : "default"}
      class="h-auto min-h-11 w-full py-2 text-base whitespace-normal"
      disabled={!props.wasmReady || props.sourceUnchanged}
      onClick={() => props.onTransform()}
    >
      {label()}
    </Button>
  );
}
