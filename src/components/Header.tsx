"use client";

import { useEffect, useRef, useState } from "react";
import { Compass, Layers, Library, Mail, Menu, Sparkles, User, X } from "lucide-react";
import { useLang } from "@/lib/i18n";
import { ICON_BUTTON } from "@/lib/styles";
import { PohybToggle } from "@/components/PohybToggle";
import { ThemeToggle } from "@/components/ThemeToggle";
import { LangToggle } from "@/components/LangToggle";
import { Mark } from "@/components/Mark";
import { zabalitVse } from "@/lib/zabalit";

export function Header() {
  const { tr } = useLang();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [nabidka, setNabidka] = useState(false);
  const nabidkaRef = useRef<HTMLDivElement>(null);
  const nabidkaTlacitko = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Nabídka na počítači se zavře klikem jinam a klávesou Esc (fokus se vrátí na tlačítko).
  useEffect(() => {
    if (!nabidka) return;
    const klik = (e: MouseEvent) => {
      if (!nabidkaRef.current?.contains(e.target as Node)) setNabidka(false);
    };
    const esc = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setNabidka(false);
        nabidkaTlacitko.current?.focus();
      }
    };
    document.addEventListener("mousedown", klik);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("mousedown", klik);
      document.removeEventListener("keydown", esc);
    };
  }, [nabidka]);

  // One-page: všechno jsou kotvy na téže stránce, v pořadí sekcí 01–06.
  const ik = "h-4 w-4";
  const links = [
    { href: "#banka", label: tr.nav.bank, icon: <Library className={ik} /> },
    { href: "#jinam", label: tr.cross.kicker, icon: <Layers className={ik} /> },
    { href: "#ai-hub", label: tr.aihub.kicker, icon: <Sparkles className={ik} /> },
    { href: "#poradenstvi", label: tr.nav.spp, icon: <Compass className={ik} /> },
    { href: "#about", label: tr.nav.about, icon: <User className={ik} /> },
    { href: "#contact", label: tr.nav.contact, icon: <Mail className={ik} /> },
  ];

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
        scrolled ? "glass-bar" : "border-b border-transparent"
      }`}
    >
      <nav className="container-page flex h-16 items-center justify-between gap-4">
        {/* Logo / monogram */}
        {/* Klik na logo zároveň zabalí všechno rozbalené (src/lib/zabalit.ts). */}
        <a href="#top" onClick={zabalitVse} className="group flex items-center gap-2.5" aria-label={tr.nav.brand}>
          <Mark className="shadow-sm transition group-hover:border-accent-500/70" />
          {/* Web je banka materiálů, ne osobní portfolio – logo proto pojmenuje
              téma a jméno je až podtitulek (stejná logika jako v úvodní sekci). */}
          <span className="hidden leading-tight sm:block">
            <span className="block font-display text-sm font-semibold tracking-podnadpis">
              {tr.nav.brand}
            </span>
            <span className="block text-[0.7rem] text-zinc-600 dark:text-zinc-400">
              {tr.nav.brandSub}
            </span>
          </span>
        </a>

        <div className="flex items-center gap-2">
          {/* Na dotykovém tabletu (bez myši, `hover:none`) se názvy po najetí
              neukážou, proto tam i od 1024 px menu jako na telefonu – seznam s názvy.
              Na počítači jedno tlačítko Menu s rozbalovací nabídkou všech sekcí
              (Karel 1. 12. 2026 vybral ze šesti variant; šest pilulek se s plnými
              názvy nevešlo a s krátkými měly různou šířku). */}
          <div ref={nabidkaRef} className="relative hidden lg:block [@media(hover:none)]:!hidden">
            <button
              ref={nabidkaTlacitko}
              type="button"
              onClick={() => setNabidka((v) => !v)}
              aria-expanded={nabidka}
              aria-controls="hlavni-nabidka"
              className="inline-flex min-h-[40px] w-[7rem] items-center justify-center gap-1.5 rounded-full border border-black/10 bg-white/60 px-4 text-[0.8125rem] font-semibold text-zinc-800 backdrop-blur-md transition hover:border-accent-500/40 dark:border-white/15 dark:bg-white/10 dark:text-zinc-100"
            >
              {nabidka ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />} Menu
            </button>
            {nabidka && (
              <div
                id="hlavni-nabidka"
                className="absolute right-full top-1/2 mr-2 flex w-max -translate-y-1/2 flex-row items-center gap-2.5"
              >
                {/* Bez panelu, jen ikony v řadě vlevo od tlačítka; vyjedou od tlačítka
                    doleva (Karel 14. 12. 2026). Po najetí (i fokusu klávesnicí) se ikona
                    zvětší, barvy se otočí a pod ní se ukáže název. Název je v DOM pořád. */}
                {links.map((l, i) => (
                  <a
                    key={l.href}
                    href={l.href}
                    onClick={() => setNabidka(false)}
                    style={{ animationDelay: `${(links.length - 1 - i) * 40}ms` }}
                    className="nabidka-ikona group/polozka relative inline-flex h-11 w-11 items-center justify-center rounded-full border border-black/10 bg-white/80 text-accent-600 shadow-sm backdrop-blur-md transition duration-200 hover:scale-110 hover:border-transparent hover:bg-accent-700 hover:text-white hover:shadow-md focus-visible:scale-110 focus-visible:bg-accent-700 focus-visible:text-white dark:border-white/15 dark:bg-zinc-900/80 dark:text-accent-400 dark:hover:bg-accent-400 dark:hover:text-zinc-950 dark:focus-visible:bg-accent-400 dark:focus-visible:text-zinc-950"
                  >
                    <span className="shrink-0">{l.icon}</span>
                    <span className="pointer-events-none absolute left-1/2 top-full mt-2 -translate-x-1/2 -translate-y-1 whitespace-nowrap rounded-full bg-accent-700 px-3 py-1 text-xs font-semibold text-white opacity-0 shadow-md transition duration-200 group-hover/polozka:translate-y-0 group-hover/polozka:opacity-100 group-focus-visible/polozka:translate-y-0 group-focus-visible/polozka:opacity-100 dark:bg-accent-400 dark:text-zinc-950">
                      {l.label}
                    </span>
                  </a>
                ))}
              </div>
            )}
          </div>
          <LangToggle />
          <ThemeToggle />
          <PohybToggle />
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-label="Menu"
            aria-expanded={open}
            className={`${ICON_BUTTON} lg:hidden [@media(hover:none)]:!inline-flex`}
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </nav>

      {/* Mobile menu – plovoucí prosklená karta (stejné „liquid glass" jako dlaždice) */}
      {open && (
        <div className="container-page pointer-events-none absolute inset-x-0 top-full lg:hidden [@media(hover:none)]:!block">
          <div className="glass pointer-events-auto mt-2 flex flex-col gap-0.5 rounded-karta p-2">
            {links.map((l) => (
              <a
                key={l.href}
                href={l.href}
                onClick={() => setOpen(false)}
                className="rounded-ovladac px-4 py-3 text-base font-medium text-zinc-700 transition hover:bg-accent-500/10 hover:text-accent-700 dark:text-accent-400 dark:text-zinc-100 dark:hover:bg-white/10 dark:hover:text-accent-300"
              >
                {l.label}
              </a>
            ))}
          </div>
        </div>
      )}
    </header>
  );
}
