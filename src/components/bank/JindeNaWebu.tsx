"use client";

/**
 * Výsledky hledání mimo banku: předměty, AI Hub a poradenství
 * (src/lib/jindeNaWebu.ts). Klik nevede pryč, jen dojede k dlaždici na téže
 * stránce, otevře ji a zvýrazní hledanou kartu.
 */

import { ArrowRight } from "lucide-react";
import { useState, type MouseEvent } from "react";
import type { Lang } from "@/lib/content";
import type { Jinde } from "@/lib/jindeNaWebu";
import { sazba } from "@/lib/sazba";
import { otevriDlazdici } from "@/lib/useRozbaleni";

/** Víc karet najednou by odsunulo stránku; zbytek je pod tlačítkem. */
const KOLIK = 6;

const TEXTY = {
  cs: { nadpis: "Jinde na stránce", dalsi: (n: number) => `Ukázat další (${n})` },
  en: { nadpis: "Elsewhere on this page", dalsi: (n: number) => `Show more (${n})` },
} as const;

/** Dojede k položce na stránce a otevře její dlaždici. */
export function prejdiJinam(j: Jinde): void {
  if (j.parametr && j.klic) otevriDlazdici({ parametr: j.parametr, klic: j.klic, nazev: j.nastroj });
  else window.location.hash = j.odkaz.slice(j.odkaz.indexOf("#"));
}

export function JindeNaWebu({ nalezeno, lang }: { nalezeno: Jinde[]; lang: Lang }) {
  const t = TEXTY[lang];
  const [vse, setVse] = useState(false);
  const ukazane = vse ? nalezeno : nalezeno.slice(0, KOLIK);

  const klik = (e: MouseEvent, j: Jinde) => {
    // Ctrl/⌘ + klik a prostřední tlačítko otevřou novou kartu jako každý odkaz.
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    prejdiJinam(j);
  };

  return (
    <div className="mt-6">
      <p className="text-xs font-semibold uppercase tracking-wide text-zinc-600 dark:text-zinc-400">{t.nadpis}</p>
      <ul className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {ukazane.map((j) => (
          <li key={`${j.odkaz}|${j.nazev}`} className="flex">
            <a
              href={j.odkaz}
              onClick={(e) => klik(e, j)}
              className="povrch group flex w-full flex-col rounded-karta p-4 transition hover:-translate-y-0.5 hover:shadow-lg hover:shadow-accent-600/15"
            >
              <span className="text-xs text-accent-800 dark:text-accent-300">{j.kde}</span>
              <span className="mt-0.5 flex items-center gap-1.5 font-semibold text-zinc-900 dark:text-white">
                {j.nazev}
                <ArrowRight className="h-3.5 w-3.5 shrink-0 text-accent-700 transition-transform group-hover:translate-x-0.5 dark:text-accent-300" />
              </span>
              <span className="mt-1 line-clamp-2 text-sm leading-relaxed text-zinc-600 dark:text-zinc-300">
                {sazba(j.popis, lang)}
              </span>
            </a>
          </li>
        ))}
      </ul>
      {!vse && nalezeno.length > KOLIK && (
        <button
          type="button"
          onClick={() => setVse(true)}
          className="mt-3 rounded-full px-3 py-1.5 text-sm font-medium text-accent-700 transition hover:bg-accent-500/10 dark:text-accent-300"
        >
          {t.dalsi(nalezeno.length - KOLIK)}
        </button>
      )}
    </div>
  );
}
