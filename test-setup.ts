// jsdom has no ResizeObserver or matchMedia; the overlays and the virtual
// list call both. Tests that need real behaviour stub their own.
import { vi } from "vitest";

if (typeof globalThis.ResizeObserver === "undefined") {
  globalThis.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  } as never;
}

if (typeof window !== "undefined" && !window.matchMedia) {
  window.matchMedia = vi.fn().mockImplementation((query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  })) as unknown as typeof window.matchMedia;
}

// jsdom has pointer capture since 31, and refuses it for a pointer that isn't
// down. Test events are synthetic, so no pointer ever is: make both no-ops, as
// they were when jsdom had neither. A browser always has the real pointer.
if (typeof Element !== "undefined") {
  Element.prototype.setPointerCapture = () => {};
  Element.prototype.releasePointerCapture = () => {};
}
