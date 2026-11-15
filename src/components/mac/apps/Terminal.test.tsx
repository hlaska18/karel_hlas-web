// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, render } from "@testing-library/react";

/**
 * Návrat do Terminálu přes Dock (kontrola 14. 11. 2026): po přepnutí do Finderu
 * a zpět zůstal fokus na tlačítku Docku a napsané `pwd` se neprovedlo. Terminál
 * má po aktivaci okna vrátit kurzor do řádku.
 */
const okno = { aktivni: true };

vi.mock("../system", () => ({
  useMac: () => ({ stav: { disk: {} }, poslat: () => {}, spust: () => {}, stopa: () => {} }),
  useOknoMac: () => ({ id: 1, nastavTitul: () => {}, zavri: () => {}, aktivni: okno.aktivni, slotZahlavi: null }),
}));

import { Terminal } from "./Terminal";

// jsdom neumí rolovat.
Element.prototype.scrollIntoView = () => {};

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

describe("Terminal", () => {
  it("po návratu do aktivního okna vrátí kurzor do řádku", () => {
    vi.useFakeTimers();
    okno.aktivni = true;
    const { container, rerender } = render(<Terminal />);
    act(() => {
      vi.advanceTimersByTime(100);
    });
    const pole = container.querySelector("input")!;
    expect(document.activeElement).toBe(pole);

    // Přepnutí do Finderu: okno přestane být aktivní, fokus jde jinam (Dock).
    const dok = document.createElement("button");
    document.body.appendChild(dok);
    okno.aktivni = false;
    rerender(<Terminal />);
    dok.focus();
    expect(document.activeElement).toBe(dok);

    // Návrat přes Dock.
    okno.aktivni = true;
    rerender(<Terminal />);
    act(() => {
      vi.advanceTimersByTime(100);
    });
    expect(document.activeElement).toBe(pole);
    dok.remove();
  });
});
