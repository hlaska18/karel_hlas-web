"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { X } from "lucide-react";
import { animovatPanel } from "@/lib/otevirani";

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
  zavira = false,
  onZavreno,
}: {
  children: ReactNode;
  onZavrit: () => void;
  zavritPopis: string;
  /** Panel se sbaluje, po animaci zavolá `onZavreno`. */
  zavira?: boolean;
  onZavreno?: () => void;
}) {
  const [otevreno, nastavOtevreno] = useState(false);
  const [dojelo, nastavDojelo] = useState(false);
  const kartaRef = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    const omezit = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (omezit) {
      nastavOtevreno(true);
      nastavDojelo(true);
      return;
    }
    // Řádky obsahu naskakují jeden po druhém (od devátého všechny najednou).
    if (animovatPanel() && kartaRef.current) {
      radkyObsahu(kartaRef.current).forEach((el, i) =>
        el.animate?.(
          [
            { opacity: 0, transform: "translateY(10px)" },
            { opacity: 1, transform: "none" },
          ],
          { duration: 320, delay: 120 + Math.min(i, 8) * 45, easing: "cubic-bezier(0.2, 0.8, 0.2, 1)", fill: "backwards" },
        ),
      );
    }
    const id = requestAnimationFrame(() => nastavOtevreno(true));
    return () => cancelAnimationFrame(id);
  }, []);

  // Sbalení: řádky odejdou odspodu nahoru, pak se panel zavře do nulové výšky.
  const zavrenoRef = useRef(onZavreno);
  zavrenoRef.current = onZavreno;
  useEffect(() => {
    if (!zavira) return;
    nastavDojelo(false);
    const radky = kartaRef.current ? radkyObsahu(kartaRef.current) : [];
    const posledni = Math.min(radky.length - 1, 8);
    radky.forEach((el, i) =>
      el.animate?.(
        [
          { opacity: 1, transform: "none" },
          { opacity: 0, transform: "translateY(6px)" },
        ],
        { duration: 160, delay: (posledni - Math.min(i, 8)) * 22, easing: "ease-in", fill: "forwards" },
      ),
    );
    const sbal = window.setTimeout(() => nastavOtevreno(false), 140);
    const hotovo = window.setTimeout(() => zavrenoRef.current?.(), 140 + 340);
    return () => {
      window.clearTimeout(sbal);
      window.clearTimeout(hotovo);
    };
  }, [zavira]);

  return (
    <li data-panel className="col-span-full">
      <div
        onTransitionEnd={(e) => {
          if (e.target === e.currentTarget) nastavDojelo(true);
        }}
        className={`grid transition-[grid-template-rows,opacity] motion-reduce:transition-none ${
          zavira ? "duration-300 ease-in" : "duration-500 ease-out"
        } ${
          otevreno ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
        }`}
      >
        <div className={dojelo ? "" : "overflow-hidden"}>
          <div ref={kartaRef} className="povrch relative rounded-karta border-2 border-accent-500/60 p-4 sm:p-6 dark:border-accent-500/60">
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

/** Řádky obsahu pro animaci (seznamy a mřížky se rozloží na položky). */
function radkyObsahu(koren: HTMLElement): HTMLElement[] {
  const vysledek: HTMLElement[] = [];
  const projdi = (el: HTMLElement) => {
    const deti = [...el.children].filter(
      (d): d is HTMLElement => d instanceof HTMLElement && !d.hasAttribute("aria-label"),
    );
    if (deti.length === 1 && deti[0].children.length > 0) return projdi(deti[0]);
    for (const d of deti) {
      const seznam = d.tagName === "UL" || d.tagName === "OL" || getComputedStyle(d).display === "grid";
      if (seznam && d.children.length > 1) vysledek.push(...([...d.children] as HTMLElement[]));
      else vysledek.push(d);
    }
  };
  projdi(koren);
  return vysledek;
}
