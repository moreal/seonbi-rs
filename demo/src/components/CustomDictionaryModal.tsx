import { flush } from "solid-js";
import { Alert, AlertDescription } from "~/components/ui/alert";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "~/components/ui/dialog";
import { Textarea } from "~/components/ui/textarea";
import type { Dispatch } from "../types";

interface CustomDictionaryModalProps {
  show: boolean;
  source: string;
  entryCount: number;
  dispatch: Dispatch;
}

export function CustomDictionaryModal(props: CustomDictionaryModalProps) {
  const close = () => props.dispatch({ type: "CLOSE_CUSTOM_DICTIONARY" });

  function handleInput(textarea: HTMLTextAreaElement) {
    props.dispatch({ type: "UPDATE_CUSTOM_DICTIONARY_SOURCE", source: textarea.value });
    showNormalizedSource(textarea);
  }

  function showNormalizedSource(textarea: HTMLTextAreaElement) {
    flush();
    textarea.value = props.source;
  }

  return (
    <Dialog open={props.show} onOpenChange={(open) => !open && close()}>
      <DialogContent class="sm:max-w-3xl">
        <DialogHeader>
          <DialogTitle>Custom hanja readings ({props.entryCount})</DialogTitle>
        </DialogHeader>
        <Textarea
          class="h-[60svh] resize-none"
          aria-label="Custom hanja readings"
          placeholder={
            "Sino-Korean word \u2192 Hangul reading\n\u6F22\u5B57\u8A9E \u2192 \ud55c\uc790\uc5b4"
          }
          value={props.source}
          onInput={(event) => handleInput(event.currentTarget)}
        />
        <Alert>
          <AlertDescription>This data will be gone if you refresh this page.</AlertDescription>
        </Alert>
        <DialogFooter showCloseButton />
      </DialogContent>
    </Dialog>
  );
}
