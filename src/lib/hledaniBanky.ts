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

const SAMOHLASKA = /[aeiouy]$/;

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

/**
 * Kolik bodů má položka pro dotaz (0 = nevyhovuje). `nazev` a `text` jsou
 * bez diakritiky a malými písmeny; `text` obsahuje i název.
 */
export function skoreShody(slova: string[], nazev: string, text: string): number {
  if (!slova.length) return 0;
  const slovaTextu = text.split(/[^a-z0-9]+/);
  if (!slova.every((w) => sedi(w, slovaTextu))) return 0;
  const slovaNazvu = nazev.split(/[^a-z0-9]+/);
  return 1 + slova.filter((w) => sedi(w, slovaNazvu)).length;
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
