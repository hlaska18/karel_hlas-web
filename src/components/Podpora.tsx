"use client";

import Image from "next/image";
import { ArrowUpRight, Heart } from "lucide-react";
import { useLang } from "@/lib/i18n";
import { sazba } from "@/lib/sazba";
import { Reveal } from "@/components/Reveal";

/** Stránka fondu „Jak mohu pomoci“ (účet sbírky, QR platba). Čteno 23. 11. 2026. */
export const P3TULE_URL = "https://p3tule.cz/jak-mohu-pomoci/";

/** Světlý obrys motýla v tmavém motivu, ať černé okraje a podpis nezmizí. */
export const ZARE_TMAVY =
  "dark:[filter:drop-shadow(0_0_1px_rgba(255,255,255,0.75))_drop-shadow(0_0_8px_rgba(255,255,255,0.18))]";

/**
 * Karta s motýlem Nadačního fondu P3tule (Karel 23. 11. 2026): všechno na webu
 * je zdarma, kdo chce poděkovat, může přispět fondu. Stojí v Kontaktu, ne jako
 * okno před webem – to by zdrželo každého, kdo jde pro materiál, a Google
 * překryvy přes obsah znevýhodňuje.
 *
 * Obrázek je oříznutý a má průhledné pozadí (Karel: „pryč z boxu“). Černé
 * obrysy a podpis by v tmavém motivu splynuly s pozadím, proto tam má jemnou
 * světlou záři (`ZARE_TMAVY`).
 */
export function Podpora() {
  const { tr, lang } = useLang();
  const p = tr.podpora;

  return (
    <Reveal as="div" className="mt-10">
      <div
        id="podpora"
        className="povrch dlazdice flex scroll-mt-28 flex-col items-center gap-6 rounded-karta p-6 sm:flex-row sm:items-center sm:gap-8 sm:p-8"
      >
        <a
          href={P3TULE_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="block shrink-0 transition hover:-translate-y-0.5"
        >
          <Image
            src="/images/podpora/motyl-p3tule.png"
            alt={p.obrazekAlt}
            width={345}
            height={266}
            sizes="(min-width: 640px) 260px, 240px"
            className={`h-auto w-[240px] sm:w-[260px] ${ZARE_TMAVY}`}
          />
        </a>
        <div className="min-w-0 text-center sm:text-left">
          <h3 className="font-display text-2xl font-bold tracking-podnadpis text-zinc-900 dark:text-white">
            {p.nadpis}
          </h3>
          <p className="mt-3 text-base leading-relaxed text-zinc-700 dark:text-zinc-200">
            {sazba(p.text, lang)}
          </p>
          <p className="mt-2 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
            {sazba(p.fond, lang)}
          </p>
          <a
            href={P3TULE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-5 inline-flex items-center gap-2 rounded-ovladac bg-accent-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:-translate-y-0.5 hover:bg-accent-600"
          >
            <Heart className="h-4 w-4" />
            {p.tlacitko}
            <ArrowUpRight className="h-4 w-4" />
          </a>
        </div>
      </div>
    </Reveal>
  );
}
