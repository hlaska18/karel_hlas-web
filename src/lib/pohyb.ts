/**
 * Animace na webu běží natvrdo na všech počítačích (Karel 14. 12. 2026):
 * systémové „omezit pohyb“ (`prefers-reduced-motion`) web nebere v úvahu.
 * Windows ho hlásí, kdykoli mají vypnuté efekty animací – ve škole skoro
 * vždy, kvůli výkonu – a pozadí, karty ani obálka v NETLABu se pak nehýbaly.
 *
 * Vypnout je může jen návštěvník sám tlačítkem v hlavičce vedle motivu
 * (`PohybToggle`, Karel 1. 1. 2027). Volba se pamatuje v prohlížeči; před
 * vykreslením ji na `<html>` dá skript v src/app/layout.tsx.
 *
 * Komponenty se ptají `omezitPohyb()` / `usePohybVypnuty()`, CSS třídy
 * `html.bez-pohybu`. Tailwind `motion-reduce:` a `motion-safe:` NEPOUŽÍVAT –
 * ty se řídí přímo systémem. Simulátorů Windows, macOS a DBLAB ani obálky
 * v NETLABu se volba netýká; Mac má uvnitř vlastní „Omezit pohyb“.
 */
import { useSyncExternalStore } from "react";

export const TRIDA_BEZ_POHYBU = "bez-pohybu";
/** Stejný klíč čte skript v src/app/layout.tsx. */
export const KLIC_BEZ_POHYBU = "web-bez-pohybu";
const UDALOST = "web:pohyb";

/** Je teď pohyb vypnutý? */
export function omezitPohyb(): boolean {
  if (typeof document === "undefined") return false;
  return document.documentElement.classList.contains(TRIDA_BEZ_POHYBU);
}

/** Vypne nebo zapne animace a volbu si zapamatuje. */
export function nastavPohyb(vypnout: boolean): void {
  document.documentElement.classList.toggle(TRIDA_BEZ_POHYBU, vypnout);
  try {
    if (vypnout) window.localStorage.setItem(KLIC_BEZ_POHYBU, "1");
    else window.localStorage.removeItem(KLIC_BEZ_POHYBU);
  } catch {
    /* zakázané úložiště: volba platí do zavření stránky */
  }
  window.dispatchEvent(new Event(UDALOST));
}

function odebirej(zmena: () => void) {
  window.addEventListener(UDALOST, zmena);
  return () => window.removeEventListener(UDALOST, zmena);
}

/** React: `true`, když je pohyb vypnutý. Překreslí se při přepnutí. */
export function usePohybVypnuty(): boolean {
  return useSyncExternalStore(odebirej, omezitPohyb, () => false);
}
