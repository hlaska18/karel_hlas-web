"use client";

/**
 * Pole hledání v bance s našeptávačem (Karel 15. 12. 2026: „doplň to mnohem
 * víc, už od počátečního písmena“). Od prvního písmene se pod polem nabízejí
 * témata, úlohy a složky a materiály (`navrhyProDotaz` v src/lib/hledaniBanky.ts).
 * Téma návrhem otevře dlaždici, ostatní návrhy doplní text do pole.
 * Klávesnice: šipky nahoru a dolů, Enter vybere, Esc nabídku zavře.
 */

import { Search } from "lucide-react";
import { useId, useMemo, useState } from "react";
import type { Lang } from "@/lib/content";
import { navrhyProDotaz, type Navrh } from "@/lib/hledaniBanky";
import { prejdiJinam } from "@/components/bank/JindeNaWebu";

const TEXTY = {
  cs: { tema: "otevřít téma", nastroj: "otevřít", navrhy: "Návrhy hledání" },
  en: { tema: "open topic", nastroj: "open", navrhy: "Search suggestions" },
} as const;

export function PoleHledani({
  q,
  setQ,
  nactiPolozky,
  navrhy,
  nastroje = [],
  otevriTema,
  placeholder,
  lang,
}: {
  q: string;
  setQ: (q: string) => void;
  nactiPolozky: () => void;
  /** Všechny návrhy (`sestavNavrhy`), filtruje se tady podle rozepsaného textu. */
  navrhy: Navrh[];
  /** Simulátory a laby odpovídající dotazu (už vyfiltrované) – jdou nahoru. */
  nastroje?: Navrh[];
  otevriTema: (tool: string) => void;
  placeholder: string;
  lang: Lang;
}) {
  const t = TEXTY[lang];
  const id = useId();
  const [otevreno, setOtevreno] = useState(false);
  const [aktivni, setAktivni] = useState(-1);

  const nabidka = useMemo(
    () => (q.trim() ? [...nastroje, ...navrhyProDotaz(navrhy, q, 8 - Math.min(nastroje.length, 3))] : []),
    [navrhy, nastroje, q],
  );
  // Když je v poli přesně jediný návrh, nabídka by jen opakovala napsané.
  const zbytecna =
    nabidka.length === 1 && nabidka[0].druh !== "tema" && nabidka[0].druh !== "nastroj" && nabidka[0].druh !== "jinde" && nabidka[0].text.toLowerCase() === q.trim().toLowerCase();
  const ukaz = otevreno && nabidka.length > 0 && !zbytecna;

  const vyber = (n: Navrh) => {
    setOtevreno(false);
    setAktivni(-1);
    if (n.druh === "nastroj" && n.odkaz) {
      if (n.cizi) window.open(n.odkaz, "_blank", "noopener,noreferrer");
      else window.location.assign(n.odkaz);
      return;
    }
    if (n.jinde) {
      prejdiJinam(n.jinde);
      return;
    }
    if (n.druh === "tema" && n.tool) {
      setQ("");
      otevriTema(n.tool);
    } else {
      setQ(n.text);
    }
  };

  return (
    <div className="relative">
      {/* Průhledné pole: prohlížeč dává polím vlastní plnou barvu (v tmavém
          motivu tmavě šedou), `bg-transparent` ji vypne a zůstane sklo
          `glass-soft` (Karel 14. 12. 2026). Lupa nad polem: sklo
          (backdrop-filter) dělá z pole vlastní vrstvu, která by ji jinak překryla. */}
      <Search className="pointer-events-none absolute left-4 top-[1.6rem] z-10 h-5 w-5 -translate-y-1/2 text-zinc-600 dark:text-zinc-400" />
      <input
        type="search"
        role="combobox"
        aria-expanded={ukaz}
        aria-controls={`${id}-navrhy`}
        aria-autocomplete="list"
        aria-activedescendant={ukaz && aktivni >= 0 ? `${id}-n${aktivni}` : undefined}
        autoComplete="off"
        value={q}
        onChange={(e) => {
          nactiPolozky();
          setQ(e.target.value);
          setOtevreno(true);
          setAktivni(-1);
        }}
        onFocus={() => {
          nactiPolozky();
          setOtevreno(true);
        }}
        onBlur={() => setOtevreno(false)}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown" && nabidka.length) {
            e.preventDefault();
            setOtevreno(true);
            setAktivni((a) => (a + 1) % nabidka.length);
          } else if (e.key === "ArrowUp" && nabidka.length) {
            e.preventDefault();
            setOtevreno(true);
            setAktivni((a) => (a <= 0 ? nabidka.length - 1 : a - 1));
          } else if (e.key === "Enter" && ukaz && aktivni >= 0) {
            e.preventDefault();
            vyber(nabidka[aktivni]);
          } else if (e.key === "Escape" && ukaz) {
            // První Esc zavře nabídku, druhý (výchozí chování pole) smaže text.
            e.preventDefault();
            setOtevreno(false);
            setAktivni(-1);
          }
        }}
        aria-label={placeholder}
        placeholder={placeholder}
        className="glass-soft w-full rounded-karta bg-transparent py-3.5 pl-12 pr-4 text-base text-zinc-800 placeholder:text-zinc-600 focus:outline-none focus:ring-2 focus:ring-accent-500/50 dark:text-zinc-100 dark:placeholder:text-zinc-400"
      />
      {ukaz && (
        // Neprůhledná nabídka (jako seznamy souborů): leží přes dlaždice a musí jít číst.
        <ul
          id={`${id}-navrhy`}
          role="listbox"
          aria-label={t.navrhy}
          className="povrch absolute inset-x-0 top-full z-30 mt-2 max-h-[22rem] overflow-y-auto rounded-karta p-1.5 shadow-xl"
        >
          {nabidka.map((n, i) => (
            <li
              key={`${n.druh}|${n.text}|${n.kde}`}
              id={`${id}-n${i}`}
              role="option"
              aria-selected={i === aktivni}
              // mousedown místo click: klik jinak nejdřív sebere poli fokus a nabídka zmizí.
              onMouseDown={(e) => {
                e.preventDefault();
                vyber(n);
              }}
              onMouseMove={() => setAktivni(i)}
              className={`flex cursor-pointer items-baseline justify-between gap-3 rounded-ovladac px-3 py-2 text-sm ${
                i === aktivni
                  ? "bg-accent-500/15 text-accent-800 dark:bg-white/10 dark:text-accent-200"
                  : "text-zinc-800 dark:text-zinc-100"
              }`}
            >
              <span className="min-w-0 truncate">
                <Zvyrazneni text={n.text} dotaz={q} />
              </span>
              <span className="shrink-0 text-xs text-zinc-500 dark:text-zinc-400">
                {n.druh === "tema" ? t.tema : n.druh === "nastroj" ? `${t.nastroj}${n.cizi ? " ↗" : ""}` : n.kde}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/** Tučně začátky slov, které sedí na poslední rozepsané slovo (bez ohledu na diakritiku). */
function Zvyrazneni({ text, dotaz }: { text: string; dotaz: string }) {
  const bez = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
  const posledni = bez(dotaz).split(/[^a-z0-9]+/).filter(Boolean).pop() ?? "";
  if (!posledni) return <>{text}</>;
  const casti = text.split(/([\p{L}\p{N}]+)/u);
  return (
    <>
      {casti.map((c, i) =>
        bez(c).startsWith(posledni) && c.length > 1 ? (
          <span key={i}>
            <strong className="font-semibold">{c.slice(0, posledni.length)}</strong>
            {c.slice(posledni.length)}
          </span>
        ) : (
          <span key={i}>{c}</span>
        ),
      )}
    </>
  );
}
