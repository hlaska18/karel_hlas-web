/**
 * Zátěžový test „zkuste simulátor rozbít“ (žáci 1. 12. 2026 našli, že
 * `move desktop desktop` vymazal plochu).
 *
 * Tisíce náhodných řad příkazů a operací nad diskem Windows i Macu. Po každém
 * kroku se hlídá, že nic nespadlo, chráněné složky (plocha, dokumenty, koš…)
 * a zamčené systémové položky jsou na místě, strom je v pořádku a že nic
 * nezmizelo bez příkazu ke smazání.
 */

import { describe, expect, it } from "vitest";
import {
  jeSlozka,
  najdi,
  najdiSlozku,
  nadrazena,
  prejmenuj,
  sloz,
  type Slozka,
  type Uzel,
} from "./fs";
import { doSchranky, obnovZKose, smazDoKose, vloz_ze_schranky } from "./operace";
import { vytvorDisk } from "./seed";
import { spust, type Kontext, type Rezim } from "./shell";
import { vytvorDiskMac } from "@/lib/mac/seed";
import { pustTazene } from "@/lib/mac/tazeni";

/* ───────── náhoda se semínkem (opakovatelné selhání) ───────── */

function nahoda(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const vyber = <T,>(r: () => number, pole: T[]): T => pole[Math.floor(r() * pole.length)];

/* ───────── pohled na strom ───────── */

function vsechnyCesty(koren: Slozka, zacatek: string[] = [koren.jmeno]): string[][] {
  const cesty: string[][] = [zacatek];
  const uzel = najdi(koren, zacatek);
  if (uzel && jeSlozka(uzel)) {
    for (const d of uzel.deti) cesty.push(...vsechnyCesty(koren, [...zacatek, d.jmeno]));
  }
  return cesty;
}

function pocty(koren: Slozka) {
  let souboru = 0;
  let slozek = 0;
  const projdi = (u: Uzel) => {
    if (jeSlozka(u)) {
      slozek += 1;
      u.deti.forEach(projdi);
    } else souboru += 1;
  };
  projdi(koren);
  return { souboru, slozek };
}

/** Strom je v pořádku: jména bez lomítek, ve složce žádná dvě stejná, typy sedí. */
function zkontrolujStrom(koren: Slozka, popis: string) {
  const projdi = (u: Uzel, cesta: string) => {
    expect(typeof u.jmeno, popis).toBe("string");
    if (cesta !== "") {
      expect(u.jmeno.trim().length, `${popis}: prázdné jméno v ${cesta}`).toBeGreaterThan(0);
      expect(/[\\/]/.test(u.jmeno), `${popis}: lomítko v názvu ${cesta}/${u.jmeno}`).toBe(false);
    }
    if (jeSlozka(u)) {
      expect(Array.isArray(u.deti), popis).toBe(true);
      const jmena = u.deti.map((d) => d.jmeno.toLowerCase());
      expect(new Set(jmena).size, `${popis}: dvě stejná jména v ${cesta}/${u.jmeno}`).toBe(jmena.length);
      u.deti.forEach((d) => projdi(d, `${cesta}/${u.jmeno}`));
    } else {
      expect(u.druh, popis).toBe("soubor");
      expect(typeof u.obsah, popis).toBe("string");
    }
  };
  projdi(koren, "");
}

/** Cesty, které musí přežít cokoli (chráněné složky a všechno zamčené). */
function povinneCesty(koren: Slozka, chranene: string[][]): string[][] {
  const zamcene = vsechnyCesty(koren).filter((c) => najdi(koren, c)?.zamceno);
  return [...chranene, ...zamcene];
}

function zkontrolujPovinne(koren: Slozka, povinne: string[][], popis: string) {
  for (const c of povinne) {
    expect(najdi(koren, c), `${popis}: zmizelo ${c.join("/")}`).not.toBeNull();
  }
}

/* ───────── Windows: příkazový řádek a PowerShell ───────── */

const WIN_CHRANENE = [
  ["C:", "Users", "Zak"],
  ...["Desktop", "Documents", "Downloads", "Pictures", "Music", "Videos"].map((s) => [
    "C:",
    "Users",
    "Zak",
    s,
  ]),
];

const MAZE = new Set(["del", "erase", "rd", "rmdir", "rm", "ri", "remove-item"]);
const PRESOUVA = new Set(["copy", "move", "cp", "mv", "copy-item", "move-item"]);

function zapisCesty(r: () => number, disk: Slozka, cwd: string[]): string {
  const cesty = vsechnyCesty(disk);
  const nahodna = vyber(r, cesty);
  const moznosti = [
    () => sloz(nahodna),
    () => nahodna[nahodna.length - 1] ?? "C:",
    () => nahodna[nahodna.length - 1]?.toLowerCase() ?? "c:",
    () => ".",
    () => "..",
    () => "..\\..",
    () => ".\\",
    () => "\\",
    () => "C:\\",
    () => "D:\\",
    () => "Desktop",
    () => "desktop",
    () => "Documents\\Škola",
    () => `${sloz(nahodna)}\\Nova`,
    () => vyber(r, ["Nova", "x.txt", "a*b", "..\\x.txt", "Nova\\", "con", "Pokus.txt", "kopie"]),
    () => {
      const dite = najdiSlozku(disk, cwd)?.deti;
      return dite?.length ? vyber(r, dite).jmeno : "nic";
    },
  ];
  const z = vyber(r, moznosti)();
  return /\s/.test(z) ? `"${z}"` : z;
}

function nahodnyPrikaz(r: () => number, disk: Slozka, cwd: string[], rezim: Rezim): string {
  const cmd = ["dir", "cd", "md", "mkdir", "rd", "rd /s", "del", "copy", "move", "ren", "type", "tree"];
  const ps = ["ls", "cd", "mkdir", "new-item", "rm", "ri", "cp", "mv", "move-item", "copy-item", "rename-item", "gc", "ren"];
  const prikaz = vyber(r, rezim === "cmd" ? cmd : ps);
  const a = zapisCesty(r, disk, cwd);
  const b = zapisCesty(r, disk, cwd);
  if (prikaz === "new-item") return `new-item -ItemType ${vyber(r, ["Directory", "File"])} ${a}`;
  return `${prikaz} ${a} ${b}`;
}

describe("odolnost Windows: náhodné příkazy", () => {
  it("žádná řada příkazů nespadne ani nesmaže chráněné", () => {
    for (let pokus = 0; pokus < 400; pokus += 1) {
      const r = nahoda(1000 + pokus);
      const rezim: Rezim = pokus % 2 ? "cmd" : "powershell";
      let ctx: Kontext = { disk: vytvorDisk(), cesta: ["C:", "Users", "Zak"], jmenoUctu: "Žák" };
      const povinne = povinneCesty(ctx.disk, WIN_CHRANENE);
      for (let krok = 0; krok < 40; krok += 1) {
        const radek = nahodnyPrikaz(r, ctx.disk, ctx.cesta, rezim);
        const popis = `pokus ${pokus}, krok ${krok}, ${rezim}: ${radek}`;
        const pred = pocty(ctx.disk);
        let v;
        try {
          v = spust(radek, ctx, rezim);
        } catch (e) {
          throw new Error(`${popis} spadlo: ${String(e)}`);
        }
        const disk = v.disk ?? ctx.disk;
        zkontrolujStrom(disk, popis);
        zkontrolujPovinne(disk, povinne, popis);
        const po = pocty(disk);
        const prikaz = radek.split(" ")[0];
        if (!MAZE.has(prikaz)) {
          expect(po.slozek, `${popis}: zmizela složka`).toBeGreaterThanOrEqual(pred.slozek);
          // Kopie nebo přesun na existující soubor ho přepíše (jako po „Ano“).
          const smiUbyt = PRESOUVA.has(prikaz) ? 1 : 0;
          expect(po.souboru, `${popis}: zmizel soubor`).toBeGreaterThanOrEqual(pred.souboru - smiUbyt);
        }
        ctx = { ...ctx, disk, cesta: v.cesta ?? ctx.cesta };
        // Občas skočí do náhodné (i neexistující) složky, jako by ji smazal Průzkumník.
        if (r() < 0.05) ctx = { ...ctx, cesta: [...vyber(r, vsechnyCesty(disk)), "Zmizela"] };
      }
    }
  }, 120_000);
});

/* ───────── Windows: Průzkumník (schránka, koš) ───────── */

describe("odolnost Windows: Průzkumník", () => {
  it("vyjmout, kopírovat, vložit, smazat a obnovit nic neztratí", () => {
    for (let pokus = 0; pokus < 300; pokus += 1) {
      const r = nahoda(5000 + pokus);
      let disk = vytvorDisk();
      const povinne = povinneCesty(disk, WIN_CHRANENE);
      const kos: ReturnType<typeof smazDoKose>["polozky"] = [];
      for (let krok = 0; krok < 30; krok += 1) {
        const cesty = vsechnyCesty(disk);
        const slozky = cesty.filter((c) => najdiSlozku(disk, c));
        const akce = vyber(r, ["vyjmout", "kopirovat", "smazat", "obnovit", "prejmenovat"]);
        const popis = `pokus ${pokus}, krok ${krok}: ${akce}`;
        const pred = pocty(disk);
        if (akce === "vyjmout" || akce === "kopirovat") {
          const rodic = vyber(r, slozky);
          const deti = najdiSlozku(disk, rodic)!.deti;
          if (!deti.length) continue;
          const vybrane = deti.filter(() => r() < 0.5).map((d) => [...rodic, d.jmeno]);
          const schranka = doSchranky(disk, vybrane.length ? vybrane : [[...rodic, deti[0].jmeno]], akce === "vyjmout");
          if (!schranka) continue;
          const kam = r() < 0.2 ? rodic : vyber(r, slozky);
          const v = vloz_ze_schranky(disk, schranka, kam);
          disk = v.disk;
          const po = pocty(disk);
          expect(po.slozek, `${popis}: zmizela složka`).toBeGreaterThanOrEqual(pred.slozek);
          expect(po.souboru, `${popis}: zmizel soubor`).toBeGreaterThanOrEqual(pred.souboru);
        } else if (akce === "smazat") {
          const v = smazDoKose(disk, [vyber(r, cesty)]);
          disk = v.disk;
          kos.push(...v.polozky);
        } else if (akce === "obnovit" && kos.length) {
          disk = obnovZKose(disk, kos.pop()!);
          const po = pocty(disk);
          expect(po.souboru + po.slozek, popis).toBeGreaterThanOrEqual(pred.souboru + pred.slozek);
        } else if (akce === "prejmenovat") {
          const c = vyber(r, cesty);
          const jmeno = vyber(r, ["Nové", "desktop", "Desktop", "a/b", "a\\b", " ", c[c.length - 1]?.toUpperCase() ?? "X"]);
          disk = prejmenuj(disk, c, jmeno) ?? disk;
          const po = pocty(disk);
          expect(po, `${popis} ${c.join("/")} → ${jmeno}`).toEqual(pred);
        }
        zkontrolujStrom(disk, popis);
        zkontrolujPovinne(disk, povinne, popis);
      }
    }
  }, 120_000);
});

/* ───────── Mac: tažení ve Finderu, na ploše a do koše ───────── */

const MAC_CHRANENE = [
  ["", "Users", "zak"],
  ...["Desktop", "Documents", "Downloads", "Pictures", "Library", ".Trash"].map((s) => ["", "Users", "zak", s]),
  ["", "Volumes"],
  ["", "Volumes", "FLASH"],
];

describe("odolnost Mac: tažení a přejmenování", () => {
  it("žádné tažení ani přejmenování nic neztratí", () => {
    for (let pokus = 0; pokus < 300; pokus += 1) {
      const r = nahoda(9000 + pokus);
      let disk = vytvorDiskMac();
      const povinne = povinneCesty(disk, MAC_CHRANENE);
      for (let krok = 0; krok < 30; krok += 1) {
        const cesty = vsechnyCesty(disk);
        const slozky = cesty.filter((c) => najdiSlozku(disk, c));
        const pred = pocty(disk);
        const zdroj = vyber(r, cesty);
        let popis: string;
        if (r() < 0.7) {
          const cil = vyber(r, slozky);
          popis = `pokus ${pokus}, krok ${krok}: táhne ${zdroj.join("/")} → ${cil.join("/")}`;
          const v = pustTazene(disk, zdroj, cil);
          if (v) disk = v.disk;
          const po = pocty(disk);
          expect(po.slozek, `${popis}: zmizela složka`).toBeGreaterThanOrEqual(pred.slozek);
          expect(po.souboru, `${popis}: zmizel soubor`).toBeGreaterThanOrEqual(pred.souboru);
        } else {
          const jmeno = vyber(r, ["nové", "desktop", "Documents", "a/b", ".Trash", zdroj[zdroj.length - 1]?.toUpperCase() ?? "X"]);
          popis = `pokus ${pokus}, krok ${krok}: přejmenuje ${zdroj.join("/")} → ${jmeno}`;
          disk = prejmenuj(disk, zdroj, jmeno) ?? disk;
          expect(pocty(disk), popis).toEqual(pred);
        }
        zkontrolujStrom(disk, popis);
        zkontrolujPovinne(disk, povinne, popis);
        // Rodič taženého musí dál existovat (nic se nesmí „propadnout“).
        expect(najdi(disk, nadrazena(zdroj)) ?? najdi(disk, [""]), popis).not.toBeNull();
      }
    }
  }, 120_000);
});
