/**
 * Otevírání dlaždic témat a předmětů (Karel 10. 12. 2026): mřížka zůstane
 * a obsah se rozbalí přes celou šířku pod řádkem s kliknutou dlaždicí
 * (`components/RozbalenyRadek.tsx`). Vybráno ze dvou variant; druhá byla
 * dlaždice „přelitá“ do hlavičky obsahu přes View Transitions.
 */

/**
 * Index poslední dlaždice v řádku, ve kterém leží dlaždice `el`. Za ni se
 * vloží rozbalený obsah. Počítá se z polohy v DOM, protože sloupců je podle
 * šířky okna 1 až 3.
 */
export function konecRadku(seznam: HTMLElement | null | undefined, el: HTMLElement | null | undefined): number | null {
  if (!seznam || !el) return null;
  // Přímí potomci mřížky kromě samotného rozbaleného panelu.
  const dlazdice = [...seznam.children].filter(
    (d): d is HTMLElement => d instanceof HTMLElement && !d.hasAttribute("data-panel"),
  );
  let i = dlazdice.findIndex((d) => d.contains(el));
  if (i < 0) return null;
  const nahore = dlazdice[i].offsetTop;
  while (i + 1 < dlazdice.length && dlazdice[i + 1].offsetTop === nahore) i++;
  return i;
}

/**
 * Řádky panelu naskakují postupně a panel se při zavření animovaně sbalí
 * (Karel 10. 12. 2026). Nikdy při „omezit pohyb“.
 */
export function animovatPanel(): boolean {
  // Bez matchMedia (testy v jsdom) se zavírá hned.
  if (typeof window === "undefined" || !window.matchMedia) return false;
  return !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}
