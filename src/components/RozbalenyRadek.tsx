"use client";

import { useEffect, useState, type ReactNode } from "react";
import { X } from "lucide-react";

/**
 * Obsah tématu (banka) nebo předmětu (Nejen do informatiky) rozbalený v mřížce
 * pod řádkem s kliknutou dlaždicí, přes celou šířku (Karel 10. 12. 2026).
 * Kliknutá dlaždice má zelený obrys; šipku k ní Karel nechtěl.
 * Vyjíždí stejně jako rozbalovací složky v bance (grid-template-rows 0fr → 1fr).
 * Po dojetí se zruší `overflow-hidden`, ať vnitřek nic neořezává.
 */
export function RozbalenyRadek({
  children,
  onZavrit,
  zavritPopis,
}: {
  children: ReactNode;
  onZavrit: () => void;
  zavritPopis: string;
}) {
  const [otevreno, nastavOtevreno] = useState(false);
  const [dojelo, nastavDojelo] = useState(false);
  useEffect(() => {
    const omezit = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (omezit) {
      nastavOtevreno(true);
      nastavDojelo(true);
      return;
    }
    const id = requestAnimationFrame(() => nastavOtevreno(true));
    return () => cancelAnimationFrame(id);
  }, []);

  return (
    <li data-panel className="col-span-full">
      <div
        onTransitionEnd={(e) => {
          if (e.target === e.currentTarget) nastavDojelo(true);
        }}
        className={`grid transition-[grid-template-rows,opacity] duration-500 ease-out motion-reduce:transition-none ${
          otevreno ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
        }`}
      >
        <div className={dojelo ? "" : "overflow-hidden"}>
          <div className="povrch relative rounded-karta border-2 border-accent-500/60 p-4 sm:p-6 dark:border-accent-500/60">
            <button
              type="button"
              onClick={onZavrit}
              aria-label={zavritPopis}
              title={zavritPopis}
              className="absolute right-3 top-3 inline-flex h-11 w-11 items-center justify-center rounded-full text-zinc-600 transition hover:bg-accent-500/10 hover:text-accent-700 sm:h-9 sm:w-9 dark:text-zinc-300 dark:hover:text-accent-300"
            >
              <X className="h-5 w-5" />
            </button>
            {children}
          </div>
        </div>
      </div>
    </li>
  );
}
