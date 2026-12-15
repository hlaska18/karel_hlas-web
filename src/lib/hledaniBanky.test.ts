import { describe, expect, it } from "vitest";
import { skoreShody, slovaDotazu, vyhledej } from "./hledaniBanky";

const bez = (s: string) =>
  s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

function najdi(dotaz: string, nazvy: string[]): string[] {
  return vyhledej(nazvy, bez(dotaz), (n) => ({ nazev: bez(n), text: bez(n) }));
}

describe("hledání v bance", () => {
  it("víc slov v jiném pořadí", () => {
    expect(najdi("graf excel", ["Excel – grafy a trendy", "Word"])).toEqual([
      "Excel – grafy a trendy",
    ]);
  });

  it("jiný tvar slova", () => {
    expect(najdi("kontingenční tabulka", ["Kontingenční tabulky"])).toHaveLength(1);
    expect(najdi("sítě", ["Počítačová síť"])).toHaveLength(1);
    expect(najdi("síť", ["Počítačové sítě"])).toHaveLength(1);
    expect(najdi("heslo", ["Silná hesla"])).toHaveLength(1);
  });

  it("krátké slovo jen od začátku slova", () => {
    expect(najdi("ai", ["Olympijská medaile", "Fake news a obsah od AI"])).toEqual([
      "Fake news a obsah od AI",
    ]);
  });

  it("delší slovo i uvnitř", () => {
    expect(najdi("korespondence", ["28_hromadna_korespondence.docx"])).toHaveLength(1);
  });

  it("všechna slova musí sedět", () => {
    expect(najdi("excel python", ["Excel – grafy"])).toEqual([]);
  });

  it("jednopísmenná slova přeskočí", () => {
    expect(slovaDotazu("sit a bezpecnost")).toEqual(["sit", "bezpecnost"]);
  });

  it("shoda v názvu jde dopředu", () => {
    const polozky = [
      { nazev: "zadani", text: "zadani excel grafy" },
      { nazev: "grafy v excelu", text: "grafy v excelu excel" },
    ];
    const v = vyhledej(polozky, "graf", (p) => p);
    expect(v[0].nazev).toBe("grafy v excelu");
    expect(skoreShody(["graf"], "zadani", "zadani excel grafy")).toBe(1);
  });
});
