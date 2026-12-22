import { describe, expect, it } from "vitest";
import { getBankItems } from "@/lib/materials";
import { TOOL_ORDER } from "@/lib/bankLabels";
import { LESSON_CONFIG, korenSlozky, norm, spocitejDlazdice } from "@/lib/lekceBanky";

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

describe("Grafika a multimédia: kurz na 6 hodin", () => {
  const grafika = items.filter((i) => i.tool === "Grafika a multimédia");
  const obal = LESSON_CONFIG["Grafika a multimédia"].obal!;

  it("každá hodina řady má materiály a dlaždice hlásí šest lekcí", () => {
    for (const h of obal.poradi) {
      const its = grafika.filter((i) =>
        typeof h === "number" ? i.lessonNo === h : korenSlozky(i) === norm(h),
      );
      expect(its.length, String(h)).toBeGreaterThan(0);
    }
    expect(dlazdice.find((d) => d.name === "Grafika a multimédia")?.pocty.lekce).toBe(6);
  });

  it("složky z nastavení na disku opravdu jsou", () => {
    for (const s of [...obal.navic.slozky, ...obal.mimo])
      expect(grafika.some((i) => korenSlozky(i) === norm(s)), s).toBe(true);
  });

  it("hodiny 1–4 mají každá svůj balíček obrázků", () => {
    // Dřív se slily do jednoho podle stejného názvu a GIMP zůstal bez fotky.
    const hodiny = grafika.filter((i) => i.label.cs === "Obrázky" && i.lessonNo).map((i) => i.lessonNo);
    expect(hodiny.sort()).toEqual([1, 2, 3, 4]);
  });
});
