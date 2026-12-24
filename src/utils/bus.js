/*
 * Short messages between parts of the page that don't know each other: `run` types a command into the terminal,
 * `code` opens the source of a section, `found` says that a hidden file has turned up.
 */
const bus = new EventTarget();

export function tell(name, detail) {
  bus.dispatchEvent(new CustomEvent(name, { detail }));
}

/** Calls `handler` with whatever was told. Returns a function that stops it. */
export function listen(name, handler) {
  const pass = (event) => handler(event.detail);
  bus.addEventListener(name, pass);
  return () => bus.removeEventListener(name, pass);
}
