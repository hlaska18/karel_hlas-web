// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";

import { jePocitac, JenNaPocitaci, KLIC_PRESTO, zjisteno } from "@/components/JenNaPocitaci";

/**
 * Kontrola „jen na počítači“ (21. 11. 2026: na Karlově počítači s Windows
 * se ukázalo „jen na počítači s myší“).
 */
function zarizeni({
  sirka,
  vyska,
  dpr = 1,
  hlavni,
  nejaka,
}: {
  sirka: number;
  vyska: number;
  dpr?: number;
  hlavni: "fine" | "coarse";
  nejaka: boolean;
}) {
  Object.defineProperty(window.screen, "width", { value: sirka, configurable: true });
  Object.defineProperty(window.screen, "height", { value: vyska, configurable: true });
  Object.defineProperty(window, "devicePixelRatio", { value: dpr, configurable: true });
  window.matchMedia = ((q: string) => ({
    matches: q === "(pointer: fine)" ? hlavni === "fine" : q === "(any-pointer: fine)" ? nejaka : false,
    media: q,
  })) as unknown as typeof window.matchMedia;
}

afterEach(() => {
  cleanup();
  localStorage.clear();
});

describe("jePocitac", () => {
  it("počítač s myší", () => {
    zarizeni({ sirka: 1920, vyska: 1080, hlavni: "fine", nejaka: true });
    expect(jePocitac()).toBe(true);
  });

  it("notebook, kde prohlížeč za hlavní považuje prst, ale touchpad má", () => {
    zarizeni({ sirka: 1920, vyska: 1080, hlavni: "coarse", nejaka: true });
    expect(jePocitac()).toBe(true);
  });

  it("notebook 1366 × 768 se zvětšením 150 % z Windows", () => {
    zarizeni({ sirka: 911, vyska: 512, dpr: 1.5, hlavni: "fine", nejaka: true });
    expect(jePocitac()).toBe(true);
  });

  it("iPad na šířku bez myši ne", () => {
    zarizeni({ sirka: 1180, vyska: 820, dpr: 2, hlavni: "coarse", nejaka: false });
    expect(jePocitac()).toBe(false);
  });

  it("telefon ne", () => {
    zarizeni({ sirka: 390, vyska: 844, dpr: 3, hlavni: "coarse", nejaka: false });
    expect(jePocitac()).toBe(false);
  });

  it("malá obrazovka s myší ne", () => {
    zarizeni({ sirka: 800, vyska: 600, hlavni: "fine", nejaka: true });
    expect(jePocitac()).toBe(false);
  });

  it("„Spustit přesto“ kontrolu přebije", () => {
    zarizeni({ sirka: 1180, vyska: 820, dpr: 2, hlavni: "coarse", nejaka: false });
    localStorage.setItem(KLIC_PRESTO, "1");
    expect(jePocitac()).toBe(true);
  });

  it("řádek se zjištěnými údaji", () => {
    zarizeni({ sirka: 911, vyska: 512, dpr: 1.5, hlavni: "coarse", nejaka: false });
    expect(zjisteno()).toBe("Zjištěno: obrazovka 911 × 512 px, zvětšení 150 %, myš nebo touchpad: ne.");
  });
});

describe("JenNaPocitaci", () => {
  it("mimo počítač ukáže vysvětlení a tlačítko Spustit přesto, které volbu uloží", () => {
    zarizeni({ sirka: 390, vyska: 844, dpr: 3, hlavni: "coarse", nejaka: false });
    const reload = window.location.reload;
    let nacteno = false;
    Object.defineProperty(window, "location", {
      value: { ...window.location, reload: () => (nacteno = true) },
      configurable: true,
    });
    render(
      <JenNaPocitaci jinak={<p>Jen na počítači</p>}>
        <p>Simulátor</p>
      </JenNaPocitaci>,
    );
    expect(screen.getByText("Jen na počítači")).toBeTruthy();
    expect(screen.queryByText("Simulátor")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Spustit přesto" }));
    expect(localStorage.getItem(KLIC_PRESTO)).toBe("1");
    expect(nacteno).toBe(true);
    Object.defineProperty(window, "location", { value: { ...window.location, reload }, configurable: true });
  });
});
