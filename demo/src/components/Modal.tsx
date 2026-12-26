import {
  createEffect,
  createMemo,
  createSignal,
  onSettled,
  Show,
  type ParentProps,
} from "solid-js";

interface ModalProps {
  show: boolean;
  onHide: () => void;
}

export function Modal(props: ParentProps<ModalProps>) {
  const show = createMemo(() => props.show);
  const [mounted, setMounted] = createSignal(false);
  let backdrop: HTMLDivElement | undefined;
  let dialog: HTMLDialogElement | undefined;

  createEffect(show, (isShown) => {
    if (isShown) {
      setMounted(true);
      return;
    }
    if (!backdrop || !dialog) return;

    let cancelled = false;
    const animations = [
      ...backdrop.getAnimations(),
      ...dialog.getAnimations({ subtree: true }),
    ].map((animation) => animation.finished);
    void Promise.allSettled(animations).then(() => {
      if (!cancelled) setMounted(false);
    });
    return () => {
      cancelled = true;
    };
  });

  return (
    <Show when={mounted()}>
      <div
        ref={(element) => (backdrop = element)}
        class={["modal-backdrop fade", { show: show() }]}
      />
      <ModalDialog ref={(element) => (dialog = element)} show={show()} onHide={props.onHide}>
        {props.children}
      </ModalDialog>
    </Show>
  );
}

function ModalDialog(props: ParentProps<ModalProps & { ref: (el: HTMLDialogElement) => void }>) {
  let dialog!: HTMLDialogElement;
  let pressedOutside = false;

  onSettled(() => {
    const { body, documentElement } = document;
    const { overflow, paddingRight } = body.style;
    const scrollbarWidth = window.innerWidth - documentElement.clientWidth;
    if (scrollbarWidth > 0) body.style.paddingRight = `${scrollbarWidth}px`;
    body.style.overflow = "hidden";
    dialog.showModal();
    // The browser focuses the first button instead.
    dialog.focus();

    return () => {
      dialog.close();
      body.style.overflow = overflow;
      body.style.paddingRight = paddingRight;
    };
  });

  return (
    <dialog
      ref={(element) => {
        dialog = element;
        props.ref(element);
      }}
      class={["modal fade", { show: props.show }]}
      style={{ display: "block" }}
      onCancel={(event) => {
        event.preventDefault();
        props.onHide();
      }}
      // The browser may close a dialog without asking first.
      onClose={() => props.show && props.onHide()}
      onMouseDown={(event) => (pressedOutside = event.target === dialog)}
      onClick={(event) => event.target === dialog && pressedOutside && props.onHide()}
    >
      <div class="modal-dialog modal-lg">
        <div class="modal-content">{props.children}</div>
      </div>
    </dialog>
  );
}
