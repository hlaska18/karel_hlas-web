/** Čísla do plánů hodin ALGOLABu a NETLABu, spočítaná stejným kódem, jaký běží v hodinách. Vypíše JSON. */
import { binarniKroky, binarniNejvic, cilNeserazene, linearniPocet, NESERAZENA, POKUS_INDEX, SKLAD } from "@/lib/algolab/vyhledavani";
import { bubblePorovnani, inverze, KARTY, mergeNejvic, mergeSort } from "@/lib/algolab/razeni";
import { cenaCesty, HALA, hladovaCesta, nejlepsiCesta, pocetCest } from "@/lib/algolab/mrizka";
import { KAPACITA, optimalniPlan, pocetBunek, pocetKombinaci, pravidloNejvynosnejsi, pravidloZaHodinu, spoctiTabulku, vsechnaOptima, ZAKAZKY } from "@/lib/algolab/batoh";
import { delkaTrasy, dvaOpt, MISTA, nejblizsiSoused, nejkratsiTrasa, pocetTras } from "@/lib/algolab/trasy";
import { bezCesty, CESTY, cestaDo, CIL, dijkstra, HALY, kritickaCesta, nazevCesty, nejlepsiZalohy, porovnejZalohy, simuluj, START, DNU } from "@/lib/algolab/grafy";
import { OTAZKY_ODHADU, ULOHY } from "@/lib/algolab/laborator";
import { BODY, RUBRIKA, STRATEGIE } from "@/lib/algolab/zaverecne";
import { UKOLY_SIT, SKUPINY_SIT } from "@/lib/dilna/ukoly";
import { DOMACI_WEBY, ROUTER } from "@/lib/win/sit";
import { FAZE_LEKCE } from "@/lib/algolab/lekce";

const tab = spoctiTabulku(ZAKAZKY, KAPACITA);
const D = dijkstra(HALY, CESTY, START);
const sim = simuluj(HALY, CESTY, 10, 2026);
const zalohy = nejlepsiZalohy(porovnejZalohy(HALY, CESTY, 10, 2026));
const soused = nejblizsiSoused(MISTA).trasa;
const opt = dvaOpt(MISTA, soused);
const kr = kritickaCesta(HALY, CESTY);

console.log(
  JSON.stringify(
    {
      faze: FAZE_LEKCE,
      h1: {
        krabic: SKLAD.length, hledany: SKLAD[POKUS_INDEX], pozice: linearniPocet(SKLAD, SKLAD[POKUS_INDEX]),
        kroky: binarniKroky(SKLAD, SKLAD[POKUS_INDEX]).map((k) => k.hodnota), nejvic: binarniNejvic(SKLAD.length),
        volby: [9, 0, 22, 15].map((i) => ({ dil: SKLAD[i], kroku: binarniKroky(SKLAD, SKLAD[i]).length })),
        miliarda: binarniNejvic(1e9), milion: binarniNejvic(1e6), neserazeny: cilNeserazene(), neserazenych: NESERAZENA.length,
      },
      h2: {
        karty: KARTY, vymen: inverze(KARTY), bubble: bubblePorovnani(KARTY.length), mergeNejvic: mergeNejvic(KARTY.length),
        merge: mergeSort(KARTY).slevani.reduce((s, x) => s + x.porovnani, 0), slevani: mergeSort(KARTY).slevani.length,
        tisic: [bubblePorovnani(1000), mergeNejvic(1000)],
      },
      h3: { cest: pocetCest(HALA.length, HALA.length), nejlepsi: cenaCesty(HALA, nejlepsiCesta(HALA)), hladova: cenaCesty(HALA, hladovaCesta(HALA)), bunek: HALA.length ** 2 },
      h4: {
        zakazky: ZAKAZKY, kapacita: KAPACITA, optimum: optimalniPlan(ZAKAZKY, KAPACITA), a: pravidloNejvynosnejsi(ZAKAZKY, KAPACITA).prinos, b: pravidloZaHodinu(ZAKAZKY, KAPACITA).prinos,
        kombinaci: pocetKombinaci(5), bunek: pocetBunek(5, KAPACITA),
        otazky: [[2, 5], [3, 7], [4, 10], [5, 6], [5, 10]].map(([r, s]) => `${ZAKAZKY[r - 1].nazev} ${s} h = ${tab[r][s]}`),
        devet: [optimalniPlan(ZAKAZKY, 9), pravidloNejvynosnejsi(ZAKAZKY, 9).prinos, pravidloZaHodinu(ZAKAZKY, 9).prinos],
        kapacity: Array.from({ length: 20 }, (_, i) => i + 1).map((k) => [k, optimalniPlan(ZAKAZKY, k).prinos, pravidloNejvynosnejsi(ZAKAZKY, k).prinos, pravidloZaHodinu(ZAKAZKY, k).prinos]),
        ukol4: (() => {
          const z = ZAKAZKY.map((x) => (x.nazev === "Šrouby" ? { ...x, prinos: 3 } : x));
          return [optimalniPlan(z, 5).prinos, pravidloZaHodinu(z, 5).prinos];
        })(),
        drzaky: [12, 13].map((p) => vsechnaOptima(ZAKAZKY.map((z) => (z.nazev === "Držáky" ? { ...z, prinos: p } : z)), KAPACITA).length),
      },
      h5: { zakazniku: MISTA.length - 1, soused: delkaTrasy(MISTA, soused), opt: delkaTrasy(MISTA, opt[opt.length - 1].po), vymen: opt.length, nejkratsi: nejkratsiTrasa(MISTA).delka, tras: pocetTras(MISTA.length - 1), let20: pocetTras(20) / 1e9 / (365.25 * 86400) },
      h6: {
        dnu: DNU, cesta: cestaDo(D.predchozi, CIL).map((i) => HALY[i].nazev), cas: D.casy[CIL], poradi: D.kroky.map((k) => `${HALY[k.uzavrena].nazev} ${k.cas}`),
        kriticka: nazevCesty(HALY, CESTY[kr.hrana]), kritickyCas: bezCesty(HALY, CESTY, kr.hrana), bezZdrzeni: sim.bezZdrzeni, nedojelo: sim.nedojelo, zalohy: zalohy.map((i) => nazevCesty(HALY, CESTY[i])),
      },
      h7: { ulohy: ULOHY.map((u) => ({ nazev: u.nazev, a: u.postupA, b: u.postupB, limitA: u.limitA, limitB: u.limitB, navrhy: u.navrhy })), odhady: OTAZKY_ODHADU },
      netlab: { zakazek: UKOLY_SIT.length, skupiny: SKUPINY_SIT.map((s) => [s, UKOLY_SIT.filter((u) => u.skupina === s).length]), router: ROUTER, skola: DOMACI_WEBY["skola.example"] },
      h8: { body: BODY, rubrika: RUBRIKA, strategie: STRATEGIE },
    },
    null,
    1,
  ),
);
