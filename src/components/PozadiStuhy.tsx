"use client";

import { useEffect, useRef, useState } from "react";
import { useTheme } from "next-themes";
import { Stuhy } from "@/components/Stuhy";

/**
 * Pozadí celé úvodní stránky: zářící zelené stuhy (`Stuhy.tsx`, vlastní kód).
 *  - barvy webu, pozadí = `--bg` (na světlém se stuhy vrství jako barva na papír),
 *  - stojí pevně v okně (`fixed`), obsah se posouvá nad ním; rozmazané a ve
 *    tmavém motivu ztlumené (globals.css, `.pozadi-stuhy`),
 *  - když se myš 1,5 s nehýbe, rychlost plynule klesne z 50 na 15
 *    (`RYCHLOST`), při pohybu se zase rozjede,
 *  - při „omezit pohyb“ stojí a nereaguje na myš (nakreslí se jen jednou).
 */
const BARVY = {
  svetly: { pozadi: "#e2f3ea", barva1: "#0c8a83", barva2: "#14b28b" },
  tmavy: { pozadi: "#101a16", barva1: "#14b28b", barva2: "#0c8a83" },
};

const RYCHLOST = { pohyb: 50, klid: 15, klidPo: 1500, prechod: 1.2 };

/** Rychlost stuh: plynule k `pohyb`, když se hýbe myš, jinak k `klid`. */
function useRychlost(omezit: boolean) {
  const [rychlost, setRychlost] = useState<number>(RYCHLOST.klid);
  useEffect(() => {
    if (omezit) return;
    let posledniPohyb = -Infinity;
    let aktualni: number = RYCHLOST.klid;
    let raf = 0;
    let minule = performance.now();
    const pohyb = () => {
      posledniPohyb = performance.now();
    };
    const krok = (ted: number) => {
      raf = requestAnimationFrame(krok);
      const dt = Math.min((ted - minule) / 1000, 0.1);
      minule = ted;
      const cil = ted - posledniPohyb < RYCHLOST.klidPo ? RYCHLOST.pohyb : RYCHLOST.klid;
      aktualni += (cil - aktualni) * (1 - Math.exp(-dt / (RYCHLOST.prechod / 3)));
      const zaokr = Math.round(aktualni);
      setRychlost((r) => (r === zaokr ? r : zaokr));
    };
    window.addEventListener("pointermove", pohyb, { passive: true });
    raf = requestAnimationFrame(krok);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", pohyb);
    };
  }, [omezit]);
  return omezit ? 0 : rychlost;
}

export function PozadiStuhy() {
  const { resolvedTheme } = useTheme();
  const obal = useRef<HTMLDivElement>(null);
  const [videt, setVidet] = useState(false);
  const [omezit, setOmezit] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    const nastav = () => setOmezit(!!mq?.matches);
    nastav();
    mq?.addEventListener?.("change", nastav);
    const el = obal.current;
    if (!el || !("IntersectionObserver" in window)) {
      setVidet(true);
      return () => mq?.removeEventListener?.("change", nastav);
    }
    const io = new IntersectionObserver(([z]) => setVidet(z.isIntersecting));
    io.observe(el);
    return () => {
      io.disconnect();
      mq?.removeEventListener?.("change", nastav);
    };
  }, []);

  const rychlost = useRychlost(omezit);
  const barvy = resolvedTheme === "dark" ? BARVY.tmavy : BARVY.svetly;

  return (
    <div
      ref={obal}
      aria-hidden
      className="pozadi-stuhy pointer-events-none fixed inset-0 -z-10"
    >
      {videt && resolvedTheme && (
        <Stuhy
          key={resolvedTheme}
          {...barvy}
          rychlost={rychlost}
          mys={omezit ? 0 : 1}
        />
      )}
    </div>
  );
}
