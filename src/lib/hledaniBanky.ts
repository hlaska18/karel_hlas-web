/**
 * Hledání v bance materiálů (Karel 15. 12. 2026: „doladit vyhledávač“).
 *
 * Dřív se hledal celý dotaz jako jeden kus textu, takže „excel graf“ nebo
 * „kontingenční tabulka“ nenašly nic (slova jsou v názvu jinak za sebou nebo
 * v jiném tvaru) a „ai“ našlo i „medaile“. Teď:
 * - každé slovo dotazu se hledá zvlášť a musí sedět všechna,
 * - slovo sedí od začátku slova v textu; slova od pěti písmen i uvnitř
 *   (`korespondence` v `hromadna_korespondence`, `bezpecnost` v `kyberbezpecnost`),
 * - poslední samohláska se u slov od čtyř písmen ignoruje, aby „síť/sítě“,
 *   „tabulka/tabulky“ nebo „heslo/hesla“ našly totéž,
 * - jednopísmenná slova (a, v, k…) se přeskočí,
 * - výsledky se seřadí: nejdřív shoda v názvu materiálu, pak jinde.
 * Všechno bez diakritiky a velkých písmen (text i dotaz už takhle chodí).
 */

import type { Jinde } from "./jindeNaWebu";
import { SOUVISEJICI_POJMY } from "./souvisejiciPojmy";

const SAMOHLASKA = /[aeiouy]$/;

const bezDiakritiky = (s: string) =>
  s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

/** Slova dotazu ve tvaru, ve kterém se hledají. Dotaz už je bez diakritiky. */
export function slovaDotazu(needle: string): string[] {
  const vse = needle.split(/[^a-z0-9]+/).filter(Boolean);
  const delsi = vse.filter((w) => w.length > 1);
  const slova = delsi.length ? delsi : vse;
  return slova.map((w) => (w.length >= 4 ? w.replace(SAMOHLASKA, "") : w));
}

function sedi(slovo: string, slovaTextu: string[]): boolean {
  return slovaTextu.some((t) =>
    slovo.length >= 5 ? t.includes(slovo) : t.startsWith(slovo),
  );
}

/* ───────────── Související pojmy (src/lib/souvisejiciPojmy.ts) ───────────── */

/** Řádky slovníku jako slova ve tvaru dotazu: řádek → pojmy → slova pojmu. */
const OBLASTI: string[][][] = SOUVISEJICI_POJMY.map((radek) =>
  radek.map((pojem) => slovaDotazu(bezDiakritiky(pojem))).filter((p) => p.length > 0),
);

/**
 * Spouští slovo dotazu daný pojem? Stejné slovo, rozepsaný začátek delšího
 * slova („datab“ → databaz) nebo delší tvar slova pojmu („databazi“, „excelu“).
 * Krátké začátky (graf, prav) nespouští nic – „graf“ není grafika.
 */
function spousti(w: string, slovoPojmu: string): boolean {
  return (
    w === slovoPojmu ||
    (w.length >= 5 && slovoPojmu.startsWith(w)) ||
    (slovoPojmu.length >= 5 && w.startsWith(slovoPojmu))
  );
}

/** Pojmy souvisejí se slovem dotazu (každý pojem = slova, která musí sedět všechna). */
export function souvisejici(w: string): string[][] {
  const vysledek: string[][] = [];
  for (const oblast of OBLASTI) {
    if (oblast.some((pojem) => pojem.some((sp) => spousti(w, sp)))) vysledek.push(...oblast);
  }
  return vysledek;
}

/** Slovo je začátkem některého slova textu („word“ nenajde „password“). */
export const zacatekSlova = (w: string, slova: string[]) => slova.some((t) => t.startsWith(w));

/** Sedí slovo přímo (2), přes související pojem (1), nebo vůbec (0)? */
export function shodaSlova(w: string, slovaTextu: string[], porovnej = sedi): 0 | 1 | 2 {
  if (porovnej(w, slovaTextu)) return 2;
  // Kousky do dvou písmen musí sedět celé: „Wi-Fi“ se jinak trefí do „with“ a „first“.
  const kousek = (x: string) => (x.length <= 2 ? slovaTextu.includes(x) : porovnej(x, slovaTextu));
  return souvisejici(w).some((pojem) => pojem.every(kousek)) ? 1 : 0;
}

/**
 * Kolik bodů má položka pro dotaz (0 = nevyhovuje). `nazev` a `text` jsou
 * bez diakritiky a malými písmeny; `text` obsahuje i název. Každé slovo musí
 * sedět přímo, nebo přes související pojem; přímá shoda a shoda v názvu
 * dávají víc bodů, takže „databáze“ ukáže nejdřív materiály o databázích
 * a pod nimi SQL.
 */
export function skoreShody(slova: string[], nazev: string, text: string): number {
  if (!slova.length) return 0;
  const slovaTextu = text.split(/[^a-z0-9]+/);
  const slovaNazvu = nazev.split(/[^a-z0-9]+/);
  let body = 1;
  for (const w of slova) {
    const vText = shodaSlova(w, slovaTextu);
    if (!vText) return 0;
    body += vText === 2 ? 4 : 0;
    body += shodaSlova(w, slovaNazvu);
  }
  return body;
}

/** Vyfiltruje a seřadí položky (stabilně: při stejném skóre původní pořadí). */
export function vyhledej<T>(
  polozky: T[],
  needle: string,
  textPolozky: (p: T) => { nazev: string; text: string },
): T[] {
  const slova = slovaDotazu(needle);
  return polozky
    .map((p, i) => {
      const { nazev, text } = textPolozky(p);
      return { p, i, s: skoreShody(slova, nazev, text) };
    })
    .filter((x) => x.s > 0)
    .sort((a, b) => b.s - a.s || a.i - b.i)
    .map((x) => x.p);
}

/* ───────────── Našeptávač (Karel 15. 12. 2026: „už od počátečního písmena“) ─────────────
 * Pod polem se od prvního písmene ukazují návrhy: témata (otevřou dlaždici),
 * úlohy a složky („Kontingenční tabulky“) a materiály s vlastním názvem.
 * Obecné názvy (Zadání, Řešení, Pracovní soubor…) se nenabízejí – samy nic neřeknou.
 */

export type DruhNavrhu = "tema" | "lekce" | "material" | "nastroj" | "jinde";
export type Navrh = {
  druh: DruhNavrhu;
  /** Co se ukáže a co se po výběru napíše do pole. */
  text: string;
  /** U tématu klíč dlaždice (`tool`), jinak nic. */
  tool?: string;
  /** Kde to je (téma, případně složka) – šedě za návrhem. */
  kde: string;
  /** Kolik materiálů pod návrhem je. */
  pocet: number;
  /** U nástroje (DBLAB, NETLAB…) kam vede; `cizi` = cizí web v nové kartě. */
  odkaz?: string;
  cizi?: boolean;
  /** Předmět nebo nástroj jinde na stránce – otevře se jeho dlaždice. */
  jinde?: Jinde;
};

const OBECNE_NAZVY =
  /^(zadani|reseni|pracovni soubor|podklad|podklad k tisku|zacni (zde|tady)|media|obrazky|zvuk a video|metodika|start here|assignments?|solutions?|working file|handout|images|audio and video|teaching notes|exercises|the exercise)\b/;
const OBECNE_SLOZKY =
  /^(ulohy|podklady k aktivitam|prezentace k hodinam|pracovni listy|online nastroje|sbirka ulohy?|pro zaky|pro ucitele|_ucitel|tasks|exercises|exercise collection|activity materials|lesson presentations|worksheets|online tools|for students|for teachers|\d{4}-\d{2})$/;

/** Číselná předpona složky („27 – Kontingenční tabulky“ → „Kontingenční tabulky“). */
const bezCisla = (s: string) => s.replace(/^\s*\d+\s*[.–-]\s*/, "").trim();

/**
 * Sedí návrh na rozepsaný dotaz? Hotová slova (všechna kromě posledního)
 * se hledají jako ve výsledcích, poslední, rozepsané slovo jako začátek slova.
 * Vrací 0 = nesedí, jinak body (víc = výš v nabídce).
 */
export function sediNavrh(dotaz: string, text: string, kde = ""): number {
  const d = bezDiakritiky(dotaz).trimStart();
  if (!d.trim()) return 0;
  const t = bezDiakritiky(text);
  // Slova textu i tématu („excel g“ najde Grafy v Excelu). Jednopísmenná
  // slova (spojka „a“, předložky) se nepočítají, jinak by „a“ sedělo skoro všude.
  // Téma platí jen pro dopsaná slova; rozepsané slovo musí sedět v samotném
  // návrhu, jinak by „w“ nabízelo všechno z Wordu.
  const slovaNavrhu = t.split(/[^a-z0-9]+/).filter((w) => w.length > 1);
  const slovaTextu = [...slovaNavrhu, ...bezDiakritiky(kde).split(/[^a-z0-9]+/).filter((w) => w.length > 1)];
  const kusy = d.split(/[^a-z0-9]+/);
  const rozepsane = kusy.pop() ?? "";
  const hotova = slovaDotazu(kusy.join(" "));
  const hotovaShoda = hotova.map((w) => shodaSlova(w, slovaTextu));
  if (hotovaShoda.includes(0)) return 0;
  // Rozepsané slovo přímo jako začátek slova návrhu, nebo přes související
  // pojem („datab“ nabídne i Kurz SQL). Související jdou v nabídce níž.
  const rozepsaneShoda = rozepsane ? shodaSlova(rozepsane, slovaNavrhu, zacatekSlova) : 2;
  if (!rozepsaneShoda) return 0;
  if (rozepsaneShoda === 1 || hotovaShoda.includes(1)) return 1;
  // Přednost má návrh, který dotazem začíná, a pak shoda i s diakritikou
  // („sí“ → nejdřív Síť…, až potom Šifrování).
  const sDiakritikou = dotaz.trim().toLocaleLowerCase("cs");
  const presne = text
    .toLocaleLowerCase("cs")
    .split(/[^\p{L}\p{N}]+/u)
    .some((w) => w.startsWith(sDiakritikou.split(/[^\p{L}\p{N}]+/u).pop() ?? ""));
  return 2 + (presne ? 4 : 0) + (t.startsWith(d.trim()) ? 2 : 0);
}

type PolozkaProNavrhy = {
  label: { cs: string; en: string };
  tool: string;
  group?: { cs: string; en: string };
};

/**
 * Všechny možné návrhy (jednou po načtení položek). `temata` jsou dlaždice
 * s názvem v jazyce stránky; `nazevTematu` převede klíč tématu na název.
 */
export function sestavNavrhy(
  polozky: PolozkaProNavrhy[],
  temata: { tool: string; nazev: string; pocet: number }[],
  nazevTematu: (tool: string) => string,
  lang: "cs" | "en",
): Navrh[] {
  const navrhy = new Map<string, Navrh>();
  // Názvy témat a nástrojů jako složky („Excel“, „PowerBI“) by jen opakovaly téma.
  const jmenaTemat = new Set(
    temata.flatMap((t) => [bezDiakritiky(t.nazev), bezDiakritiky(t.tool), bezDiakritiky(t.tool).replace(/\s/g, "")]),
  );
  // Pořadí přidání = priorita při stejném textu: téma > lekce > materiál.
  const pridej = (n: Navrh) => {
    const klic = bezDiakritiky(n.text);
    const byl = navrhy.get(klic);
    if (byl) {
      if (byl.druh === n.druh && byl.kde === n.kde) byl.pocet += n.pocet;
      return;
    }
    navrhy.set(klic, { ...n });
  };
  for (const t of temata) pridej({ druh: "tema", text: t.nazev, tool: t.tool, kde: "", pocet: t.pocet });
  for (const p of polozky) {
    const cesta = (p.group?.[lang] || p.group?.cs || "").split("›").map((s) => s.trim()).filter(Boolean);
    for (const seg of cesta) {
      const text = bezCisla(seg);
      const klic = bezDiakritiky(text);
      if (text.length < 3 || OBECNE_SLOZKY.test(klic) || jmenaTemat.has(klic.replace(/\s/g, "")) || jmenaTemat.has(klic)) continue;
      pridej({ druh: "lekce", text, kde: nazevTematu(p.tool), pocet: 1 });
    }
  }
  for (const p of polozky) {
    const text = (p.label[lang] || p.label.cs).trim();
    const klic = bezDiakritiky(text);
    if (text.length < 3 || OBECNE_NAZVY.test(klic)) continue;
    pridej({ druh: "material", text, kde: nazevTematu(p.tool), pocet: 1 });
  }
  return [...navrhy.values()];
}

const PORADI_DRUHU: Record<DruhNavrhu, number> = { nastroj: 0, tema: 0, jinde: 0, lekce: 1, material: 2 };

/** Návrhy pro rozepsaný dotaz: nejdřív ty, které dotazem začínají, pak témata, lekce, materiály. */
export function navrhyProDotaz(navrhy: Navrh[], dotaz: string, kolik = 8): Navrh[] {
  return navrhy
    .map((n) => ({ n, s: sediNavrh(dotaz, n.text, n.kde) }))
    .filter((x) => x.s > 0)
    .sort(
      (a, b) =>
        b.s - a.s ||
        PORADI_DRUHU[a.n.druh] - PORADI_DRUHU[b.n.druh] ||
        b.n.pocet - a.n.pocet ||
        a.n.text.length - b.n.text.length ||
        a.n.text.localeCompare(b.n.text, "cs"),
    )
    .slice(0, kolik)
    .map((x) => x.n);
}
