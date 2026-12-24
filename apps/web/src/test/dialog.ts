/**
 * jsdom (26) has the <dialog> element and its `open` attribute, and nothing
 * else of it: no showModal(), no close(), no Esc, no focus moves. This stands
 * in for the parts of the HTML standard the tests lean on:
 *
 * - showModal() remembers the focused element and moves the focus to the
 *   first control inside;
 * - Esc fires `cancel`, then closes unless that was prevented — after the
 *   keydown has reached every listener, the page's own included, as a
 *   browser's default action does;
 * - close() fires `close` and gives the focus back to the remembered element
 *   — only if the dialog is still in the document, as in a browser. A
 *   component that unmounts its dialog instead of closing it loses the focus
 *   here too.
 *
 * What it cannot stand in for: the focus trap (the rest of the page made
 * inert) and the browser's own Esc handling. Those are checked by hand.
 */
export function installDialog(): void {
  const openers = new WeakMap<HTMLDialogElement, Element | null>();

  HTMLDialogElement.prototype.showModal = function (this: HTMLDialogElement) {
    if (this.open) throw new DOMException("The dialog is already open", "InvalidStateError");
    openers.set(this, document.activeElement);
    this.open = true;
    this.querySelector<HTMLElement>("button:enabled, input:enabled, select:enabled, textarea:enabled")?.focus();
    this.addEventListener("keydown", onKeyDown);
  };

  HTMLDialogElement.prototype.close = function (this: HTMLDialogElement) {
    if (!this.open) return;
    this.open = false;
    this.removeEventListener("keydown", onKeyDown);
    const opener = openers.get(this);
    if (this.isConnected && opener instanceof HTMLElement) opener.focus();
    this.dispatchEvent(new Event("close"));
  };

  function onKeyDown(this: HTMLDialogElement, e: KeyboardEvent) {
    if (e.key !== "Escape") return;
    queueMicrotask(() => {
      if (this.dispatchEvent(new Event("cancel", { cancelable: true }))) this.close();
    });
  }
}
