import { flush } from "solid-js";
import { Modal } from "./Modal";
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
    <Modal show={props.show} onHide={close}>
      <div class="modal-header">
        <h5 class="modal-title">Custom hanja readings ({props.entryCount})</h5>
        <button type="button" class="btn-close" aria-label="Close" onClick={close} />
      </div>
      <div class="modal-body">
        <textarea
          class="form-control"
          rows={24}
          placeholder={
            "Sino-Korean word \u2192 Hangul reading\n\u6F22\u5B57\u8A9E \u2192 \ud55c\uc790\uc5b4"
          }
          value={props.source}
          onInput={(event) => handleInput(event.currentTarget)}
        />
        <div class="alert alert-warning mt-3" role="alert">
          This data will be gone if you refresh this page.
        </div>
      </div>
      <div class="modal-footer">
        <button type="button" class="btn btn-outline-primary" onClick={close}>
          Close
        </button>
      </div>
    </Modal>
  );
}
