import { describe, expect, it } from "vitest";
import { t } from "@/lib/content";
import { najdiJinde, sestavJinde } from "@/lib/jindeNaWebu";

const cs = sestavJinde(t.cs);
const nazvy = (q: string, o?: { jenNazev?: boolean }) => najdiJinde(cs, q, o).map((j) => j.nazev);

describe("hledání jinde na stránce", () => {
  it("předmět je první a pod ním jeho nástroje", () => {
    expect(nazvy("fyzika")[0]).toBe("Fyzika");
    expect(nazvy("fyzika")).toContain("PhET");
    expect(nazvy("chemie")[0]).toBe("Chemie");
  });

  it("najde nástroj podle názvu a nástroj u dvou předmětů ukáže jednou", () => {
    const g = najdiJinde(cs, "geogebra")[0];
    expect(g.nazev).toBe("GeoGebra");
    expect(g.kde).toBe("Matematika, Fyzika");
    expect(nazvy("geogebra").filter((n) => n === "GeoGebra")).toHaveLength(1);
  });

  it("najde AI nástroj i poradenství a vede na jejich sekci", () => {
    expect(najdiJinde(cs, "chatgpt")[0].odkaz).toBe("?ai=chat#ai-hub");
    expect(najdiJinde(cs, "zivotopis")[0].odkaz).toBe("#poradenstvi");
  });

  it("zná i jiná jména předmětů", () => {
    expect(nazvy("deskriptiva")[0]).toBe("Deskriptivní geometrie");
    expect(nazvy("hudebka")[0]).toBe("Hudební výchova");
  });

  it("krátký ani neznámý dotaz nic nenabídne, našeptávač bere jen názvy", () => {
    expect(nazvy("ai")).toEqual([]);
    expect(nazvy("xyzq")).toEqual([]);
    expect(nazvy("prezentace", { jenNazev: true })).toEqual([]);
  });
});

describe("texty AI Hubu", () => {
  it.each(["cs", "en"] as const)("„Vyzkoušej hned“ bere jen existující nástroje bez účtu (%s)", (lang) => {
    const n = t[lang].nastroje;
    const vsechny = n.items.flatMap((k) => k.tools);
    for (const nazev of n.hned.nazvy) {
      const x = vsechny.find((y) => y.name === nazev);
      expect(x, nazev).toBeTruthy();
      expect(x!.stitky).toMatch(lang === "cs" ? /česky.*bez účtu/ : /no account|account optional/);
    }
  });
});
