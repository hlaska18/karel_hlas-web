"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { animovatPanel, konecRadku } from "@/lib/otevirani";
import { omezitPohyb } from "@/lib/pohyb";
import { useZabalit } from "@/lib/zabalit";

/**
 * Mřížka dlaždic, ve které se obsah rozbalí pod řádkem s kliknutou dlaždicí
 * (Karel 10. 12. 2026). Společné pro předměty (`CrossSubject`) a AI Hub.
 *
 * Otevřená dlaždice se píše do adresy (`?predmet=fyzika#jinam`), po otevření
 * jde fokus na nadpis panelu a po zavření zpátky na dlaždici.
 * Zvenčí (hledání v bance) ji otevře `otevriDlazdici`.
 */

const UDALOST = "web:otevri-dlazdici";
type Zadost = { parametr: string; klic: string; nazev?: string };

/** Otevře dlaždici v jiné sekci, dojede k ní a zvýrazní kartu `nazev`. */
export function otevriDlazdici(z: Zadost): void {
  window.dispatchEvent(new CustomEvent<Zadost>(UDALOST, { detail: z }));
}

/** Místo pro lepivou hlavičku nad cílem. */
const ODSAZENI = 96;

function dojed(el: Element | null | undefined) {
  if (!el) return;
  window.scrollTo({
    top: Math.max(0, el.getBoundingClientRect().top + window.scrollY - ODSAZENI),
    behavior: omezitPohyb() ? "auto" : "smooth",
  });
}

/**
 * Fokus na nadpis rozbaleného panelu. Když je dlaždice dole na obrazovce,
 * otevřel by se panel mimo ni a vypadalo by to, že klik nic neudělal – pak
 * stránka dojede tak, aby byla dlaždice nahoře a panel pod ní.
 */
export function zamerPanel(nadpis: HTMLElement, dlazdice: HTMLElement | null | undefined): void {
  nadpis.focus({ preventScroll: true });
  if (nadpis.getBoundingClientRect().top > window.innerHeight - 220) dojed(dlazdice);
}

export function useRozbaleni({
  parametr,
  kotva,
  klice,
}: {
  /** Parametr v adrese; dlaždice nese atribut `data-<parametr>`. */
  parametr: string;
  /** Id sekce, ať zkopírovaná adresa přistane u ní, ne v úvodu stránky. */
  kotva: string;
  /** Které klíče existují. Neznámý klíč v adrese se ignoruje. */
  klice: string[];
}) {
  const [otevreny, setOtevreny] = useState<string | null>(null);
  // Za kterou dlaždicí stojí rozbalený panel (konec řádku).
  const [konec, setKonec] = useState<number | null>(null);
  // Mřížka má `auto-rows-fr` (stejně vysoké dlaždice), což by natáhlo všechny
  // řádky na výšku panelu. Při otevřeném panelu se proto stejná výška drží
  // ručně – změřená před otevřením.
  const [vyska, setVyska] = useState<number | null>(null);
  // Panel se právě sbaluje; dlaždice se zavře až po animaci (`zavriHned`).
  const [zaviraSe, setZaviraSe] = useState(false);
  const mrizkaRef = useRef<HTMLUListElement | null>(null);
  const nadpisRef = useRef<HTMLHeadingElement | null>(null);
  // Kam po přepnutí s fokusem. Jen z kliknutí, ne ze sdíleného odkazu.
  const fokusPoZmene = useRef<{ kam: "detail" } | { kam: "dlazdice"; klic: string } | null>(null);

  const najdi = (klic: string) =>
    mrizkaRef.current?.querySelector<HTMLElement>(`[data-${parametr}="${CSS.escape(klic)}"]`);

  const zapisDoAdresy = (klic: string | null) => {
    try {
      const url = new URL(window.location.href);
      if (klic) {
        url.searchParams.set(parametr, klic);
        url.hash = kotva;
      } else {
        url.searchParams.delete(parametr);
      }
      window.history.replaceState(window.history.state, "", url.pathname + url.search + url.hash);
    } catch {
      /* bez History API zůstane adresa, jak byla */
    }
  };

  const zmerDlazdice = () => {
    // Jen ze zavřené mřížky; při přepnutí mezi dlaždicemi platí první měření.
    if (otevreny || !mrizkaRef.current) return;
    const vysky = [...mrizkaRef.current.children].map((d) => d.getBoundingClientRect().height);
    if (vysky.length) setVyska(Math.round(Math.max(...vysky)));
  };

  const zavriHned = () => {
    setZaviraSe(false);
    if (otevreny) fokusPoZmene.current = { kam: "dlazdice", klic: otevreny };
    setOtevreny(null);
    zapisDoAdresy(null);
  };
  const zavri = () => {
    if (otevreny && animovatPanel()) setZaviraSe(true);
    else zavriHned();
  };
  /** Klik na dlaždici: otevře ji, druhý klik ji zavře. */
  const prepni = (klic: string) => {
    if (otevreny === klic) {
      if (!zaviraSe) zavri();
      return;
    }
    setZaviraSe(false);
    zmerDlazdice();
    fokusPoZmene.current = { kam: "detail" };
    setOtevreny(klic);
    zapisDoAdresy(klic);
  };

  useLayoutEffect(() => {
    if (!otevreny) return;
    const spocitej = () => setKonec(konecRadku(mrizkaRef.current, najdi(otevreny)));
    spocitej();
    // Znovu při změně šířky okna, protože se mění počet sloupců.
    window.addEventListener("resize", spocitej);
    return () => window.removeEventListener("resize", spocitej);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [otevreny]);

  useZabalit(() => {
    if (!otevreny) return;
    setOtevreny(null);
    zapisDoAdresy(null);
  });

  useEffect(() => {
    const cil = fokusPoZmene.current;
    if (!cil) return;
    // Při prvním otevření se panel vykreslí až po `setKonec`, proto se fokus
    // zahodí teprve, když cíl opravdu existuje (dřív se tiše ztratil).
    const el = cil.kam === "detail" ? nadpisRef.current : najdi(cil.klic);
    if (!el) return;
    fokusPoZmene.current = null;
    if (cil.kam === "detail") zamerPanel(el, otevreny ? najdi(otevreny) : null);
    else el.focus();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [otevreny, konec]);

  // Sdílený odkaz (?predmet=fyzika) dlaždici rovnou otevře.
  useEffect(() => {
    try {
      const klic = new URLSearchParams(window.location.search).get(parametr);
      if (klic && klice.includes(klic)) setOtevreny(klic);
    } catch {
      /* ignore */
    }
    // Jen po načtení; po přepnutí jazyka přijde nová stránka.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Otevření z hledání v bance.
  const obsluha = useRef<(z: Zadost) => void>(() => {});
  const doskok = useRef<number | undefined>(undefined);
  obsluha.current = (z) => {
    if (z.parametr !== parametr || !klice.includes(z.klic)) return;
    const uzOtevrene = otevreny === z.klic && !zaviraSe;
    setZaviraSe(false);
    if (!uzOtevrene) {
      zmerDlazdice();
      setOtevreny(z.klic);
    }
    zapisDoAdresy(z.klic);
    dojed(najdi(z.klic));
    window.clearTimeout(doskok.current);
    // Až panel dojede do plné výšky, dorovnat na hledanou kartu.
    doskok.current = window.setTimeout(
      () => {
        const karta = z.nazev
          ? mrizkaRef.current?.querySelector<HTMLElement>(`[data-nastroj="${CSS.escape(z.nazev)}"]`)
          : null;
        if (!karta) {
          nadpisRef.current?.focus({ preventScroll: true });
          return;
        }
        dojed(karta);
        karta.querySelector<HTMLElement>("a")?.focus({ preventScroll: true });
        karta.animate?.(
          [{ boxShadow: "0 0 0 3px rgb(20 178 139)" }, { boxShadow: "0 0 0 3px rgb(20 178 139 / 0)" }],
          { duration: 2200, easing: "ease-in" },
        );
      },
      uzOtevrene || !animovatPanel() ? 60 : 640,
    );
  };
  useEffect(() => {
    const h = (e: Event) => obsluha.current((e as CustomEvent<Zadost>).detail);
    window.addEventListener(UDALOST, h);
    return () => {
      window.removeEventListener(UDALOST, h);
      window.clearTimeout(doskok.current);
    };
  }, []);

  return { otevreny, konec, vyska: otevreny ? vyska : null, zaviraSe, prepni, zavri, zavriHned, mrizkaRef, nadpisRef };
}
