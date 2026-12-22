"use client";

/**
 * Sekce AI Hub.
 *
 * Karta výstupu schválně ukazuje REFLEXI a OVĚŘENÍ hned, ne až po rozkliknutí.
 * Přesně tím se ověřený výstup liší od souboru v bance: cizí učitel se má
 * dozvědět, co nefungovalo, dřív než si to stáhne.
 */

import { useZabalit } from "@/lib/zabalit";
import {
  BookOpen,
  ChevronDown,
  ExternalLink,
  Images,
  Info,
  MessageSquare,
  Sparkles,
  Wrench,
  Zap,
} from "lucide-react";
import { Fragment, useState, type RefObject } from "react";

import { AiHubSouhvezdi } from "@/components/AiHubSouhvezdi";
import { useLang } from "@/lib/i18n";
import { sazba } from "@/lib/sazba";
import { overenoText } from "@/lib/content";
import { SectionHeader } from "@/components/SectionHeader";
import { SectionJump } from "@/components/SectionJump";
import { Mlhovina } from "@/components/Mlhovina";
import { Reveal } from "@/components/Reveal";
import { RozbalenyRadek } from "@/components/RozbalenyRadek";
import { useRozbaleni } from "@/lib/useRozbaleni";
import {
  FAZE,
  OZNACENI_VYSTUPU,
  type Faze,
  type Vystup,
} from "@/lib/aihubLabels";

/** Český tvar podle počtu: 1 výstup, 2–4 výstupy, 5+ výstupů. */
function pocetSlovy(
  n: number,
  a: { countOne: string; countFew: string; countMany: string },
) {
  if (n === 1) return a.countOne;
  if (n >= 2 && n <= 4) return a.countFew;
  return a.countMany;
}

function nazevFaze(f: Faze, a: { fazePred: string; fazePo: string }) {
  return f === "pred" ? a.fazePred : a.fazePo;
}

function Pole({ popisek, text }: { popisek: string; text: string }) {
  return (
    <div>
      <dt className="text-xs font-semibold uppercase tracking-wide text-zinc-600 dark:text-zinc-400">
        {popisek}
      </dt>
      <dd className="mt-1 text-sm leading-relaxed text-zinc-800 dark:text-zinc-200">
        {text}
      </dd>
    </div>
  );
}

const IKONY = {
  kniha: BookOpen,
  chat: MessageSquare,
  obraz: Images,
  trida: Sparkles,
  stavba: Wrench,
  hned: Zap,
} as const;

type Nastroj = ReturnType<typeof useLang>["tr"]["nastroje"]["items"][number]["tools"][number];
type Kategorie = { kategorie: string; what: string; icon: keyof typeof IKONY; tools: Nastroj[] };

/**
 * Rozcestník nástrojů: dlaždice kategorií, obsah se rozbalí pod řádkem jako
 * u témat a předmětů. Do 22. 12. 2026 bylo všech 16 karet vypsaných pod sebou
 * a AI Hub byl nejdelší sekce stránky (2 665 px na šířce 1366).
 *
 * První dlaždice „Vyzkoušej hned“ je výběr z ostatních (`nastroje.hned`) pro
 * toho, kdo s AI začíná a nechce řešit účty ani angličtinu.
 *
 * Od ověřených výstupů se blok odděluje čarou a nadpisem. Nahoře je to, co
 * jsem změřil, tady to, co jsem jen našel.
 */
function Nastroje({ podVystupy }: { podVystupy: boolean }) {
  const { tr, lang } = useLang();
  const n = tr.nastroje;
  const vsechny = n.items.flatMap((k) => k.tools);
  const kategorie: Kategorie[] = [
    {
      kategorie: n.hned.kategorie,
      what: n.hned.what,
      icon: "hned",
      tools: n.hned.nazvy.flatMap((nazev) => vsechny.filter((x) => x.name === nazev)),
    },
    ...n.items,
  ];
  const { otevreny, konec, vyska, zaviraSe, prepni, zavri, zavriHned, mrizkaRef, nadpisRef } = useRozbaleni({
    parametr: "ai",
    kotva: "ai-hub",
    klice: kategorie.map((k) => k.icon),
  });
  const otevrena = kategorie.find((k) => k.icon === otevreny);

  return (
    <div className={podVystupy ? "mt-14 border-t border-black/[0.08] pt-10 dark:border-white/10" : "mt-8"}>
      {podVystupy && (
        <h3 className="mb-6 font-display text-xl font-semibold tracking-podnadpis text-zinc-900 dark:text-zinc-50">
          {n.heading}
        </h3>
      )}

      {/* Mlhovina pod dlaždicemi: matné sklo potřebuje, co rozmazat. */}
      <div className="relative isolate">
        <Mlhovina varianta={3} className="-left-[12%] -top-[130px] h-[800px] w-[125%]" />
        <ul ref={mrizkaRef} className={`grid gap-4 sm:grid-cols-2 lg:grid-cols-3 ${otevrena ? "" : "auto-rows-fr"}`}>
          {kategorie.map((k, i) => {
            const Ikona = IKONY[k.icon];
            const jeOtevrena = k.icon === otevreny;
            return (
              <Fragment key={k.icon}>
                <Reveal as="li" delay={0.05 * i} className="flex">
                  <button
                    type="button"
                    onClick={() => prepni(k.icon)}
                    data-ai={k.icon}
                    aria-expanded={jeOtevrena}
                    style={vyska ? { minHeight: vyska } : undefined}
                    className={`povrch dlazdice group flex w-full flex-col rounded-karta p-5 text-left transition hover:-translate-y-0.5 hover:shadow-lg hover:shadow-accent-600/15 active:scale-[0.99] active:duration-100 ${jeOtevrena ? "outline outline-2 outline-offset-2 outline-accent-500" : ""}`}
                  >
                    <span className="flex items-center gap-3">
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-ovladac bg-black/[0.04] text-accent-700 dark:bg-white/5 dark:text-accent-300">
                        <Ikona className="h-5 w-5" />
                      </span>
                      <span className="font-display text-lg font-semibold leading-snug tracking-podnadpis text-zinc-900 dark:text-white">
                        {k.kategorie}
                      </span>
                    </span>
                    <span className="mt-3 block text-sm leading-relaxed text-zinc-600 dark:text-zinc-300">
                      {sazba(k.what, lang)}
                    </span>
                    {/* Jména nástrojů rovnou na dlaždici: kdo hledá Copilot,
                        nemusí hádat, za kterou se schovává. */}
                    <span className="mt-auto block pt-3 text-xs font-medium leading-relaxed text-accent-800 dark:text-accent-300">
                      {k.tools.map((x) => x.name.replace(/ – .*/, "")).join("\u00a0· ")}
                    </span>
                  </button>
                </Reveal>
                {otevrena && i === konec && (
                  <RozbalenyRadek
                    key={otevrena.icon}
                    onZavrit={zavri}
                    zavira={zaviraSe}
                    onZavreno={zavriHned}
                    zavritPopis={n.zavrit}
                  >
                    <DetailKategorie kategorie={otevrena} nadpisRef={nadpisRef} />
                  </RozbalenyRadek>
                )}
              </Fragment>
            );
          })}
        </ul>
      </div>

      <p className="mt-8 flex items-start gap-2 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
        <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />
        <a
          href={n.creditUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="underline decoration-dotted underline-offset-2 transition hover:text-accent-700 dark:hover:text-accent-300"
        >
          {n.credit}
        </a>
      </p>
    </div>
  );
}

/** Obsah otevřené kategorie: název a karty nástrojů. */
function DetailKategorie({
  kategorie,
  nadpisRef,
}: {
  kategorie: Kategorie;
  nadpisRef: RefObject<HTMLHeadingElement | null>;
}) {
  const { tr, lang } = useLang();
  return (
    <>
      {/* Odsazení vpravo: v rohu panelu je křížek Zavřít. `tabIndex={-1}`:
          sem skočí fokus po otevření. */}
      <h3
        ref={nadpisRef}
        tabIndex={-1}
        className="pr-10 font-display text-xl font-semibold tracking-podnadpis text-zinc-900 dark:text-white"
      >
        {kategorie.kategorie}
      </h3>
      {/* `items-start`, ne `stretch`: rozbalená karta nemá natáhnout sousední
          do prázdných krabic. */}
      <ul className="mt-4 grid items-start gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {kategorie.tools.map((x) => (
          <li key={x.name} data-nastroj={x.name} className="flex rounded-karta">
            <KartaNastroje
              nastroj={x}
              labelNavod={tr.nastroje.labelNavod}
              labelPouziti={tr.nastroje.labelPouziti}
              lang={lang}
            />
          </li>
        ))}
      </ul>
    </>
  );
}

type Texty = ReturnType<typeof useLang>["tr"]["aihub"];

function Karta({ v, a }: { v: Vystup; a: Texty }) {
  return (
    <li className="povrch dlazdice rounded-karta p-5">
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <h3 className="text-lg font-semibold text-zinc-900 dark:text-white">
          {v.nazev}
        </h3>
        {/* Vyplatilo se, nebo ne. Neúspěch je plnohodnotný záznam Hubu, ale
            nesmí vypadat jako doporučení – proto barva, ne jen slovo. */}
        <span
          className={
            v.vysledek === "vyplatilo"
              ? "rounded-stitek bg-accent-500/15 px-2 py-0.5 text-xs font-bold uppercase tracking-wide text-accent-700 dark:text-accent-300"
              : "rounded-stitek bg-amber-500/15 px-2 py-0.5 text-xs font-bold uppercase tracking-wide text-amber-700 dark:text-amber-300"
          }
        >
          {v.vysledek === "vyplatilo"
            ? a.vysledekVyplatilo
            : a.vysledekNevyplatilo}
        </span>
        {/* Milník jen tehdy, když opravdu je – prázdný štítek by lhal. */}
        {v.milnik && (
          <span className="rounded-stitek bg-accent-500/15 px-2 py-0.5 text-xs font-bold uppercase tracking-wide text-accent-700 dark:text-accent-300">
            {v.milnik}
          </span>
        )}
      </div>

      {/* Označení, autor a zařazení. Škola a role jsou jednou pod seznamem,
          ne u každé karty – na třiceti kartách by se to četlo jako výplň. */}
      <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
        {OZNACENI_VYSTUPU} · {v.autor} · {v.predmet} · {v.cilovaSkupina}
      </p>

      <dl className="mt-4 grid gap-4 sm:grid-cols-2">
        <Pole popisek={a.labelCil} text={v.cil} />
        <Pole popisek={a.labelNastroj} text={v.nastroj} />
        <Pole popisek={a.labelOvereni} text={v.overeni} />
        <Pole popisek={a.labelUspora} text={v.uspora} />
        <Pole popisek={a.labelReflexe} text={v.reflexe} />
      </dl>

      <div className="mt-4">
        <Pole popisek={a.labelDoporuceni} text={v.doporuceni} />
      </div>

      {v.prilohy.length > 0 && (
        <div className="mt-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-zinc-600 dark:text-zinc-400">
            {a.labelPrilohy}
          </p>
          <ul className="mt-2 flex flex-wrap gap-2">
            {v.prilohy.map((p) => (
              <li key={p.soubor}>
                <a
                  href={`${v.href}/${encodeURIComponent(p.soubor)}`}
                  download
                  className="inline-flex items-center rounded-full bg-accent-500/10 px-3 py-1 text-sm font-medium text-accent-700 transition hover:bg-accent-500/20 dark:text-accent-300"
                >
                  {p.nazev}
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}

      <p className="mt-4 text-xs text-zinc-600 dark:text-zinc-400">
        {v.publikovano}
      </p>
    </li>
  );
}

export function AiHub({ vystupy }: { vystupy: Vystup[] }) {
  const { tr, lang } = useLang();
  const a = tr.aihub;

  return (
    <section id="ai-hub" className="sekce">
      <div className="container-page">
        {/* Text vlevo, hvězdičky vpravo. Vpravo od úvodního odstavce (`max-w-2xl`)
            je jediné místo, které v sekci zeje prázdnotou, a souhvězdí je nízké,
            takže k výšce řady nepřidá nic — na tom padl jeho předchůdce.
            Ukazuje se i s výstupy: není to výplň prázdné sekce, ale navázání
            na hvězdičku, kterou má AI Hub v menu. */}
        <div className="lg:flex lg:items-start lg:justify-between lg:gap-10">
          <SectionHeader
            no="03"
            kicker={a.kicker}
            intro={sazba(a.intro, lang)}
            heading={
              <>
                {a.heading}
                {/* Stejně jako u sekce s nástroji do ostatních předmětů:
                    „nová sekce" se čte jako živá, mlčení jako zanedbaná. */}
                <span className="glass-accent ml-3 inline-block whitespace-nowrap rounded-full px-3 py-1 align-middle font-sans text-xs font-semibold uppercase tracking-wide text-accent-700 dark:text-accent-300">
                  {a.badge}
                </span>
              </>
            }
          />
          <AiHubSouhvezdi />
        </div>

        {/* Bez výstupů se nic nevypisuje a sekce pokračuje rovnou nástroji.
            Dřív tu byl prázdný stav („Ověřené postupy tu zatím nejsou…"), ale
            spolu s nadpisem a poznámkou u nástrojů to byly TŘI omluvy za sebou,
            než se čtenář dostal k něčemu použitelnému. Slib o tom, co se sem
            dostane, nese `intro`; ten platí s výstupy i bez nich. */}
        {vystupy.length > 0 && (
          <>
            <p className="mt-6 text-sm font-medium text-zinc-700 dark:text-zinc-300">
              {vystupy.length} {pocetSlovy(vystupy.length, a)}
            </p>

            {/* Dělení podle fáze učitelovy práce. Prázdná fáze se vynechá –
                nadpis nad prázdnem vypadá jako chyba. */}
            {FAZE.map((f) => {
              const skupina = vystupy.filter((v) => v.faze === f);
              if (skupina.length === 0) return null;
              return (
                <div key={f} className="mt-8">
                  <h3 className="text-sm font-semibold uppercase tracking-wide text-accent-700 dark:text-accent-300">
                    {nazevFaze(f, a)}
                  </h3>
                  <ul className="mt-3 grid gap-4">
                    {skupina.map((v) => (
                      <Karta key={v.id} v={v} a={a} />
                    ))}
                  </ul>
                </div>
              );
            })}
          </>
        )}

        <Nastroje podVystupy={vystupy.length > 0} />

        <p className="mt-10 max-w-[46rem] text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
          {sazba(a.licenceNote, lang)}
        </p>

        {/* Bez tohohle řetěz šipek u této sekce končil a další se přeskočila. */}
        <SectionJump href="#poradenstvi" label={tr.poradenstvi.kicker} />
      </div>
    </section>
  );
}

/**
 * Karta nástroje v AI Hubu.
 *
 * Nahoře jen název a jedna věta, proč právě tenhle nástroj – podle toho se
 * učitel rozhodne, jestli ho to zajímá. „Jak začít", „K čemu to použiješ"
 * a poznámka o účtu jsou pod šipkou. Dřív byly všechny rozepsané najednou
 * a stránka byla hradba textu, ve které se tři karty vedle sebe slévaly.
 *
 * Odkazem je NÁZEV, ne celá karta. Celá karta odkazem být nemůže, protože
 * by tlačítko se šipkou uvnitř odkazu při kliknutí zároveň otevřelo web.
 */
function KartaNastroje({
  nastroj,
  labelNavod,
  labelPouziti,
  lang,
}: {
  nastroj: Nastroj;
  labelNavod: string;
  labelPouziti: string;
  lang: Parameters<typeof sazba>[1];
}) {
  const [otevrena, nastavOtevrenou] = useState(false);
  useZabalit(() => nastavOtevrenou(false));
  const idPodrobnosti = `nastroj-${nastroj.name.replace(/\W+/g, "-").toLowerCase()}`;

  return (
    <div className="povrch flex w-full flex-col rounded-karta p-5">
      <a
        href={nastroj.url}
        target="_blank"
        rel="noopener noreferrer"
        className="group flex items-start justify-between gap-2"
      >
        <span className="font-display text-base font-semibold tracking-podnadpis text-zinc-900 transition group-hover:text-accent-700 dark:text-zinc-50 dark:group-hover:text-accent-300">
          {nastroj.name}
        </span>
        <ExternalLink className="mt-0.5 h-3.5 w-3.5 shrink-0 text-zinc-400 transition group-hover:text-accent-700 dark:group-hover:text-accent-300" />
      </a>
      {/* Stejná výška karet (Karel 3. 11. 2026): popisky jsou psané na stejnou
          délku a tady mají stejně řádků podle šířky sloupce. Roztáhnout to přes
          mřížku nejde, rozbalení jedné karty by natáhlo sousední. */}
      <p
        className={`mt-2 min-h-[4.875em] text-sm leading-relaxed text-zinc-600 sm:min-h-[6.5em] md:min-h-[4.875em] xl:min-h-[4.875em] dark:text-zinc-400 ${
          // Anglické popisky mají na šířce 1024 o řádek víc.
          lang === "en" ? "lg:min-h-[8.125em]" : "lg:min-h-[6.5em]"
        }`}
      >
        {sazba(nastroj.why, lang)}
      </p>

      {/* Jazyk a účet jsou vidět hned, ne až po rozkliknutí: podle nich se
          učitel rozhoduje dřív než podle popisu. */}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
        <button
          type="button"
          onClick={() => nastavOtevrenou((o) => !o)}
          aria-expanded={otevrena}
          aria-controls={idPodrobnosti}
          className="flex shrink-0 items-center gap-1.5 rounded-ovladac text-[0.7rem] font-semibold uppercase tracking-wide text-accent-700 transition hover:text-accent-800 dark:text-accent-300 dark:hover:text-accent-200"
        >
          {labelNavod}
          <ChevronDown
            className={`h-3.5 w-3.5 transition-transform duration-200 ${otevrena ? "rotate-180" : ""}`}
            aria-hidden="true"
          />
        </button>
        <span className="text-xs text-zinc-600 dark:text-zinc-400">{nastroj.stitky}</span>
      </div>

      {otevrena && (
        <div id={idPodrobnosti} className="mt-3">
          <div className="rounded-ovladac bg-black/[0.03] p-3 dark:bg-white/[0.04]">
            <p className="text-sm leading-relaxed text-zinc-700 dark:text-zinc-300">
              {sazba(nastroj.navod, lang)}
            </p>
            <p className="mt-3 text-[0.65rem] font-semibold uppercase tracking-wide text-accent-700 dark:text-accent-300">
              {labelPouziti}
            </p>
            <p className="mt-1 text-sm leading-relaxed text-zinc-700 dark:text-zinc-300">
              {sazba(nastroj.pouziti, lang)}
            </p>
          </div>
          <p className="mt-3 text-xs leading-relaxed text-zinc-500 dark:text-zinc-400">
            {sazba(nastroj.note, lang)}{" "}
            <span className="whitespace-nowrap">· {overenoText(nastroj.overeno, lang)}</span>
          </p>
        </div>
      )}
    </div>
  );
}
