// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render } from "@testing-library/react";

/**
 * Návrat do Terminálu přes Dock (kontrola 14. 11. 2026): po přepnutí do Finderu
 * a zpět zůstal fokus na tlačítku Docku a napsané `pwd` se neprovedlo. Terminál
 * má po aktivaci okna vrátit kurzor do řádku.
 */
const okno = { aktivni: true };
const sdilene = vi.hoisted(() => ({ disk: {} as unknown, poslano: [] as unknown[] }));

vi.mock("../system", () => ({
  useMac: () => ({
    stav: { disk: sdilene.disk },
    poslat: (akce: unknown) => sdilene.poslano.push(akce),
    spust: () => {},
    stopa: () => {},
  }),
  useOknoMac: () => ({ id: 1, nastavTitul: () => {}, zavri: () => {}, aktivni: okno.aktivni, slotZahlavi: null }),
}));

import { Terminal } from "./Terminal";
import { vytvorDiskMac } from "@/lib/mac/seed";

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

  it("mkdir desktop nepřepíše Plochu (disk nerozlišuje velikost písmen)", () => {
    sdilene.disk = vytvorDiskMac();
    sdilene.poslano = [];
    const { container } = render(<Terminal />);
    const pole = container.querySelector("input")!;
    for (const prikaz of ["mkdir desktop", "mkdir DOCUMENTS", "mkdir ~/Desktop"]) {
      fireEvent.change(pole, { target: { value: prikaz } });
      fireEvent.keyDown(pole, { key: "Enter" });
    }
    expect(sdilene.poslano).toEqual([]);
    expect(container.textContent).toContain("Soubor už existuje");
    sdilene.disk = {};
  });

  it("ls -a vypíše . a .., ls -A ne; /Volumes obsahuje Macintosh HD", () => {
    sdilene.disk = vytvorDiskMac();
    const { container } = render(<Terminal />);
    const pole = container.querySelector("input")!;
    const spust = (prikaz: string) => {
      fireEvent.change(pole, { target: { value: prikaz } });
      fireEvent.keyDown(pole, { key: "Enter" });
      return container.textContent ?? "";
    };
    spust("ls -a");
    expect(container.textContent).toContain("./");
    expect(container.textContent).toContain("../");
    fireEvent.change(pole, { target: { value: "clear" } });
    fireEvent.keyDown(pole, { key: "Enter" });
    spust("ls -A");
    expect(container.textContent).not.toContain("../");
    expect(container.textContent).toContain(".Trash");
    spust("ls /Volumes");
    expect(container.textContent).toContain("Macintosh HD");
    expect(container.textContent).toContain("FLASH/");
    sdilene.disk = {};
  });
});
