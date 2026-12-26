import { createSignal, onSettled, type Accessor } from "solid-js";
import { init } from "../wasm";

export function useWasm(): { ready: Accessor<boolean>; error: Accessor<string | null> } {
  const [ready, setReady] = createSignal(false);
  const [error, setError] = createSignal<string | null>(null);

  onSettled(() => {
    init()
      .then(() => setReady(true))
      .catch((err) => setError(String(err)));
  });

  return { ready, error };
}
