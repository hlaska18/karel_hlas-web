import { describe, expect, it } from "vitest";
import { doplnit, rozdel, spust, uvitani, vyzva, type Kontext, type Rezim } from "@/lib/win/shell";
import { existuje, najdi, najdiSlozku, rozloz } from "@/lib/win/fs";
import { vytvorDisk } from "@/lib/win/seed";

const ctx = (cesta = "C:\\Users\\Zak"): Kontext => ({
  disk: vytvorDisk(),
  cesta: rozloz(cesta),
  jmenoUctu: "Žák",
});

const vypis = (radky: string[]) => radky.join("\n");

describe("rozbor řádku", () => {
  it("drží uvozovky pohromadě", () => {
    expect(rozdel('copy "Poznámky k hodině.txt" Documents')).toEqual([
      "copy",
      "Poznámky k hodině.txt",
      "Documents",
    ]);
  });
});

describe("příkazový řádek", () => {
  it("dir vypíše obsah složky a součty", () => {
    const v = spust("dir", ctx(), "cmd");
    expect(vypis(v.vystup)).toContain("Desktop");
    expect(vypis(v.vystup)).toContain("souborů");
    expect(v.stopy).toContain("prikaz:dir");
  });

  it("dir /b vypíše jen jména", () => {
    const v = spust("dir /b", ctx(), "cmd");
    expect(v.vystup).toContain("Documents");
    expect(vypis(v.vystup)).not.toContain("<DIR>");
  });

  it("cd změní aktuální složku a cd .. se vrátí", () => {
    const k = ctx();
    const dolu = spust("cd Documents", k, "cmd");
    expect(dolu.cesta).toEqual(["C:", "Users", "Zak", "Documents"]);
    const nahoru = spust("cd ..", { ...k, cesta: dolu.cesta! }, "cmd");
    expect(nahoru.cesta).toEqual(["C:", "Users", "Zak"]);
  });

  it("cd.. a cd\\ bez mezery fungují jako ve skutečném cmd i PowerShellu (13. 11. 2026)", () => {
    const k = ctx();
    const nahoru = spust("cd..", k, "cmd");
    expect(nahoru.cesta).toEqual(["C:", "Users"]);
    expect(nahoru.stopy).toContain("prikaz:cd");
    expect(spust("CD..", k, "powershell").cesta).toEqual(["C:", "Users"]);
    expect(spust("cd\\", k, "cmd").cesta).toEqual(["C:"]);
    // Jiné slepené příkazy cmd dál nezná.
    expect(vypis(spust("cdDocuments", k, "cmd").vystup)).toContain("není názvem");
  });

  it("cd na neexistující cestu hlásí chybu a nikam nepřejde", () => {
    const v = spust("cd Neexistuje", ctx(), "cmd");
    expect(v.cesta).toBeUndefined();
    expect(vypis(v.vystup)).toContain("nemůže nalézt");
    // Nepovedený příkaz úlohu nesplní (externí kontrola 1. 1. 2027).
    expect(v.stopy ?? []).not.toContain("prikaz:cd");
  });

  it("md vytvoří složku, podruhé už ne", () => {
    const k = ctx();
    const prvni = spust("md Test", k, "cmd");
    expect(existuje(prvni.disk!, ["C:", "Users", "Zak", "Test"])).toBe(true);
    const druhy = spust("md Test", { ...k, disk: prvni.disk! }, "cmd");
    expect(vypis(druhy.vystup)).toContain("již existuje");
    expect(prvni.stopy).toContain("prikaz:md");
    expect(druhy.stopy ?? []).not.toContain("prikaz:md");
    expect(spust("md Documents", k, "powershell").stopy ?? []).not.toContain("prikaz:md");
  });

  it("rd smaže jen prázdnou složku, /s i s obsahem", () => {
    const k = ctx("C:\\Users\\Zak\\Documents");
    const bezS = spust("rd Škola", k, "cmd");
    expect(bezS.disk).toBeUndefined();
    expect(vypis(bezS.vystup)).toContain("není prázdný");
    const sS = spust("rd /s Škola", k, "cmd");
    expect(existuje(sS.disk!, rozloz("C:\\Users\\Zak\\Documents\\Škola"))).toBe(false);
  });

  it("del smaže soubor natrvalo, na složku nesáhne", () => {
    const k = ctx("C:\\Users\\Zak\\Desktop");
    const v = spust("del Poznámky.txt", k, "cmd");
    expect(existuje(v.disk!, rozloz("C:\\Users\\Zak\\Desktop\\Poznámky.txt"))).toBe(false);
    expect(spust("del Neexistuje.txt", k, "cmd").disk).toBeUndefined();
  });

  it("odmítne smazat zamčenou systémovou položku", () => {
    const v = spust("rd /s Windows", ctx("C:"), "cmd");
    expect(vypis(v.vystup)).toContain("Přístup byl odepřen");
  });

  it("copy zkopíruje soubor, originál zůstane", () => {
    const k = ctx("C:\\Users\\Zak\\Desktop");
    const v = spust("copy Poznámky.txt Kopie.txt", k, "cmd");
    expect(existuje(v.disk!, rozloz("C:\\Users\\Zak\\Desktop\\Kopie.txt"))).toBe(true);
    expect(existuje(v.disk!, rozloz("C:\\Users\\Zak\\Desktop\\Poznámky.txt"))).toBe(true);
  });

  it("move soubor přesune", () => {
    const k = ctx("C:\\Users\\Zak\\Desktop");
    const v = spust("move Poznámky.txt ..\\Documents", k, "cmd");
    expect(existuje(v.disk!, rozloz("C:\\Users\\Zak\\Documents\\Poznámky.txt"))).toBe(true);
    expect(existuje(v.disk!, rozloz("C:\\Users\\Zak\\Desktop\\Poznámky.txt"))).toBe(false);
  });

  it("move složky do sebe sama nic nesmaže (žáci 1. 12. 2026)", () => {
    for (const prikaz of ["move desktop desktop", "move Desktop Desktop\\", "move Desktop .\\Desktop"]) {
      const v = spust(prikaz, ctx(), "cmd");
      expect(v.disk, prikaz).toBeUndefined();
      expect(vypis(v.vystup)).toContain("Přístup byl odepřen.");
    }
  });

  it("move složky do vlastní podsložky nic nesmaže", () => {
    const k = ctx();
    const md = spust("md Desktop\\Nova", k, "cmd");
    const v = spust("move Desktop Desktop\\Nova", { ...k, disk: md.disk! }, "powershell");
    expect(v.disk).toBeUndefined();
    expect(vypis(v.vystup)).toContain("Přístup byl odepřen.");
  });

  it("move zamčené systémové složky odmítne", () => {
    const v = spust("move C:\\Windows C:\\Users\\Zak\\Desktop", ctx(), "cmd");
    expect(v.disk).toBeUndefined();
    expect(vypis(v.vystup)).toContain("Přístup byl odepřen.");
  });

  it("move a copy souboru na sebe sama soubor nesmažou", () => {
    const k = ctx("C:\\Users\\Zak\\Desktop");
    for (const prikaz of ["move Poznámky.txt Poznámky.txt", "move Poznámky.txt .", "move poznámky.txt ..\\Desktop"]) {
      const v = spust(prikaz, k, "cmd");
      expect(v.disk, prikaz).toBeUndefined();
      expect(vypis(v.vystup)).toContain("1 souborů přesunuto");
    }
    const kopie = spust("copy Poznámky.txt .", k, "cmd");
    expect(kopie.disk).toBeUndefined();
    expect(vypis(kopie.vystup)).toContain("Soubor nelze zkopírovat sám na sebe.");
  });

  it("běžná složka do vlastní podsložky se nepřesune", () => {
    const k = ctx("C:\\Users\\Zak\\Documents");
    const v = spust("move Škola Škola\\Matematika", k, "cmd");
    expect(v.disk).toBeUndefined();
    expect(vypis(v.vystup)).toContain("Přístup byl odepřen.");
  });

  it("plochu, dokumenty ani domovskou složku nejde smazat, přejmenovat ani přesunout", () => {
    const prikazy: [string, Rezim][] = [
      ["rd /s Desktop", "cmd"],
      ["rd /s C:\\Users\\Zak", "cmd"],
      ["rd /s ..\\Zak", "cmd"],
      ["ren Desktop Plocha", "cmd"],
      ["ren desktop Desktop2", "powershell"],
      ["move Documents Downloads", "cmd"],
      ["rm Pictures", "powershell"],
      ["mv Videos Music", "powershell"],
    ];
    for (const [prikaz, rezim] of prikazy) {
      const v = spust(prikaz, ctx(), rezim);
      expect(v.disk, prikaz).toBeUndefined();
    }
  });

  it("složku, ve které terminál stojí, nesmaže ani nepřesune", () => {
    const k = ctx("C:\\Users\\Zak\\Documents\\Škola\\Matematika");
    for (const prikaz of ["rd /s .", "rd /s ..", "move ..\\..\\Škola ..\\..\\..\\Desktop", "ren .. Jina"]) {
      const v = spust(prikaz, k, "cmd");
      expect(v.disk, prikaz).toBeUndefined();
      expect(vypis(v.vystup), prikaz).toContain("používá jiný proces");
    }
  });

  it("ren nový název nebere jako cestu", () => {
    const k = ctx("C:\\Users\\Zak\\Desktop");
    expect(spust("ren Poznámky.txt ..\\Poznámky.txt", k, "cmd").disk).toBeUndefined();
    expect(spust("ren Poznámky.txt a*b.txt", k, "cmd").disk).toBeUndefined();
    const velka = spust("ren Poznámky.txt POZNÁMKY.txt", k, "cmd");
    expect(existuje(velka.disk!, rozloz("C:\\Users\\Zak\\Desktop\\POZNÁMKY.txt"))).toBe(true);
  });

  it("move a copy nepřepíše složku ani systémový soubor", () => {
    const k = ctx();
    const md = spust("md Downloads\\Škola", k, "cmd");
    const slozka = spust("move Documents\\Škola Downloads", { ...k, disk: md.disk! }, "cmd");
    expect(slozka.disk).toBeUndefined();
    const ini = spust("copy Desktop\\Poznámky.txt Pictures\\desktop.ini", k, "cmd");
    expect(ini.disk).toBeUndefined();
    const doWindows = spust("copy Desktop\\Poznámky.txt C:\\Windows", k, "cmd");
    expect(doWindows.disk).toBeUndefined();
  });

  it("move složky jinam funguje dál", () => {
    const k = ctx();
    const md = spust("md Desktop\\Nova", k, "cmd");
    const v = spust("move Desktop\\Nova Documents", { ...k, disk: md.disk! }, "cmd");
    expect(existuje(v.disk!, rozloz("C:\\Users\\Zak\\Documents\\Nova"))).toBe(true);
    expect(existuje(v.disk!, rozloz("C:\\Users\\Zak\\Desktop\\Nova"))).toBe(false);
  });

  it("ren přejmenuje a hlídá kolizi", () => {
    const k = ctx("C:\\Users\\Zak\\Desktop");
    const v = spust("ren Poznámky.txt Zápisky.txt", k, "cmd");
    expect(existuje(v.disk!, rozloz("C:\\Users\\Zak\\Desktop\\Zápisky.txt"))).toBe(true);
    const kolize = spust("ren Poznámky.txt Poznámky.txt", k, "cmd");
    expect(vypis(kolize.vystup)).toContain("již existuje");
  });

  it("type vypíše obsah textového souboru", () => {
    const v = spust("type Poznámky.txt", ctx("C:\\Users\\Zak\\Desktop"), "cmd");
    expect(vypis(v.vystup)).toContain("Cesta k souboru");
  });

  it("ipconfig hlásí adresu IPv4 a zapíše stopu", () => {
    const v = spust("ipconfig", ctx(), "cmd");
    expect(vypis(v.vystup)).toContain("Adresa IPv4");
    expect(v.stopy).toContain("prikaz:ipconfig");
  });

  it("neznámý příkaz vypíše hlášku Windows", () => {
    expect(vypis(spust("neco", ctx(), "cmd").vystup)).toContain("není názvem vnitřního");
  });

  it("cls vyčistí a exit ukončí kartu", () => {
    expect(spust("cls", ctx(), "cmd").vycistit).toBe(true);
    expect(spust("exit", ctx(), "cmd").ukoncit).toBe(true);
  });
});

describe("PowerShell", () => {
  it("Get-ChildItem vypíše tabulku a zapíše stopu", () => {
    const v = spust("Get-ChildItem", ctx(), "powershell");
    expect(vypis(v.vystup)).toContain("LastWriteTime");
    expect(v.stopy).toContain("prikaz:get-childitem");
  });

  it("aliasy ls a gci dělají totéž", () => {
    for (const alias of ["ls", "gci", "dir"]) {
      expect(vypis(spust(alias, ctx(), "powershell").vystup)).toContain("Directory:");
    }
  });

  it("New-Item -ItemType Directory vytvoří složku", () => {
    const v = spust("New-Item -ItemType Directory -Name Pokus", ctx(), "powershell");
    expect(existuje(v.disk!, rozloz("C:\\Users\\Zak\\Pokus"))).toBe(true);
  });

  it("neznámá rutina hlásí PowerShellovou chybu", () => {
    expect(vypis(spust("Neco-Divneho", ctx(), "powershell").vystup)).toContain("není rozpoznán");
  });
});

describe("prostředí terminálu", () => {
  it("výzva se liší podle režimu", () => {
    expect(vyzva("cmd", ["C:", "Users"])).toBe("C:\\Users>");
    expect(vyzva("powershell", ["C:", "Users"])).toBe("PS C:\\Users> ");
  });

  it("uvítání zmiňuje verzi Windows", () => {
    expect(uvitani("cmd").join(" ")).toContain("Microsoft Windows");
  });

  it("doplňování nabídne položky z aktuální složky", () => {
    expect(doplnit(ctx(), "Doc")).toContain("Documents");
    expect(doplnit(ctx(), "zzz")).toEqual([]);
  });
});

describe("terminál a Průzkumník vidí tentýž disk", () => {
  it("složka založená příkazem md je ve stromu", () => {
    const k = ctx();
    const v = spust("md Sdílené", k, "cmd");
    expect(najdiSlozku(v.disk!, rozloz("C:\\Users\\Zak\\Sdílené"))).not.toBeNull();
    expect(najdi(v.disk!, rozloz("C:\\Users\\Zak\\Sdílené"))?.druh).toBe("slozka");
  });
});
