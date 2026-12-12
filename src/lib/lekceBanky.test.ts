import { describe, expect, it } from "vitest";
import { getBankItems } from "@/lib/materials";
import { TOOL_ORDER } from "@/lib/bankLabels";
import { spocitejDlazdice } from "@/lib/lekceBanky";

// Dlaždice se počítají na serveru, položky si banka stahuje zvlášť
// (/banka/cs). Počty na dlaždicích musí sedět s tím, co se po otevření ukáže.
const items = getBankItems();
const dlazdice = spocitejDlazdice(items);

describe("spocitejDlazdice", () => {
  it("má dlaždici pro každé téma, v pořadí osnovy", () => {
    expect(dlazdice.map((d) => d.name).sort()).toEqual([...new Set(items.map((i) => i.tool))].sort());
    const poradi = dlazdice.map((d) => TOOL_ORDER.indexOf(d.name)).filter((i) => i >= 0);
    expect(poradi).toEqual([...poradi].sort((a, b) => a - b));
  });

  it("součet počtů na dlaždicích = počet položek banky", () => {
    const soucet = dlazdice.reduce((n, d) => n + d.pocty.soubory + d.pocty.nastroje + d.pocty.odkazy, 0);
    expect(soucet).toBe(items.length);
  });

  it("Digitální gramotnost má šest lekcí", () => {
    expect(dlazdice.find((d) => d.name === "Digitální gramotnost")?.pocty.lekce).toBe(6);
  });
});
