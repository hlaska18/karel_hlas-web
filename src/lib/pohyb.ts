/**
 * Animace na webu běží natvrdo na všech počítačích (Karel 14. 12. 2026):
 * systémové „omezit pohyb“ (`prefers-reduced-motion`) web nebere v úvahu.
 * Windows ho hlásí, kdykoli mají vypnuté efekty animací – ve škole skoro
 * vždy, kvůli výkonu – a pozadí, karty ani obálka v NETLABu se pak nehýbaly.
 *
 * Komponenty se ptají `omezitPohyb()` / `usePohybVypnuty()`, CSS třídy
 * `html.bez-pohybu`. Třídu teď nic nenastavuje; kdyby se omezení někdy
 * vracelo, stačí ji přidat ve skriptu v src/app/layout.tsx. Tailwind
 * `motion-reduce:` a `motion-safe:` NEPOUŽÍVAT – ty se řídí přímo systémem.
 * Vlastní přepínač „Omezit pohyb“ v simulaci Macu platí dál.
 */
export const TRIDA_BEZ_POHYBU = "bez-pohybu";

/** Je teď pohyb vypnutý? */
export function omezitPohyb(): boolean {
  if (typeof document === "undefined") return false;
  return document.documentElement.classList.contains(TRIDA_BEZ_POHYBU);
}

/** React: `true`, když je pohyb vypnutý. */
export function usePohybVypnuty(): boolean {
  return omezitPohyb();
}
