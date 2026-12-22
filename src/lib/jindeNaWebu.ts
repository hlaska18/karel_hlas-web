/**
 * Hledání mimo banku: předměty z „Nejen do informatiky“, nástroje AI Hubu
 * a poradenství. Do 22. 12. 2026 je hledání neznalo, takže „fyzika“ nebo
 * „geogebra“ hlásily „Nic neodpovídá“, i když jsou na stejné stránce o kus níž.
 *
 * Bere se jen přímá shoda od začátku slova (ne související pojmy): tady jsou
 * u každé položky celé věty popisu a „AI“ by přes ně našla všechno.
 */

import type { t } from "@/lib/content";
import { shodaSlova, slovaDotazu, zacatekSlova } from "@/lib/hledaniBanky";

type Texty = (typeof t)["cs"];

export type Jinde = {
  /** Parametr adresy, který sekci otevře; poradenství se jen odkáže kotvou. */
  parametr?: "predmet" | "ai";
  klic?: string;
  /** Název karty uvnitř sekce (u předmětu jako celku chybí). */
  nastroj?: string;
  nazev: string;
  /** Kde to na stránce je: „Fyzika“, „AI Hub“, „Poradenství“. */
  kde: string;
  popis: string;
  /** Adresa v rámci stránky – funguje i otevřená v nové kartě. */
  odkaz: string;
};

type Zaznam = Jinde & { slovaNazvu: string[]; slovaTextu: string[] };

/** Jak se předmětu říká jinak, než je na dlaždici (klíč = `icon`). */
const JINAK: Record<string, string> = {
  anglictina: "anglický jazyk AJ english cizí jazyk",
  matematika: "matika math mathematics algebra geometrie",
  fyzika: "physics fyzikální",
  chemie: "chemistry chemický",
  "deskriptivni-geometrie": "deskriptiva geometrie rýsování descriptive geometry",
  strojirenstvi: "strojařina strojní CAD mechanical engineering",
  stavebnictvi: "stavařina stavební stavitelství CAD construction",
  "hudebni-vychova": "hudba hudebka HV music",
  "biologie-geologie": "přírodopis příroda biology geology",
};

const naSlova = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter(Boolean);

export function sestavJinde(tr: Pick<Texty, "cross" | "nastroje" | "aihub" | "poradenstvi">): Zaznam[] {
  const vse: Zaznam[] = [];
  const pridej = (j: Jinde, navic = "") => {
    // Stejný nástroj u dvou předmětů (GeoGebra) jen jednou, s oběma předměty.
    const byl = j.nastroj && vse.find((x) => x.nastroj === j.nastroj && x.parametr === j.parametr);
    if (byl) {
      byl.kde += `, ${j.kde}`;
      byl.slovaTextu.push(...naSlova(`${j.kde} ${navic}`));
      return;
    }
    const slovaNazvu = naSlova(`${j.nazev} ${j.nastroj ? "" : navic}`);
    vse.push({ ...j, slovaNazvu, slovaTextu: [...slovaNazvu, ...naSlova(`${j.kde} ${j.popis} ${navic}`)] });
  };
  for (const p of tr.cross.items) {
    const odkaz = `?predmet=${p.icon}#jinam`;
    const jinak = JINAK[p.icon] ?? "";
    pridej({ parametr: "predmet", klic: p.icon, nazev: p.subject, kde: tr.cross.kicker, popis: p.what, odkaz }, jinak);
    for (const n of p.tools ?? [])
      pridej(
        { parametr: "predmet", klic: p.icon, nastroj: n.name, nazev: n.name, kde: p.subject, popis: n.why, odkaz },
        jinak,
      );
  }
  for (const k of tr.nastroje.items)
    for (const n of k.tools)
      pridej(
        {
          parametr: "ai",
          klic: k.icon,
          nastroj: n.name,
          nazev: n.name,
          kde: tr.aihub.kicker,
          popis: n.why,
          odkaz: `?ai=${k.icon}#ai-hub`,
        },
        `${k.kategorie} ${n.pouziti}`,
      );
  for (const k of tr.poradenstvi.items)
    for (const n of k.tools)
      pridej(
        { nastroj: n.name, nazev: n.name, kde: tr.poradenstvi.kicker, popis: k.what, odkaz: "#poradenstvi" },
        `${k.kategorie} ${tr.poradenstvi.heading}`,
      );
  return vse;
}

/**
 * Položky, ve kterých sedí všechna slova dotazu (bez diakritiky). Nejdřív
 * shoda v názvu, pak jen v popisu; `jenNazev` je pro našeptávač.
 */
export function najdiJinde(vse: Zaznam[], needle: string, { jenNazev = false } = {}): Jinde[] {
  const slova = slovaDotazu(needle);
  // „a“, „ai“ a podobné začátky by sedly skoro na každý popis.
  if (!slova.length || needle.trim().length < 3) return [];
  const sedi = (w: string, kde: string[]) => shodaSlova(w, kde, zacatekSlova) === 2;
  return vse
    .map((z, i) => ({
      z,
      i,
      body: slova.every((w) => sedi(w, z.slovaNazvu)) ? 2 : !jenNazev && slova.every((w) => sedi(w, z.slovaTextu)) ? 1 : 0,
    }))
    .filter((x) => x.body > 0)
    // Při stejné shodě předmět před svými nástroji.
    .sort((a, b) => b.body - a.body || Number(!!a.z.nastroj) - Number(!!b.z.nastroj) || a.i - b.i)
    .map((x) => x.z);
}
