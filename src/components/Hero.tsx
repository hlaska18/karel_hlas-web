"use client";

import Image from "next/image";
import { Mlhovina } from "@/components/Mlhovina";
import { ZARE_TMAVY } from "@/components/Podpora";
import { ArrowDown, Library } from "lucide-react";
import { useLang } from "@/lib/i18n";
import { sazba } from "@/lib/sazba";
import { Typewriter } from "@/components/Typewriter";
import { HeroSimulatory, type PoctyUloh } from "@/components/HeroSimulatory";
import { Ctenie } from "@/components/Ctenie";
import InteractiveHoverButton from "@/components/ui/interactive-hover-button";

export function Hero({
  ulohy,
  stats,
}: {
  /** Kolik úloh mají simulátory – na tlačítka vedle nadpisu. */
  ulohy: PoctyUloh;
  /** Reálná čísla z banky pro důkazní řádek. */
  stats?: { files: number; topics: number };
}) {
  const { tr, lang } = useLang();

  // „{files} souborů · {topics} témat · Word, PDF, Python" → části mezi „·"
  // se vykreslí jako samostatné položky (čísla přijdou z reálné banky).
  const statsParts = stats
    ? tr.hero.stats
        .replace("{files}", String(stats.files))
        .replace("{topics}", String(stats.topics))
        .split("·")
        .map((s) => s.trim())
        .filter(Boolean)
    : [];

  return (
    <section id="top" className="relative isolate overflow-hidden pt-28 sm:pt-32">
      {/* Menší mezera pod sloupci = šipka „Materiály" sedí blíž obsahu.
          S vyšším pravým sloupcem se odsunula moc nízko. */}
      <div className="container-page pb-6 lg:pb-8">
        {/* Svisle na střed, ne k hornímu okraji: pravý sloupec s kartami
            a články je o víc než 200 px vyšší než text vlevo, takže při
            zarovnání nahoru zůstávala pod bylinou díra. Takhle se prázdno
            rozdělí nad a pod text a čte se jako vzduch, ne jako chybějící
            obsah. Na mobilu je pravý sloupec skrytý, tam se nic nemění. */}
        <div className="flex items-center justify-between gap-14">
          <div className="relative max-w-3xl">
            {/* Malachitová mlhovina za nadpisem. Bez ní byla první obrazovka
                plochá – v tmavém tématu skoro černá – a barva webu se objevila
                až u tlačítka. Dřív visely dvě kruhové záře u okrajů OKNA a na
                širokém monitoru působila levá jako flek (Karel 27. 9. 2026).
                Teď je ve sloupci s textem a jde s ním; tvar viz `Mlhovina`. */}
            <Mlhovina className="-left-[320px] -top-[320px] h-[900px] w-[1640px]" />
            {/* Nadpis se vypisuje jako na psacím stroji; `aria-label` nese
                celou větu, takže čtečka ji přečte naráz (animace je aria-hidden). */}
            <h1
              aria-label={tr.hero.headline}
              className="font-display text-5xl font-bold leading-[1.05] tracking-hero sm:text-7xl"
            >
              <Typewriter text={tr.hero.headline} className="nadpis-prechod" />
            </h1>

            {/* Hlavní věta úvodu snese víc než popisková šeď: v tmavém tématu
                zinc-300 místo zinc-400 (kontrast 7,6 → 12 : 1). Menší řádky
                pod ní zůstávají tlumené, ať hierarchie drží. */}
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-zinc-600 dark:text-zinc-300 text-balance">
              {sazba(tr.hero.tagline, lang)}
            </p>

            {/* Důkaz místo přídavných jmen: kolik toho tu opravdu je. */}
            {statsParts.length > 0 && (
              <ul className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-2 text-sm font-medium text-zinc-600 dark:text-zinc-400">
                {statsParts.map((part, i) => (
                  <li key={part} className="flex items-center gap-3">
                    {i > 0 && (
                      <span aria-hidden className="h-1 w-1 rounded-full bg-accent-500/60" />
                    )}
                    {part}
                  </li>
                ))}
              </ul>
            )}

            <div className="mt-8">
              <InteractiveHoverButton
                href="#banka"
                text={tr.hero.ctaLessons}
                icon={<Library className="h-4 w-4" />}
              />
            </div>

            {/* Motýl Nadačního fondu P3tule (Karel 23. 11. 2026). Místo řádku
                „Připravuje Karel Hlas…“ – kdo web dělá, je v patičce a v O mně.
                Vede na kartu s motýlem v Kontaktu. */}
            <a
              href="#podpora"
              className="group mt-9 flex max-w-xl items-center gap-5 transition"
            >
              <Image
                src="/images/podpora/motyl-p3tule.png"
                alt=""
                width={345}
                height={266}
                sizes="(min-width: 640px) 128px, 104px"
                className={`h-auto w-[104px] shrink-0 transition group-hover:-translate-y-0.5 sm:w-[128px] ${ZARE_TMAVY}`}
              />
              <span className="min-w-0">
                <span className="block font-display text-xl font-bold tracking-podnadpis text-zinc-900 dark:text-white sm:text-2xl">
                  {sazba(tr.podpora.uvodNadpis, lang)}
                </span>
                <span className="mt-1 block text-base font-semibold text-accent-700 transition group-hover:text-accent-600 dark:text-accent-400 dark:group-hover:text-accent-300">
                  {sazba(tr.podpora.uvod, lang)}
                </span>
              </span>
            </a>
          </div>

          {/* Pravý sloupec: tlačítka na simulátory a pod nimi odkazy na čtení.
              Na mobilu se celý skrývá – tam se počítá každý pixel nad ohybem
              a tlačítko k materiálům musí zůstat vidět bez scrollování. */}
          <div className="hidden w-[22rem] shrink-0 flex-col gap-5 lg:flex">
            <HeroSimulatory ulohy={ulohy} />
            <Ctenie />
          </div>
        </div>
      </div>

      {/* Scroll indikátor */}
      <a
        href="#banka"
        className="container-page hidden items-center gap-2 pb-10 text-xs font-medium uppercase tracking-widest text-zinc-600 transition hover:text-accent-700 dark:text-accent-400 dark:text-zinc-400 dark:hover:text-accent-400 sm:flex"
      >
        <ArrowDown className="h-4 w-4 animate-bounce" />
        {tr.hero.scroll}
      </a>
    </section>
  );
}
