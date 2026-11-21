"use client";

/**
 * Simulátory (Windows, macOS, kurz SQL) jen na počítači – na telefonu ani na
 * tabletu se nespouštějí (Karel 29. 9. 2026). Počítač = dost velká obrazovka
 * a myš nebo touchpad. Samotná šířka nestačila: iPad na šířku má 1180 px,
 * dostal celé prostředí a okna se prstem nedala ani přetáhnout.
 *
 * Rozhoduje se jednou po načtení, ne podle okna: přichycené okno (Win+←) nebo
 * zvětšená stránka na projektoru z počítače tablet neudělají.
 *
 * 21. 11. 2026: Karlovi se na počítači s Windows (bez dotykové obrazovky,
 * běžné nastavení) ukázalo „jen na počítači s myší“. Příčina neověřená, slabiny
 * původní kontroly:
 *  - `pointer: fine` hlídá jen HLAVNÍ ukazatel. Ovladač dotyku (i bez dotykové
 *    obrazovky), tablet s perem nebo vzdálená plocha z něj udělají prst. Proto
 *    i `any-pointer: fine` – stačí, že nějaká myš nebo touchpad je.
 *  - `screen.width` je v CSS pixelech, po zvětšení z Windows (1366 px se 150 %
 *    = 911) a ve Firefoxu i po zvětšení stránky. Proto stačí i 1280 skutečných
 *    pixelů (aspoň 800 CSS px).
 * A kdyby kontrola přesto chybovala, vysvětlení má tlačítko „Spustit přesto“
 * a řádek s tím, co zjistila (ať se dá chyba nahlásit).
 */

import { useEffect, useState, type ReactNode } from "react";

/** Ruční přebití kontroly („Spustit přesto“), platí pro všechny simulátory a laby. */
export const KLIC_PRESTO = "jen-na-pocitaci-presto";

function spustitPresto(): boolean {
  try {
    return localStorage.getItem(KLIC_PRESTO) === "1";
  } catch {
    return false;
  }
}

function dotaz(media: string): boolean {
  return typeof window.matchMedia === "function" && window.matchMedia(media).matches;
}

/** Je k zařízení připojená myš nebo touchpad (i když prohlížeč za hlavní považuje prst)? */
function maMys(): boolean {
  if (typeof window.matchMedia !== "function") return true;
  return dotaz("(any-pointer: fine)") || dotaz("(pointer: fine)");
}

/** Je obrazovka dost velká? CSS pixely, nebo skutečné pixely při zvětšení. */
function velkaObrazovka(): boolean {
  const s = window.screen.width;
  const v = window.screen.height;
  const css = Math.max(s, v) >= 1024 && s >= 1024;
  const skutecne = s * (window.devicePixelRatio || 1) >= 1280 && s >= 800;
  return css || skutecne;
}

/** Zvládne zařízení simulátor? Dost velká obrazovka a myš nebo touchpad. */
export function jePocitac(): boolean {
  if (typeof window === "undefined") return false;
  if (spustitPresto()) return true;
  return velkaObrazovka() && maMys();
}

/** Co kontrola zjistila – pro hlášení chyby („obrazovka 911 × 512 px, zvětšení 150 %, myš ne“). */
export function zjisteno(anglicky = false): string {
  const s = window.screen.width;
  const v = window.screen.height;
  const zvetseni = Math.round((window.devicePixelRatio || 1) * 100);
  const mys = maMys();
  return anglicky
    ? `Detected: screen ${s} × ${v} px, scaling ${zvetseni} %, mouse or touchpad: ${mys ? "yes" : "no"}.`
    : `Zjištěno: obrazovka ${s} × ${v} px, zvětšení ${zvetseni} %, myš nebo touchpad: ${mys ? "ano" : "ne"}.`;
}

/**
 * Pod vysvětlením „jen na počítači“: tlačítko, kterým člověk s počítačem
 * kontrolu přebije (volba se pamatuje v prohlížeči), a řádek se zjištěnými údaji.
 */
export function SpustitPresto({ anglicky = false }: { anglicky?: boolean }) {
  const [udaje, nastavUdaje] = useState("");
  useEffect(() => {
    nastavUdaje(zjisteno(anglicky));
  }, [anglicky]);
  const spust = () => {
    try {
      localStorage.setItem(KLIC_PRESTO, "1");
    } catch {
      /* bez úložiště se volba nezapamatuje */
    }
    window.location.reload();
  };
  return (
    <div className="flex max-w-sm flex-col items-center gap-2 text-center text-xs leading-relaxed text-zinc-500 dark:text-zinc-400">
      <p>
        {anglicky
          ? "On a computer with a mouse or touchpad and still seeing this?"
          : "Jsi na počítači s myší nebo touchpadem a přesto vidíš tohle?"}
      </p>
      <button
        type="button"
        onClick={spust}
        className="rounded-ovladac border border-zinc-300 px-3 py-1.5 font-semibold text-zinc-700 transition hover:border-accent-600 hover:text-accent-700 dark:border-zinc-600 dark:text-zinc-200 dark:hover:text-accent-300"
      >
        {anglicky ? "Start anyway" : "Spustit přesto"}
      </button>
      {udaje && <p>{udaje}</p>}
    </div>
  );
}

/**
 * Na počítači vykreslí `children`, jinde `jinak` (vysvětlení) a pod ním
 * `SpustitPresto`. Než se rozhodne (vykreslení na serveru), neukáže nic –
 * simulátor se na tabletu nesmí ani na okamžik připojit a vysvětlení nemá
 * na počítači probliknout.
 */
export function JenNaPocitaci({ children, jinak }: { children: ReactNode; jinak: ReactNode }) {
  const [pocitac, nastav] = useState<boolean | null>(null);
  useEffect(() => {
    nastav(jePocitac());
  }, []);
  if (pocitac === null) return null;
  if (pocitac) return <>{children}</>;
  return (
    <>
      {jinak}
      <div className="fixed inset-x-0 bottom-0 flex justify-center px-6 pb-6">
        <SpustitPresto />
      </div>
    </>
  );
}
