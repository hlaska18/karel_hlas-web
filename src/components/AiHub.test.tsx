// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { AiHub } from "@/components/AiHub";
import { t } from "@/lib/content";
import { LanguageProvider } from "@/lib/i18n";
import { otevriDlazdici } from "@/lib/useRozbaleni";

function vykresli() {
  window.scrollTo = vi.fn() as unknown as typeof window.scrollTo;
  return render(
    <LanguageProvider lang="cs" tr={t.cs}>
      <AiHub vystupy={[]} />
    </LanguageProvider>,
  );
}

afterEach(() => {
  cleanup();
  window.history.replaceState(null, "", "/");
});

describe("AiHub", () => {
  it("ukáže dlaždice se jmény nástrojů, karty až po kliknutí", () => {
    vykresli();
    expect(screen.queryByRole("link", { name: "Microsoft Copilot" })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: /Čím psát/ }));
    expect(screen.getByRole("link", { name: "Microsoft Copilot" })).toBeTruthy();
    expect(screen.getByText("česky · školní účet")).toBeTruthy();
    expect(window.location.search).toBe("?ai=chat");
    // Fokus jde na nadpis panelu hned při prvním otevření.
    expect(document.activeElement).toBe(screen.getByRole("heading", { name: "Čím psát" }));
    fireEvent.click(screen.getByRole("button", { name: "Zavřít" }));
    expect(screen.queryByRole("link", { name: "Microsoft Copilot" })).toBeNull();
    expect(window.location.search).toBe("");
  });

  it("hledání otevře správnou dlaždici, cizí parametr ignoruje", () => {
    vykresli();
    act(() => otevriDlazdici({ parametr: "predmet", klic: "fyzika" }));
    expect(window.location.search).toBe("");
    act(() => otevriDlazdici({ parametr: "ai", klic: "obraz", nazev: "Gamma" }));
    expect(screen.getByRole("link", { name: "Gamma" })).toBeTruthy();
    expect(window.location.search).toBe("?ai=obraz");
  });
});
