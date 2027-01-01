// @vitest-environment jsdom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { PohybToggle } from "@/components/PohybToggle";
import { LanguageProvider } from "@/lib/i18n";
import { t } from "@/lib/content";
import { KLIC_BEZ_POHYBU, omezitPohyb } from "@/lib/pohyb";
import { readFileSync } from "node:fs";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

describe("vypínač animací", () => {
  let koren: Root;
  let box: HTMLDivElement;
  beforeEach(() => {
    window.localStorage.removeItem(KLIC_BEZ_POHYBU);
    document.documentElement.className = "";
    box = document.body.appendChild(document.createElement("div"));
    koren = createRoot(box);
    act(() => koren.render(<LanguageProvider lang="cs" tr={t.cs}><PohybToggle /></LanguageProvider>));
  });
  afterEach(() => {
    act(() => koren.unmount());
    box.remove();
  });

  it("animace ve výchozím stavu běží, klik je vypne a zapamatuje, druhý zapne", () => {
    const tlacitko = box.querySelector("button")!;
    expect(omezitPohyb()).toBe(false);
    expect(tlacitko.getAttribute("aria-label")).toBe("Vypnout animace");
    act(() => tlacitko.click());
    expect(omezitPohyb()).toBe(true);
    expect(window.localStorage.getItem(KLIC_BEZ_POHYBU)).toBe("1");
    expect(tlacitko.getAttribute("aria-label")).toBe("Zapnout animace");
    act(() => tlacitko.click());
    expect(omezitPohyb()).toBe(false);
    expect(window.localStorage.getItem(KLIC_BEZ_POHYBU)).toBeNull();
  });

  it("skript v layoutu čte stejný klíč", () => {
    expect(readFileSync("src/app/layout.tsx", "utf8")).toContain(`getItem('${KLIC_BEZ_POHYBU}')`);
  });
});
