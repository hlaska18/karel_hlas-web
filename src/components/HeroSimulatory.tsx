"use client";

import Link from "next/link";
import { useState } from "react";
import { useLang } from "@/lib/i18n";
import { SITE } from "@/lib/content";
import { ZnakWindows } from "@/components/ZnakWindows";
import { ZnakJablko } from "@/components/ZnakJablko";
import { ZnakDilna } from "@/components/ZnakDilna";
import { ZnakAlgolab } from "@/components/ZnakAlgolab";
import { Database } from "lucide-react";
import type { Lang } from "@/lib/content";

/**
 * Tlačítka na oba simulátory, NETLAB, DBLAB a ALGOLAB v pravém sloupci úvodu – nahradila
 * ukázku materiálů (tři náhodné soubory z banky).
 *
 * Vzhled drží stoh článků pod nimi: stejná skleněná karta, čtverec se
 * značkou vlevo, štítek vpravo a natočení, které se při najetí srovná.
 * Značky jsou tytéž jako v patičce a v samotných simulacích.
 *
 * Počet úloh přichází z opravdových seznamů úloh (počítá ho `Site`), ne
 * z věty v textech: číslo napsané ručně v popisu dlaždice se jednou rozjelo
 * se skutečností (34 proti 33). Vstupní kód tu býval taky; od 25. 9. 2026
 * se do simulátorů vstupuje jménem, bez kódu.
 */

export type PoctyUloh = { windows: number; macos: number; dilna: number; dblab: number; algolab: number };

/** Anglicky „tasks“, ne „exercises“ jako na dlaždici – kratší řádek
 *  se v kartě široké 22 rem neořízne. */
function pocetUloh(n: number, lang: Lang): string {
  if (lang === "en") return `${n} ${n === 1 ? "task" : "tasks"}`;
  const slovo = n === 1 ? "úloha" : n >= 2 && n <= 4 ? "úlohy" : "úloh";
  return `${n} ${slovo}`;
}

/** Dílna má zakázky, ne úlohy – stejně jí říká i panel v dílně. */
function pocetZakazek(n: number, lang: Lang): string {
  if (lang === "en") return `${n} ${n === 1 ? "job" : "jobs"}`;
  const slovo = n === 1 ? "zakázka" : n >= 2 && n <= 4 ? "zakázky" : "zakázek";
  return `${n} ${slovo}`;
}

/** DBLAB má lekce: všech 22 i s detektivkou a procvičováním, jako píše /sql (bez písemek). */
function pocetLekci(n: number, lang: Lang): string {
  if (lang === "en") return `${n} ${n === 1 ? "lesson" : "lessons"}`;
  const slovo = n >= 1 && n <= 4 ? "lekce" : "lekcí";
  return `${n} ${slovo}`;
}

/** ALGOLAB má hodiny (jako panel „Osm hodin“ v něm). */
function pocetHodin(n: number, lang: Lang): string {
  if (lang === "en") return `${n} ${n === 1 ? "lesson" : "lessons"}`;
  const slovo = n === 1 ? "hodina" : n >= 2 && n <= 4 ? "hodiny" : "hodin";
  return `${n} ${slovo}`;
}

/** Natočení karet – stejný rozhozený stoh jako u článků níž. */
const NATOCENI = ["-rotate-[3deg] translate-x-0", "rotate-[2deg] translate-x-6"];

export function HeroSimulatory({ ulohy }: { ulohy: PoctyUloh }) {
  const { tr, lang } = useLang();
  /** Které zadání se právě zkopírovalo (pro „Zkopírováno“), nebo které
   *  se zkopírovat nepodařilo – pak se ukáže k ručnímu označení. */
  const [zkopirovano, nastavZkopirovano] = useState<string | null>(null);
  const [rucne, nastavRucne] = useState<string | null>(null);

  const karty = [
    {
      href: "/windows",
      nazev: tr.hero.simWindows,
      pocet: pocetUloh(ulohy.windows, lang),
      poznamka: tr.hero.simNoteWindows,
      zadani: tr.hero.zadatText,
      znak: <ZnakWindows className="h-6 w-6" />,
    },
    {
      href: "/macos",
      nazev: tr.hero.simMacos,
      pocet: pocetUloh(ulohy.macos, lang),
      poznamka: tr.hero.simNoteMacos,
      zadani: tr.hero.zadatText,
      znak: <ZnakJablko className="h-7 w-7" />,
    },
    {
      /* `?z=en` vede odkaz zpět na /en. */
      href: lang === "en" ? "/sitova-dilna?z=en" : "/sitova-dilna",
      nazev: tr.hero.simDilna,
      pocet: pocetZakazek(ulohy.dilna, lang),
      poznamka: tr.hero.simNoteDilna,
      /* Dílna má vlastní zadání: tlačítko Úkoly ani Moje výsledky v ní nejsou. */
      zadani: tr.hero.zadatTextDilna,
      znak: <ZnakDilna className="h-6 w-6" />,
    },
    {
      /* `?z=en` přepne DBLAB do angličtiny a odkaz vede zpět na /en. */
      href: lang === "en" ? "/sql?z=en" : "/sql",
      nazev: tr.hero.simDblab,
      pocet: pocetLekci(ulohy.dblab, lang),
      poznamka: tr.hero.simNoteDblab,
      zadani: tr.hero.zadatTextDblab,
      znak: <Database className="h-6 w-6" aria-hidden />,
    },
    {
      /* Karel 9. 12. 2026: ALGOLAB do úvodu. Jen česky, proto bez `?z=en`.
         Značka je zahnutá šipka (Karel 10. 12. 2026, dřív mřížka z hlavičky ALGOLABu). */
      href: "/algolab",
      nazev: tr.hero.simAlgolab,
      pocet: pocetHodin(ulohy.algolab, lang),
      poznamka: tr.hero.simNoteAlgolab,
      zadani: tr.hero.zadatTextAlgolab,
      znak: <ZnakAlgolab className="h-6 w-6" />,
    },
  ];

  return (
    /* Skrytí na mobilu a šířku sloupce řeší obal v Hero.tsx. */
    <div className="group block">
      <p className="mb-4 pl-1 text-xs font-medium uppercase tracking-widest text-zinc-600 dark:text-zinc-400">
        {tr.hero.simulators}
      </p>

      {/* V klidu se karty překrývají jako balíček, ale jen tolik, aby byl celý
          popisek pod názvem vidět (21. 12. 2026); po najetí do sekce (i fokusu
          klávesnicí) se rozestoupí s mezerami (Karel 14. 12. 2026). Na dotykovém
          tabletu myš není, tam jsou rovnou s mezerami (`hover:none`). */}
      <ul className="-space-y-1.5 group-focus-within:space-y-4 group-hover:space-y-4 [@media(hover:none)]:space-y-3">
        {karty.map((s, i) => {
          const poznamka = s.poznamka.replace("{tasks}", s.pocet);
          /* DBLAB plným načtením stránky: jazyk programu se čte z adresy jen
             jednou (lib/dbb/jazyk). Přes Link se z /en otevřel česky. */
          const Odkaz = s.href.startsWith("/sql") ? "a" : Link;
          return (
            <li key={s.href} className="relative transition-[margin] duration-300 ease-out hover:z-10 focus-within:z-10">
              {/* Stejná dvě gesta jako u stohu článků: najetí kamkoli do
                  sekce srovná obě karty, karta pod kurzorem se navíc rozsvítí
                  smaragdovým okrajem a září. `dark:hover:` je nutné, jinak
                  `dark:border-*` hover přebije. */}
              <Odkaz
                href={s.href}
                className={`glass dlazdice group/karta flex items-center gap-3 rounded-karta p-4 transition duration-300 hover:-translate-y-0.5 hover:border-accent-500/40 hover:shadow-lg hover:shadow-accent-600/30 group-hover:rotate-0 group-hover:translate-x-0 dark:hover:border-accent-500/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-500/70 focus-visible:ring-offset-2 focus-visible:ring-offset-transparent ${NATOCENI[i % NATOCENI.length]}`}
              >
                {/* Značka je smaragdová už v klidu: na rozdíl od souborů
                    a článků jsou tohle tlačítka a mají být vidět. */}
                <span className="flex h-11 w-11 shrink-0 items-center justify-center text-accent-700 transition duration-300 group-hover/karta:scale-110 dark:text-accent-400">
                  {s.znak}
                </span>

                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-semibold">{s.nazev}</span>
                  <span className="mt-0.5 block truncate text-xs text-zinc-600 dark:text-zinc-400">
                    {poznamka}
                  </span>
                </span>

                <span className="shrink-0 rounded-stitek bg-black/[0.05] px-2 py-1 text-[0.65rem] font-bold uppercase tracking-wide text-zinc-600 transition duration-300 group-hover/karta:bg-accent-500/15 group-hover/karta:text-accent-700 dark:bg-white/10 dark:text-zinc-400 dark:group-hover/karta:text-accent-300">
                  {tr.hero.simOpen}
                </span>
              </Odkaz>
            </li>
          );
        })}
      </ul>

      {/* Jak zadat simulátor žákům (rada 26. 10. 2026): cizí učitelé ho
          zadávají přes Teams a adresa se jim slepila s textem úkolu. Hotové
          zadání má adresu na samostatném řádku. Rozbalovací, ať úvod zůstane
          krátký; do simulátorů samotných to schválně nesahá. */}
      <details className="mt-5 rounded-karta px-1 text-sm text-zinc-700 dark:text-zinc-300">
        <summary className="cursor-pointer select-none pl-1 text-xs font-medium uppercase tracking-widest text-zinc-600 hover:text-accent-700 dark:text-zinc-400 dark:hover:text-accent-300">
          {tr.hero.zadatTitle}
        </summary>
        <ol className="mt-3 list-decimal space-y-2 pl-6 leading-relaxed">
          {tr.hero.zadatKroky.map((krok) => (
            <li key={krok}>{krok}</li>
          ))}
        </ol>
        <div className="mt-3 flex flex-wrap gap-2 pl-1">
          {karty.map((s) => {
            const text = s.zadani.replace("{nazev}", s.nazev).replace("{url}", `${SITE.url}${s.href}`);
            const kopiruj = async () => {
              try {
                await navigator.clipboard.writeText(text);
                nastavRucne(null);
                nastavZkopirovano(s.href);
                setTimeout(() => nastavZkopirovano((k) => (k === s.href ? null : k)), 1500);
              } catch {
                /* schránka nemusí být dostupná – ukáže se text k ručnímu označení */
                nastavRucne(text);
              }
            };
            return (
              <button
                key={s.href}
                type="button"
                onClick={kopiruj}
                className="rounded-ovladac border border-black/10 px-3 py-1.5 text-xs font-semibold transition hover:border-accent-500/40 hover:text-accent-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-500/70 dark:border-white/15 dark:hover:text-accent-300"
              >
                {zkopirovano === s.href ? tr.hero.zadatCopied : `${tr.hero.zadatCopy} – ${s.nazev}`}
              </button>
            );
          })}
        </div>
        {rucne && (
          <textarea
            readOnly
            value={rucne}
            rows={9}
            onFocus={(e) => e.currentTarget.select()}
            aria-label={tr.hero.zadatTitle}
            className="mt-3 w-full rounded-ovladac border border-black/10 bg-transparent p-2 font-mono text-xs dark:border-white/15"
          />
        )}
      </details>

      {/* Co je nového (31. 10. 2026): simulátory mají cizí učitelé v zadáních,
          ať vidí, co se změnilo a že výchozí úlohy a kódy zůstaly. */}
      <details className="mt-3 rounded-karta px-1 text-sm text-zinc-700 dark:text-zinc-300">
        <summary className="cursor-pointer select-none pl-1 text-xs font-medium uppercase tracking-widest text-zinc-600 hover:text-accent-700 dark:text-zinc-400 dark:hover:text-accent-300">
          {tr.hero.novinkyTitle}
        </summary>
        <ul className="mt-3 list-disc space-y-2 pl-6 leading-relaxed">
          {tr.hero.novinky.map((n) => (
            <li key={n}>{n}</li>
          ))}
        </ul>
      </details>
    </div>
  );
}
