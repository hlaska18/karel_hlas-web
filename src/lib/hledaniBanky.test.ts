import { describe, expect, it } from "vitest";
import { navrhyProDotaz, sediNavrh, sestavNavrhy, skoreShody, slovaDotazu, souvisejici, vyhledej } from "./hledaniBanky";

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
    expect(skoreShody(["graf"], "zadani", "zadani excel grafy")).toBeLessThan(
      skoreShody(["graf"], "grafy v excelu", "grafy v excelu excel"),
    );
  });
});

describe("našeptávač", () => {
  const polozky = [
    { label: { cs: "Zadání", en: "Assignment" }, tool: "Excel", group: { cs: "Excel › Úlohy › 27 – Kontingenční tabulky", en: "" } },
    { label: { cs: "Řešení", en: "Solution" }, tool: "Excel", group: { cs: "Excel › Úlohy › 22 – Grafy", en: "" } },
    { label: { cs: "Síť naostro v příkazovém řádku", en: "" }, tool: "Digitální gramotnost" },
    { label: { cs: "Šifrování, HTTPS a zálohy", en: "" }, tool: "Internet a bezpečnost" },
  ];
  const temata = [{ tool: "Excel", nazev: "Excel", pocet: 2 }];
  const navrhy = sestavNavrhy(polozky, temata, (t) => t, "cs");

  it("nabízí od prvního písmene, bez obecných názvů a složek", () => {
    const texty = navrhy.map((n) => n.text);
    expect(texty).toContain("Kontingenční tabulky");
    expect(texty).not.toContain("Zadání");
    expect(texty).not.toContain("Úlohy");
    expect(navrhyProDotaz(navrhy, "k").map((n) => n.text)).toEqual(["Kontingenční tabulky"]);
  });

  it("téma jde první a otevírá dlaždici", () => {
    expect(navrhyProDotaz(navrhy, "e")[0]).toMatchObject({ druh: "tema", tool: "Excel" });
  });

  it("dopsané slovo může sedět na téma", () => {
    expect(navrhyProDotaz(navrhy, "excel g").map((n) => n.text)).toEqual(["Grafy"]);
  });

  it("přednost má shoda s diakritikou", () => {
    expect(navrhyProDotaz(navrhy, "sí")[0].text).toBe("Síť naostro v příkazovém řádku");
    expect(sediNavrh("w", "Vložení obrázku", "Word")).toBe(0);
  });
});

describe("našeptávač v angličtině", () => {
  it("vynechá obecné anglické názvy a složky", () => {
    const navrhy = sestavNavrhy(
      [
        { label: { cs: "Zadání", en: "Exercises – the workbook" }, tool: "Word", group: { cs: "Word › Úlohy", en: "Word › Exercises" } },
        { label: { cs: "Podklad (filmy.csv)", en: "Handout (filmy.csv)" }, tool: "Databáze", group: { cs: "Podklady k aktivitám", en: "Activity materials" } },
        { label: { cs: "Kybernetická bezpečnost", en: "Cybersecurity" }, tool: "Digitální gramotnost", group: { cs: "Pracovní listy", en: "Worksheets" } },
      ],
      [{ tool: "Word", nazev: "Word", pocet: 1 }],
      (t) => t,
      "en",
    );
    expect(navrhy.filter((n) => n.druh !== "tema").map((n) => n.text)).toEqual(["Cybersecurity"]);
  });
});

describe("související pojmy", () => {
  it("databáze najde i SQL, přímá shoda je výš", () => {
    expect(najdi("databáze", ["Kurz SQL v prohlížeči", "Vlastní databáze z Excelu", "Funkce XLOOKUP"])).toEqual([
      "Vlastní databáze z Excelu",
      "Kurz SQL v prohlížeči",
    ]);
    expect(najdi("databazi", ["Pracovní list – SQL"])).toEqual(["Pracovní list – SQL"]);
    expect(najdi("datab", ["Pracovní list – SQL"])).toEqual(["Pracovní list – SQL"]);
  });

  it("kyberbezpečnost najde kybernetickou bezpečnost, AI umělou inteligenci", () => {
    expect(najdi("kyberbezpečnost", ["Kybernetická bezpečnost – plán hodiny", "Bezpečnost práce"])).toEqual([
      "Kybernetická bezpečnost – plán hodiny",
    ]);
    expect(najdi("umělá inteligence", ["AI ve výuce", "Inteligentní budovy"])).toEqual(["AI ve výuce"]);
  });

  it("krátké začátky nic nespouští (graf není grafika, síť není AI)", () => {
    expect(souvisejici("graf")).toEqual([]);
    expect(najdi("síť", ["Neuronová síť na hraní", "Canva – plakát"])).toEqual(["Neuronová síť na hraní"]);
    expect(najdi("pravidla", ["Typografická pravidla", "Autorská práva a licence"])).toEqual(["Typografická pravidla"]);
  });

  it("našeptávač nabídne SQL na databázi, ale až za přímé shody", () => {
    const navrhy = sestavNavrhy(
      [
        { label: { cs: "Kurz SQL v prohlížeči", en: "" }, tool: "Databáze" },
        { label: { cs: "Vlastní databáze z Excelu", en: "" }, tool: "Databáze" },
      ],
      [],
      (t) => t,
      "cs",
    );
    expect(navrhyProDotaz(navrhy, "datab").map((n) => n.text)).toEqual(["Vlastní databáze z Excelu", "Kurz SQL v prohlížeči"]);
  });
});
