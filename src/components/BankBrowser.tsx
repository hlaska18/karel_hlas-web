"use client";

import { Mlhovina } from "@/components/Mlhovina";
import { Fragment, useCallback, useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from "react";
import { animovatPanel, konecRadku } from "@/lib/otevirani";
import { RozbalenyRadek } from "@/components/RozbalenyRadek";
import { useZabalit } from "@/lib/zabalit";
import {
  Download,
  GraduationCap,
  Users,
  Eye,
  ExternalLink,
  ArrowRight,
  FileSpreadsheet,
  FileText,
  FileCode2,
  FileArchive,
  Presentation,
  ImageIcon,
  ShieldCheck,
  Sparkles,
  Folder,
  FolderOpen,
  BarChart3,
  Database,
  Laptop,
  Files,
  ChevronDown,
  Link2,
  Check,
  Play,
  Info,
  Globe,
} from "lucide-react";
import type { Lang } from "@/lib/content";
import { NAHLED_STR, canPreview } from "@/lib/nahled";
import type { BankItem } from "@/lib/materials";
import { zaznamenejStazeni } from "@/lib/mereni";
import {
  SLOZKY_NA_KONEC,
  countBreakdown,
  countLinks,
  countMaterials,
  fmtSize,
  tileSubtitle,
  toolLabel,
} from "@/lib/bankLabels";
import { ToolGlassIcon, hasToolGlassIcon } from "@/components/ToolGlassIcon";
import {
  LESSON_CONFIG,
  isStudentSlot,
  isTeacherSlot,
  korenSlozky,
  norm,
  type Dlazdice,
  type LessonConfig,
} from "@/lib/lekceBanky";
import { PreviewModal } from "@/components/bank/Nahled";
import { omezitPohyb } from "@/lib/pohyb";
import { sestavNavrhy, shodaSlova, slovaDotazu, vyhledej, zacatekSlova, type Navrh } from "@/lib/hledaniBanky";
import { JindeNaWebu } from "@/components/bank/JindeNaWebu";
import { PoleHledani } from "@/components/bank/PoleHledani";
import { najdiJinde, sestavJinde } from "@/lib/jindeNaWebu";
import { useLang } from "@/lib/i18n";
import { zamerPanel } from "@/lib/useRozbaleni";

/** Rozhraní UI textů banky (CZ/EN). */
const STR: Record<
  Lang,
  {
    searchPlaceholder: string;
    /** Nic v bance, ale něco jinde na stránce (předměty, AI Hub…). */
    jenJinde: (n: number) => string;
    zavrit: string;
    searchResults: string;
    empty: string;
    nacitam: string;
    chybaNacteni: string;
    znovu: string;
    teacherBadge: string;
    studentBadge: string;
    lesson: string;
    shareLesson: string;
    expandLesson: string;
    collapseLesson: string;
    teacherFolder: string;
    studentFolder: string;
    expandFolder: string;
    collapseFolder: string;
    sourceBadge: string;
    toolBadge: string;
    ukazkyNote: (pocet: number) => string;
    openTool: string;
    sourceNote: string;
    sourceNoteOffline: string;
    openSource: string;
    openCanva: string;
  }
> = {
  cs: {
    jenJinde: (n) => `${n} jinde na stránce`,
    searchPlaceholder: "Hledat materiály, předměty i nástroje…",
    zavrit: "Zavřít téma",
    searchResults: "Výsledky hledání: ",
    empty: "Nic neodpovídá. Zkus jiné slovo nebo se vrať na témata.",
    nacitam: "Načítám materiály…",
    chybaNacteni: "Materiály se nepodařilo načíst. Zkontroluj připojení k internetu.",
    znovu: "Zkusit znovu",
    teacherBadge: "učitelé",
    studentBadge: "žáci",
    lesson: "Lekce",
    shareLesson: "Sdílet odkaz na lekci",
    expandLesson: "Rozbalit lekci",
    collapseLesson: "Sbalit lekci",
    teacherFolder: "Pro učitele",
    studentFolder: "Pro žáky",
    expandFolder: "Otevřít složku",
    collapseFolder: "Zavřít složku",
    sourceBadge: "zdroj",
    toolBadge: "web",
    openTool: "Spustit",
    ukazkyNote: (p) =>
      `Ukázky do výkladu – ${p} ${p === 1 ? "soubor" : p < 5 ? "soubory" : "souborů"} k porovnání`,
    sourceNote: "Převzatý materiál – otevři u původního zdroje",
    sourceNoteOffline: "Materiál třetí strany – zde není ke stažení",
    openSource: "Otevřít u zdroje",
    openCanva: "Otevřít jako šablonu v Canvě (vlastní kopie)",
  },
  en: {
    jenJinde: (n) => `${n} elsewhere on this page`,
    searchPlaceholder: "Search materials, subjects and tools…",
    zavrit: "Close topic",
    searchResults: "Search results: ",
    empty: "Nothing matches. Try another word or go back to topics.",
    nacitam: "Loading materials…",
    chybaNacteni: "The materials could not be loaded. Check your internet connection.",
    znovu: "Try again",
    teacherBadge: "teachers",
    studentBadge: "students",
    lesson: "Lesson",
    shareLesson: "Share lesson link",
    expandLesson: "Expand lesson",
    collapseLesson: "Collapse lesson",
    teacherFolder: "For teachers",
    studentFolder: "For students",
    expandFolder: "Open folder",
    collapseFolder: "Close folder",
    sourceBadge: "source",
    toolBadge: "web",
    openTool: "Open",
    ukazkyNote: (p) =>
      `Examples for the lesson – ${p} file${p === 1 ? "" : "s"} to compare`,
    sourceNote: "Third-party material – open at the original source",
    sourceNoteOffline: "Third-party material – not available here",
    openSource: "Open at source",
    openCanva: "Open as a template in Canva (your own copy)",
  },
};

/**
 * Poznámka k celému tématu – krátká věta pod počtem materiálů.
 *
 * Je v kódu, ne v souboru na disku, schválně: neříká nic o souborech, ale
 * o STAVU tématu („tohle je nové a ještě se to hýbe"). Až se ustálí, řádek
 * se smaže a nic po něm nezbyde.
 */
const TOOL_POZNAMKA: Record<string, Record<Lang, string>> = {
  "Operační systémy": {
    cs:
      "Virtuální počítače jsou tu nové a pořád se dolaďují – když něco nefunguje, jak má, dej vědět. " +
      "Windows jsou na práci se soubory od základu, macOS navazuje a ukazuje jen to, čím se od nich liší. " +
      "Vlastní pracovní listy k nim nejsou. V Digitální gramotnosti na ně odkazují hodiny 1 (Operační systém) " +
      "a 6 (Příkazový řádek): Windows jako náhrada, když není po ruce školní počítač, Mac jako bonus pro rychlíky.",
    en:
      "The virtual computers are new here and still being polished – tell me if something misbehaves. " +
      "Windows covers working with files from the ground up; macOS follows on and shows only what differs. " +
      "They have no worksheets of their own. Under Digital literacy, lessons 1 (Operating system) and 6 " +
      "(Command line) point to them: Windows as a stand-in when no school computer is at hand, the Mac as a bonus for fast finishers.",
  },
};

/**
 * Témata s interaktivním nástrojem na webu – odkaz se ukáže po otevření
 * dlaždice. Popisek je u nástroje, ne ve sdíleném slovníku: dokud tu byl jeden
 * (kurz SQL), stačily dva řetězce v STR, ale u druhého by pruh nad virtuálními
 * Windows sliboval kurz SQL.
 *
 * Anglická verze u simulátorů přiznává, že nástroj je česky – návštěvník to
 * má vědět předem, ne až po kliknutí. Kurz SQL má od září 2026 anglický
 * program i lekce (`?z=en`), česká zůstávají jen data – to popisek říká taky.
 */
type Interaktivni = {
  cesta: string;
  /** Krátký název do nabídky našeptávače (Karel 15. 12. 2026: pruh pod nabídkou nebyl vidět). */
  nazev: Record<Lang, string>;
  popis: Record<Lang, string>;
  cta: Record<Lang, string>;
  /** Cizí web (celá adresa): otevře se v nové kartě a bez `?z=en`. */
  cizi?: boolean;
  /** Slova navíc pro hledání (i skloňované tvary – hledání je podle podřetězce). */
  hledej?: string;
};

// Karel 8. 12. 2026: NETLAB se má ukázat i na „síť“ a podobně.
const HLEDEJ_SIT =
  "síť sítě síti sítí sítím sítích sítěmi síťový síťová síťové počítačová síť počítačové sítě " +
  "LAN Wi-Fi wifi router routery switch přepínač kabel kabely IP adresa DNS DHCP internet paket pakety " +
  "network networks networking cable packet";

const TOOL_INTERACTIVE: Record<string, Interaktivni | Interaktivni[]> = {
  Databáze: {
    cesta: "/sql",
    nazev: { cs: "DBLAB – kurz SQL", en: "DBLAB – SQL course" },
    popis: {
      cs: "DBLAB: interaktivní kurz SQL ve virtuálním programu DB Browser. Přímo v prohlížeči, nic se neinstaluje.",
      en: "DBLAB: an interactive SQL course inside a virtual DB Browser – right in your browser, nothing to install. The program and the lessons are in English; the practice data stay in Czech, with a glossary.",
    },
    cta: { cs: "Otevřít DBLAB", en: "Open DBLAB" },
    hledej:
      "SQL databáze databázi databází dotaz dotazy SELECT tabulka tabulky DB Browser SQLite " +
      "database databases query queries table",
  },
  "Digitální gramotnost": [
    // Karel 8. 12. 2026: nejdřív postav (stavebnice), pak oprav (NETLAB). Popis
    // začíná slovesem, ať učitel hned pozná účel, a končí tím, jak žák odevzdá.
    // Jsou to samostatné jednotky – navzájem na sebe ani na hodiny neodkazují.
    // Stavebnice je cizí web; autora potvrzuje jeho osobní web zdenekstasta.cz
    // (Projekty). Popis podle stránky: 15 úloh, export do PDF k odevzdání v Teams.
    {
      cesta: "https://site.zdenekstasta.cz/",
      nazev: { cs: "Síťová stavebnice", en: "Network building kit" },
      cizi: true,
      popis: {
        cs: "Postav síť: v Síťové stavebnici Zdeňka Šťasty propojíš počítače, switch a router kabely a sleduješ, kudy jdou pakety. 15 úloh se kontroluje samo, odevzdává se PDF (třeba do Teams).",
        en: "Build a network: in Zdeněk Šťasta's Network building kit you connect computers, a switch and a router with cables and watch where the packets go. 15 tasks check themselves; you hand in a PDF (e.g. in Teams). Also in English.",
      },
      cta: { cs: "Otevřít stavebnici", en: "Open the kit" },
      hledej: `${HLEDEJ_SIT} topologie simulace`,
    },
    {
      cesta: "/sitova-dilna",
      nazev: { cs: "NETLAB – síťová dílna", en: "NETLAB – network workshop" },
      popis: {
        cs: "Oprav síť: v NETLABu, síťové dílně, zjistíš, proč doma nejde internet, zapojíš nový router a vyženeš cizí zařízení z Wi-Fi. Odevzdává se kód postupu, učitel ho vloží do Přehledu třídy. Přímo v prohlížeči, nic se neinstaluje.",
        en: "Fix a network: in NETLAB, a network workshop, you find out why the internet is down at home, plug in a new router and kick a stranger off the Wi-Fi. You hand in a progress code that the teacher pastes into the class overview. Right in your browser, nothing to install. The workshop is in Czech.",
      },
      cta: { cs: "Otevřít dílnu", en: "Open the workshop" },
      hledej: `${HLEDEJ_SIT} porucha poruchy ping ipconfig nslookup tracert dílna`,
    },
  ],
  "Internet a bezpečnost": {
    cesta: "/sitova-dilna",
    nazev: { cs: "NETLAB – síťová dílna", en: "NETLAB – network workshop" },
    popis: {
      cs: "Zabezpeč domácí Wi-Fi v NETLABu: heslo, WPS, síť pro hosty a cizí zařízení. Odevzdává se kód postupu, učitel ho vloží do Přehledu třídy.",
      en: "Secure a home Wi-Fi in NETLAB: password, WPS, guest network and a stranger's device. You hand in a progress code that the teacher pastes into the class overview. The workshop is in Czech.",
    },
    cta: { cs: "Otevřít dílnu", en: "Open the workshop" },
    hledej: `${HLEDEJ_SIT} heslo WPS zabezpečení`,
  },
  // Klíč „Python“ je dlaždice Programování. Do 30. 12. 2026 byl ALGOLAB jen
  // v úvodu: v tématu chyběl a hledání „algoritmy“ ho nenašlo.
  Python: {
    cesta: "/algolab",
    nazev: { cs: "ALGOLAB – algoritmická dílna", en: "ALGOLAB – algorithm workshop" },
    popis: {
      cs: "Porovnej algoritmy: v ALGOLABu žák vyhledává, řadí, plánuje výrobu a hledá trasy, nejdřív sám a pak krok za krokem s algoritmem. Osm hodin, na známku je až poslední. Přímo v prohlížeči, nic se neinstaluje.",
      en: "Compare algorithms: in ALGOLAB pupils search, sort, plan production and find the best path, first on their own and then step by step with an algorithm. Eight lessons, only the last one is graded. Right in your browser, nothing to install. The workshop is in Czech.",
    },
    cta: { cs: "Otevřít ALGOLAB", en: "Open ALGOLAB" },
    hledej:
      "algoritmus algoritmy algoritmů algoritmizace programování vyhledávání lineární binární řazení třídění " +
      "Bubble Sort Merge Sort rekurze rozděl a panuj dynamické heuristika heuristiky graf grafy Dijkstra " +
      "batoh obchodní cestující složitost efektivita simulace " +
      "algorithm algorithms searching binary sorting recursion dynamic programming heuristics graphs knapsack complexity",
  },
  // Operační systémy tu schválně NEJSOU. Pruhů může být víc (pole), ale
  // Windows i macOS stojí hned pod nimi ve výpisu, každý s vlastním popisem,
  // co v něm žák najde – pruh by je jen zopakoval.
};

/**
 * Pruhy, které odpovídají hledání. Nejsou mezi materiály (`items`), takže by je
 * hledání jinak nenašlo (externí kontrola 8. 12. 2026: „Síťová stavebnice“).
 * Stejný cíl jen jednou – NETLAB má pruh ve dvou tématech.
 */
export function pruhyProHledani(needle: string): Interaktivni[] {
  // Každé slovo hledání musí být začátkem některého slova pruhu („sít“ najde
  // „sitova“, ale „word“ nenajde „password“). Víceslovné hledání musí sedět celé.
  // Koncovka se toleruje jako u materiálů a hledá se i v názvu: „síťová
  // stavebnice“ dřív nenašla nic, v popisu je jen „stavebnici“ (kontrola 18. 12. 2026).
  const slova = slovaDotazu(needle);
  if (slova.length === 0) return [];
  const nalezene: { n: Interaktivni; shoda: number }[] = [];
  for (const n of Object.values(TOOL_INTERACTIVE).flat()) {
    const text = stripDia([n.nazev.cs, n.nazev.en, n.popis.cs, n.popis.en, n.cta.cs, n.cta.en, n.hledej ?? ""].join(" "));
    const slovaPruhu = text.split(/[^a-z0-9]+/);
    // I přes související pojmy (src/lib/souvisejiciPojmy.ts): „databáze“ najde DBLAB.
    const shoda = Math.min(...slova.map((w) => shodaSlova(w, slovaPruhu, zacatekSlova)));
    if (shoda > 0 && !nalezene.some((x) => x.n.cesta === n.cesta)) nalezene.push({ n, shoda });
  }
  // Přímá shoda před souvisejícím pojmem („netlab“ → nejdřív NETLAB).
  return nalezene.sort((a, b) => b.shoda - a.shoda).map((x) => x.n);
}

/** Z anglické verze se přidá `?z=en`: kurz SQL se otevře anglicky a odkaz zpět vede na /en. */
function interaktivniOdkaz(cesta: string, lang: Lang): string {
  return lang === "en" ? `${cesta}?z=en` : cesta;
}

/** Vezme lokalizované pole {cs,en} (nebo prázdný řetězec, když chybí). */
function L(field: { cs: string; en: string } | undefined, lang: Lang): string {
  return field ? field[lang] : "";
}

/** Sloučí přípony do přátelské kategorie (odznak typu u řádku). */
function fileType(ext: string, lang: Lang): { key: string; label: string } {
  const cs: Record<string, string> = {
    word: "Word",
    excel: "Excel",
    pdf: "PDF",
    ppt: "Prezentace",
    powerbi: "Power BI",
    code: "Kód",
    zip: "Archiv",
    video: "Video",
    image: "Obrázek",
    access: "Access",
    text: "Text",
  };
  const en: Record<string, string> = {
    word: "Word",
    excel: "Excel",
    pdf: "PDF",
    ppt: "Slides",
    powerbi: "Power BI",
    code: "Code",
    zip: "Archive",
    video: "Video",
    image: "Image",
    access: "Access",
    text: "Text",
  };
  let key = ext || "other";
  if (["docx", "doc", "odt", "rtf"].includes(ext)) key = "word";
  else if (["xlsx", "xls", "xlsm", "csv"].includes(ext)) key = "excel";
  else if (ext === "pdf") key = "pdf";
  else if (["pptx", "ppt", "odp"].includes(ext)) key = "ppt";
  else if (ext === "pbix") key = "powerbi";
  else if (ext === "zip") key = "zip";
  else if (
    [
      "py",
      "ipynb",
      "js",
      "ts",
      "html",
      "css",
      "json",
      "sql",
      "java",
      "c",
      "cpp",
    ].includes(ext)
  )
    key = "code";
  else if (["mp4", "mov", "webm", "m4v", "avi"].includes(ext)) key = "video";
  else if (["png", "jpg", "jpeg", "gif", "svg"].includes(ext)) key = "image";
  else if (ext === "accdb") key = "access";
  else if (ext === "txt") key = "text";
  const table = lang === "en" ? en : cs;
  return {
    key,
    label:
      table[key] ?? (ext || (lang === "en" ? "file" : "soubor")).toUpperCase(),
  };
}

/** Ikona ke štítku typu souboru (klíč z `fileType`). */
function typeIcon(key: string) {
  switch (key) {
    case "excel":
      return FileSpreadsheet;
    case "ppt":
      return Presentation;
    case "zip":
      return FileArchive;
    case "code":
      return FileCode2;
    case "image":
      return ImageIcon;
    case "powerbi":
      return BarChart3;
    case "access":
      return Database;
    default:
      return FileText;
  }
}

function toolIcon(tool: string) {
  switch (tool) {
    case "Excel":
      return FileSpreadsheet;
    case "Word":
      return FileText;
    case "Python":
      return FileCode2;
    case "Power BI":
      return BarChart3;
    case "Databáze":
      return Database;
    case "Digitální gramotnost":
      return Laptop;
    case "Internet a bezpečnost":
      return ShieldCheck;
    case "Umělá inteligence":
      return Sparkles;
    case "Webovky":
      return Globe;
    default:
      return Files;
  }
}

const stripDia = (s: string) =>
  s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

export function BankBrowser({
  dlazdice,
  lang,
}: {
  /** Dlaždice témat spočítané na serveru (`spocitejDlazdice`). */
  dlazdice: Dlazdice[];
  lang: Lang;
}) {
  const s = STR[lang];

  // Položky banky (~360) nejdou v HTML úvodní stránky – byly z něj největší
  // kus (~300 KB). Prohlížeč si je stáhne zvlášť (`/banka/cs`), jakmile má
  // volnou chvilku, nebo hned, když člověk otevře téma či začne hledat
  // (12. 12. 2026). Jeden soubor na jazyk, stahuje se jednou.
  const [items, setItems] = useState<BankItem[] | null>(null);
  const [chybaNacteni, setChybaNacteni] = useState(false);
  const nacitani = useRef(false);
  const nactiPolozky = useCallback(() => {
    if (nacitani.current) return;
    nacitani.current = true;
    setChybaNacteni(false);
    fetch(`/banka/${lang}`)
      .then((r) => {
        if (!r.ok) throw new Error(String(r.status));
        return r.json() as Promise<BankItem[]>;
      })
      .then((data) => setItems(data))
      .catch(() => {
        nacitani.current = false;
        setChybaNacteni(true);
      });
  }, [lang]);
  useEffect(() => {
    const w = window as Window & {
      requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    if (w.requestIdleCallback) {
      const id = w.requestIdleCallback(nactiPolozky, { timeout: 3000 });
      return () => {
        w.cancelIdleCallback?.(id);
      };
    }
    const casovac = window.setTimeout(nactiPolozky, 1500);
    return () => {
      window.clearTimeout(casovac);
    };
  }, [nactiPolozky]);
  const [q, setQ] = useState("");
  const [tool, setTool] = useState<string | null>(null);
  const [openLesson, setOpenLesson] = useState<number | null>(null);
  const [preview, setPreview] = useState<BankItem | null>(null);

  // Kam přesunout fokus po přepnutí pohledu (Codex 27. 9. 2026). Otevření
  // tématu odstraní dlaždici, na které fokus byl, a návrat odstraní tlačítko
  // Zpět – bez tohohle skončila klávesnice na začátku stránky. Nastavuje se
  // jen z kliknutí, ne při otevření ze sdíleného odkazu.
  const fokusPoZmene = useRef<{ kam: "tema" } | { kam: "dlazdice"; tool: string } | null>(null);
  const pocetRef = useRef<HTMLParagraphElement | null>(null);
  const dlazdiceRef = useRef<HTMLUListElement | null>(null);
  // Otevřené téma se píše i do adresy (?tema=…). Přepínač jazyka adresu
  // předává dál, takže bez tohohle vrátil po sdíleném odkazu původní téma
  // místo toho, které má člověk otevřené. Lekce ze sdíleného odkazu patří
  // jen k původnímu tématu, proto se při změně maže (Codex 27. 9. 2026).
  const zapisTemaDoAdresy = (name: string | null) => {
    try {
      const url = new URL(window.location.href);
      if (name) url.searchParams.set("tema", name);
      else url.searchParams.delete("tema");
      url.searchParams.delete("lekce");
      window.history.replaceState(window.history.state, "", url.pathname + url.search + url.hash);
    } catch {
      /* bez History API zůstane adresa, jak byla */
    }
  };
  // Mřížka zůstává a obsah tématu se rozbalí pod řádkem s dlaždicí
  // (Karel 10. 12. 2026). `konec` = za kterou dlaždicí panel stojí.
  const [konec, setKonec] = useState<number | null>(null);
  // Panel se právě sbaluje; téma se zavře až po animaci (`zavriHned`).
  const [zaviraSe, setZaviraSe] = useState(false);
  const otevriTema = (name: string) => {
    // Druhé kliknutí na otevřenou dlaždici ji zavře.
    if (tool === name) {
      if (!zaviraSe) zpetNaTemata();
      return;
    }
    setZaviraSe(false);
    nactiPolozky();
    fokusPoZmene.current = { kam: "tema" };
    setTool(name);
    zapisTemaDoAdresy(name);
  };
  const zpetNaTemata = () => {
    if (tool && animovatPanel()) setZaviraSe(true);
    else zavriHned();
  };
  const zavriHned = () => {
    setZaviraSe(false);
    if (tool) fokusPoZmene.current = { kam: "dlazdice", tool };
    setTool(null);
    zapisTemaDoAdresy(null);
  };
  // Klik na logo: zpátky na přehled témat. Hledání zůstává – to je
  // rozepsaný text, ne rozbalená složka.
  useZabalit(() => {
    if (tool) zapisTemaDoAdresy(null);
    setTool(null);
    setOpenLesson(null);
  });
  useEffect(() => {
    const cil = fokusPoZmene.current;
    if (!cil) return;
    const dlazdiceTematu = (t: string) =>
      dlazdiceRef.current?.querySelector<HTMLElement>(`[data-tool="${CSS.escape(t)}"]`);
    // Při prvním otevření se panel vykreslí až po `setKonec`; fokus se zahodí
    // teprve, když cíl existuje (stejně jako v `useRozbaleni`).
    const el = cil.kam === "tema" ? pocetRef.current : dlazdiceTematu(cil.tool);
    if (!el) return;
    fokusPoZmene.current = null;
    if (cil.kam === "tema") zamerPanel(el, tool ? dlazdiceTematu(tool) : null);
    else el.focus();
  }, [tool, konec]);

  // Za kterou dlaždici vložit rozbalený obsah (konec řádku). Znovu při změně
  // šířky okna, protože se mění počet sloupců.
  useLayoutEffect(() => {
    if (!tool) return;
    const spocitej = () => {
      const el = dlazdiceRef.current?.querySelector<HTMLElement>(`[data-tool="${CSS.escape(tool)}"]`);
      setKonec(konecRadku(dlazdiceRef.current, el));
    };
    spocitej();
    window.addEventListener("resize", spocitej);
    return () => window.removeEventListener("resize", spocitej);
  }, [tool]);

  // Proklik z homepage dlaždice: ?tema=Excel rovnou otevře obor.
  // Sdílený odkaz na lekci: ...&lekce=5 navíc tu lekci rovnou rozbalí a odscrolluje k ní.
  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const t = params.get("tema");
      if (t && dlazdice.some((d) => d.name === t)) {
        setTool(t);
        nactiPolozky();
      }
      const l = params.get("lekce");
      if (l != null && /^\d+$/.test(l)) setOpenLesson(parseInt(l, 10));
    } catch {
      /* ignore */
    }
  }, [dlazdice, nactiPolozky]);

  // Dlaždice a jejich počty se počítají na serveru (`spocitejDlazdice`).
  const tiles = dlazdice;

  // Simulátory a laby z pruhů (DBLAB, NETLAB, stavebnice) jdou do nabídky
  // nahoru: pruh stojí pod polem a nabídka ho zakryje (Karel 15. 12. 2026,
  // „datab“ na školním PC). Od tří písmen, jinak by „d“ nabídlo hned všechno.
  // Za ně předměty a nástroje odjinud ze stránky („fyzika“, „geogebra“).
  const { tr } = useLang();
  const jinde = useMemo(() => sestavJinde(tr), [tr]);
  const nastrojeHledani = useMemo<Navrh[]>(() => {
    const d = stripDia(q.trim());
    if (d.length < 3) return [];
    return [
      ...pruhyProHledani(d).map((n) => ({
        druh: "nastroj" as const,
        text: n.nazev[lang],
        kde: "",
        pocet: 0,
        odkaz: n.cizi ? n.cesta : interaktivniOdkaz(n.cesta, lang),
        cizi: n.cizi,
      })),
      ...najdiJinde(jinde, d, { jenNazev: true })
        .slice(0, 4)
        .map((j) => ({
          druh: "jinde" as const,
          text: j.nazev,
          kde: j.kde,
          pocet: 0,
          odkaz: j.odkaz,
          jinde: j,
        })),
    ];
  }, [q, lang, jinde]);

  // Návrhy pro našeptávač: témata hned, úlohy, složky a materiály po načtení položek.
  const navrhyHledani = useMemo(
    () =>
      sestavNavrhy(
        items ?? [],
        dlazdice.map((d) => ({
          tool: d.name,
          nazev: toolLabel(d.name, lang),
          pocet: (items ?? []).filter((it) => it.tool === d.name).length,
        })),
        (t) => toolLabel(t, lang),
        lang,
      ),
    [items, dlazdice, lang],
  );

  // Výsledky podle režimu: hledání > vybraná dlaždice > nic.
  // Pozn.: žádný filtr publika (žák/učitel) – u balíčků lekcí by odfiltroval
  // polovinu páru (list + metodika) a rozbil kartu. Publikum je jen informační
  // odznak u řádku (MaterialRow), učitel chce vidět obojí najednou.
  const needle = stripDia(q.trim());
  const results = useMemo(() => {
    let base = items ?? [];
    if (needle) {
      // Po slovech, s tolerancí koncovek a s řazením (src/lib/hledaniBanky.ts).
      base = vyhledej(base, needle, (it) => {
        const nazev = stripDia(`${it.label.cs} ${it.label.en}`);
        return {
          nazev,
          text:
            nazev +
            " " +
            stripDia(
              [
                it.topicLabel.cs,
                it.topicLabel.en,
                it.group?.cs ?? "",
                it.group?.en ?? "",
                it.tool,
                toolLabel(it.tool, lang),
                it.coursesLabel.cs,
                it.coursesLabel.en,
                it.ext,
              ].join(" "),
            ),
        };
      });
    } else if (tool) {
      base = base.filter((it) => it.tool === tool);
    }
    return base;
  }, [items, needle, tool, lang]);

  const pruhy: Interaktivni[] = needle
    ? pruhyProHledani(needle)
    : tool && TOOL_INTERACTIVE[tool]
      ? ([] as Interaktivni[]).concat(TOOL_INTERACTIVE[tool])
      : [];

  // Předměty, AI Hub a poradenství: vedou jinam na stránce, proto mají vlastní
  // blok pod materiály a do počtu materiálů se nepočítají.
  const nalezenoJinde = useMemo(() => (needle ? najdiJinde(jinde, needle) : []), [jinde, needle]);
  // Sedí-li dotaz přímo na název („chatgpt“, „fyzika“), je to nejspíš to, co
  // člověk hledá, a blok jde nad materiály nalezené přes související pojmy.
  const jindeNahoru = useMemo(
    () => needle !== "" && najdiJinde(jinde, needle, { jenNazev: true }).length > 0,
    [jinde, needle],
  );

  // Nalezené pruhy patří do počtu výsledků. Co už je mezi položkami (stejná
  // adresa), se nepočítá dvakrát.
  const pruhyNavic = needle
    ? pruhy.filter((n) => !results.some((it) => it.href.split("?")[0] === n.cesta))
    : [];
  const pocetNavic = {
    nastroje: pruhyNavic.filter((n) => !n.cizi).length,
    odkazy: pruhyNavic.filter((n) => n.cizi).length,
  };

  // Složkový pohled má smysl až od pár souborů a od dvou složek výš; u dvou
  // materiálů ve dvou složkách by přidal jen dvě kliknutí navíc. Při hledání
  // se negrupuje – tam chce člověk vidět všechny shody naráz.
  const showFolders = useMemo(
    () => needle === "" && tool !== null && foldersWorthIt(results),
    [needle, tool, results],
  );

  // Při hledání výsledky nahradí mřížku; otevřené téma se rozbalí v mřížce.
  const ukazMrizku = needle === "";
  const seznamNaMiste = needle !== "";
  const obsah = (
    <>
          {/* V rozbaleném panelu bez horního odsazení a s místem pro křížek vpravo. */}
          <div className={`flex flex-wrap items-center gap-3 ${needle ? "mt-5" : "pr-10"}`}>
            {/* `role="status"`: čtečka oznámí počet výsledků při hledání.
                `tabIndex={-1}`: sem skočí fokus po otevření tématu. */}
            <p
              ref={pocetRef}
              tabIndex={-1}
              role="status"
              className="text-sm text-zinc-600 dark:text-zinc-400"
            >
              {!items
                ? chybaNacteni
                  ? s.chybaNacteni
                  : s.nacitam
                : (needle
                    ? s.searchResults
                    : tool
                      ? `${toolLabel(tool, lang)}: `
                      : "") +
                  // „0 materiálů“ nad kartami předmětů by tvrdilo, že se nic nenašlo.
                  (results.length + pruhyNavic.length === 0 && nalezenoJinde.length > 0
                    ? s.jenJinde(nalezenoJinde.length)
                    : countBreakdown(results, lang, pocetNavic))}
            </p>
            {!items && chybaNacteni && (
              <button
                type="button"
                onClick={nactiPolozky}
                className="rounded-full px-3 py-1.5 text-sm font-medium text-accent-700 transition hover:bg-accent-500/10 dark:text-accent-300"
              >
                {s.znovu}
              </button>
            )}
          </div>

          {/* Poznámka ke stavu tématu – hned pod počtem, ať ji člověk přečte
              dřív, než se pustí do souborů. */}
          {tool && !needle && TOOL_POZNAMKA[tool] && (
            <p className="mt-3 flex items-start gap-2 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
              <Info className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{TOOL_POZNAMKA[tool][lang]}</span>
            </p>
          )}

          {/* Interaktivní nástroje k tématu (Databáze → DBLAB, Digitální gramotnost → NETLAB a stavebnice), při hledání ty, které odpovídají */}
          {pruhy.map((nastroj) => (
            <a
              key={nastroj.cesta}
              href={nastroj.cizi ? nastroj.cesta : interaktivniOdkaz(nastroj.cesta, lang)}
              {...(nastroj.cizi ? { target: "_blank", rel: "noopener noreferrer" } : {})}
              /* Na úzké obrazovce sloupec, teprve od `sm` vedle sebe. Dokud
                 tu byl jeden řádek pořád, text se na mobilu vmáčkl mezi ikonu
                 a tlačítko a zbyla z něj nudle o třech slovech na řádek. */
              className="glass-accent group mt-4 flex flex-col items-start gap-3 rounded-karta px-5 py-4 transition hover:-translate-y-0.5 sm:flex-row sm:items-center sm:justify-between"
            >
              <span className="flex items-start gap-3 sm:items-center">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-ovladac bg-accent-700 text-white shadow-lg shadow-accent-700/30">
                  <Play className="h-5 w-5" />
                </span>
                <span className="font-medium text-zinc-900 dark:text-white">
                  {nastroj.popis[lang]}
                </span>
              </span>
              {/* Odsazení na mobilu srovná tlačítko pod text, ne pod ikonu. */}
              <span className="inline-flex shrink-0 items-center gap-1.5 pl-[3.25rem] text-sm font-semibold text-accent-700 dark:text-accent-300 sm:pl-0">
                {nastroj.cta[lang]}
                <ExternalLink className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </span>
            </a>
          ))}

          {jindeNahoru && <JindeNaWebu nalezeno={nalezenoJinde} lang={lang} />}

          {!items ? null : tool && LESSON_CONFIG[tool] && !needle ? (
            <ToolLessons
              tool={tool}
              items={results}
              lang={lang}
              openLesson={openLesson}
              onPreview={setPreview}
            />
          ) : showFolders ? (
            <ToolFolders items={results} lang={lang} onPreview={setPreview} />
          ) : (
            <ul className="mt-4 space-y-2.5">
              {results.map((it) => (
                <MaterialRow
                  key={`${it.href}|${it.audience}|${it.group?.cs ?? ""}`}
                  it={it}
                  lang={lang}
                  onPreview={setPreview}
                />
              ))}
            </ul>
          )}

          {!jindeNahoru && nalezenoJinde.length > 0 && <JindeNaWebu nalezeno={nalezenoJinde} lang={lang} />}

          {items && results.length === 0 && pruhy.length === 0 && nalezenoJinde.length === 0 && (
            <p className="mt-10 text-center text-zinc-600 dark:text-zinc-400">
              {s.empty}
            </p>
          )}
    </>
  );

  return (
    <div>
      {/* Vyhledávání s našeptávačem (src/components/bank/PoleHledani.tsx). */}
      <PoleHledani
        q={q}
        setQ={setQ}
        nactiPolozky={nactiPolozky}
        navrhy={navrhyHledani}
        otevriTema={(name) => {
          if (tool !== name) otevriTema(name);
        }}
        nastroje={nastrojeHledani}
        placeholder={s.searchPlaceholder}
        lang={lang}
      />

      {/* ── Galerie dlaždic (když se nehledá a není vybraná dlaždice) ──
          Tři sloupce až od `lg`. Dřív naskakovaly už od `sm`, kde má dlaždice
          212 px: ikona si vezme 78, mezera 12 a na název zbude 80 px – proto
          se „Grafika a multimédia“ lámalo na tři řádky a lepilo se na ikonu.
          Dva sloupce dají textu ~150 px a název se vejde na dva řádky. */}
      {ukazMrizku && (
        // Obal kvůli mlhovině pod dlaždicemi: matné sklo potřebuje, co
        // rozmazat (Karel 27. 9. 2026). Uvnitř <ul> by byla neplatné HTML.
        // Výška v pixelech, ne v % obalu – stejně jako v „Nejen do
        // informatiky“, kde se mlhovina s rostoucí mřížkou posouvala.
        <div className="relative isolate mt-6">
        <Mlhovina varianta={4} className="-left-[12%] -top-[130px] h-[1000px] w-[125%]" />
        <ul ref={dlazdiceRef} className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3">
          {tiles.map((t, i) => {
            const Icon = toolIcon(t.name);
            const otevrena = tool === t.name;
            return (
              <Fragment key={t.name}>
              <li data-dlazdice>
                <button
                  type="button"
                  onClick={() => otevriTema(t.name)}
                  data-tool={t.name}
                  aria-expanded={otevrena}
                  className={`povrch dlazdice group flex h-full w-full flex-col items-center gap-2 overflow-hidden rounded-karta p-4 text-center transition hover:-translate-y-0.5 hover:shadow-lg hover:shadow-accent-600/15 sm:flex-row sm:items-center sm:gap-3 sm:p-5 sm:text-left ${otevrena ? "outline outline-2 outline-offset-2 outline-accent-500" : ""}`}
                >
                  {/* Text: na mobilu pod ikonou (přes celou šířku), na desktopu vlevo */}
                  <span className="order-2 flex min-w-0 flex-col gap-0.5 sm:order-1 sm:flex-1 sm:gap-1">
                    <span className="font-display text-base font-semibold tracking-podnadpis text-zinc-900 dark:text-white sm:text-lg">
                      {toolLabel(t.name, lang)}
                    </span>
                    {/* Složení tématu, ne jen počet souborů. Učitel se ptá
                        „co s tím odučím", ne „kolik toho tam je" – a u témat
                        bez vlastních souborů to navíc říká rovnou, že tu
                        nic ke stažení není. */}
                    <span className="text-xs text-zinc-600 dark:text-zinc-400 sm:text-sm">
                      {tileSubtitle(t.pocty, lang)}
                    </span>
                  </span>
                  {/* Velká „plovoucí" ikona: na mobilu nahoře menší, na desktopu vyplní pravou část */}
                  <span className="order-1 flex aspect-square w-20 shrink-0 items-center justify-center sm:order-2 sm:w-[46%] sm:max-w-[9.5rem]">
                    {hasToolGlassIcon(t.name) ? (
                      <ToolGlassIcon
                        tool={t.name}
                        className="h-full w-full object-contain"
                      />
                    ) : (
                      <Icon className="h-12 w-12 text-accent-700 dark:text-accent-400 transition group-hover:scale-105 sm:h-14 sm:w-14" />
                    )}
                  </span>
                </button>
              </li>
              {tool && i === konec && (
                <RozbalenyRadek key={tool} onZavrit={zpetNaTemata} zavira={zaviraSe} onZavreno={zavriHned} zavritPopis={s.zavrit}>
                  {obsah}
                </RozbalenyRadek>
              )}
              </Fragment>
            );
          })}
        </ul>
        </div>
      )}

      {/* ── Seznam materiálů (hledání nebo vybraná dlaždice) ── */}
      {/* Výsledky hledání mají průhledné řádky jako rozbalené téma (globals.css). */}
      {seznamNaMiste && <div className="obsah-pruhledny">{obsah}</div>}

      {preview && (
        <PreviewModal
          item={preview}
          lang={lang}
          onClose={() => setPreview(null)}
        />
      )}
    </div>
  );
}

/** Jeden řádek materiálu (typ, název, publikum, velikost, náhled, stažení). */
function MaterialRow({
  it,
  lang,
  onPreview,
  vKarte,
}: {
  it: BankItem;
  lang: Lang;
  onPreview: (it: BankItem) => void;
  /**
   * Řádek stojí uvnitř rozbalovací karty lekce nebo složky. Ta má lekci
   * v hlavičce a téma v nadpisu nad seznamem, takže drobečková cesta pod
   * názvem jen dvakrát opakuje, co je vidět – u dvaceti řádků pod sebou to
   * dělá druhou řádku textu, která nic nenese. Ve výsledcích hledání
   * a v plochých seznamech je naopak jediné, podle čeho se materiál zařadí.
   */
  vKarte?: boolean;
}) {
  const s = STR[lang];
  const n = NAHLED_STR[lang];
  const label = L(it.label, lang);

  // Nástroj, který běží tady na webu. Vlastní řádek proto, že řádek pro soubor
  // by mu dal odznak s příponou „link", velikost a tlačítko Stáhnout – nic
  // z toho nedává smysl. A řádek pro převzatý zdroj by tvrdil, že je to cizí
  // materiál a otevíral ho do nové karty.
  if (it.interactive) {
    return (
      <li>
        <a
          // Stejný odkaz jako v pruhu nad seznamem, včetně `?z=en` – jinak by
          // jeden z těch dvou vrátil anglického návštěvníka na českou úvodní.
          // Hotová stránka z `public/` (laboratoř) na `?z=en` nereaguje a jde
          // do nové karty, ať učiteli zůstane rozescrollovaný seznam.
          href={it.novaKarta ? it.href : interaktivniOdkaz(it.href, lang)}
          {...(it.novaKarta
            ? { target: "_blank", rel: "noopener noreferrer" }
            : {})}
          className="povrch group flex items-start gap-3 rounded-karta px-4 py-3 transition hover:shadow-lg hover:shadow-accent-600/15 sm:items-center sm:gap-4 sm:py-3.5"
        >
          <span className="flex shrink-0 sm:w-[5.25rem]">
            <span className="inline-flex items-center gap-1.5 rounded-stitek bg-accent-500/15 px-2 py-1 text-xs font-bold uppercase tracking-wide text-accent-700 dark:text-accent-300">
              <Play className="h-4 w-4 shrink-0" />
              {s.toolBadge}
            </span>
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate font-medium text-zinc-900 dark:text-white">
              {label}
            </span>
            {it.sourceNote && (
              <span className="mt-0.5 block text-sm text-zinc-600 dark:text-zinc-400">
                {L(it.sourceNote, lang)}
              </span>
            )}
          </span>
          <span className="inline-flex h-11 shrink-0 items-center justify-center gap-1.5 rounded-full px-2 text-sm font-medium text-accent-700 transition group-hover:bg-accent-500/10 sm:h-9 sm:px-3 dark:text-accent-300">
            <span className="hidden sm:inline">{s.openTool}</span>
            <ArrowRight className="h-4 w-4 shrink-0 transition-transform group-hover:translate-x-0.5" />
          </span>
        </a>
      </li>
    );
  }

  // Převzatý materiál se nehostuje. S URL → odkaz na originál; bez URL → jen
  // informační atribuce (materiál třetí strany, nedostupný zde).
  if (it.external) {
    const hasLink = Boolean(it.href);
    const inner = (
      <>
        {/* Odznak má pevnou šířku až od sm – na mobilu by spolu s textem
            tlačítka nechal na název pár pixelů („P..“). */}
        <span className="flex shrink-0 sm:w-[5.25rem]">
          <span className="inline-flex items-center gap-1.5 rounded-stitek bg-zinc-500/15 px-2 py-1 text-xs font-bold uppercase tracking-wide text-zinc-600 dark:text-zinc-300">
            <ExternalLink className="h-4 w-4 shrink-0" />
            {s.sourceBadge}
          </span>
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate font-medium text-zinc-900 dark:text-white">
            {label}
          </span>
          {/* Vlastní vysvětlivka ze `_zdroj.json` má přednost před obecnou větou –
              u dvojice učebnice + cvičné soubory je potřeba říct, že patří k sobě. */}
          <span className="mt-0.5 block text-sm text-zinc-600 dark:text-zinc-400">
            {it.sourceNote
              ? L(it.sourceNote, lang)
              : `${hasLink ? s.sourceNote : s.sourceNoteOffline}${it.group ? ` · ${L(it.group, lang)}` : ""}`}
          </span>
        </span>
        {hasLink && (
          <span className="inline-flex h-11 shrink-0 items-center justify-center gap-1.5 rounded-full px-2 sm:h-9 text-sm font-medium text-accent-700 transition group-hover:bg-accent-500/10 sm:px-3 dark:text-accent-300">
            {/* Na mobilu jen ikona – celý popisek by ukrojil půlku řádku. */}
            <span className="hidden sm:inline">{s.openSource}</span>
            <ExternalLink className="h-4 w-4 shrink-0" />
          </span>
        )}
      </>
    );
    const cls =
      "povrch flex items-start gap-3 rounded-karta px-4 py-3 sm:items-center sm:gap-4 sm:py-3.5" +
      (hasLink
        ? " group transition hover:shadow-lg hover:shadow-accent-600/15"
        : "");
    return (
      <li>
        {hasLink ? (
          <a
            href={it.href}
            target="_blank"
            rel="noopener noreferrer"
            className={cls}
          >
            {inner}
          </a>
        ) : (
          <div className={cls}>{inner}</div>
        )}
      </li>
    );
  }

  const t = fileType(it.ext, lang);
  const previewable = canPreview(it.ext);
  const TypeIcon = typeIcon(t.key);
  /* Řešení úlohy z cvičebnice nese štítek „učitelé“: učitel ho promítá, žák
     ho má dostat až po úloze. Vypadá přesně jako ostatní učitelské položky
     (plán hodiny, klíč k testům) – běžný povrch a jantarový štítek, žádné
     vlastní pozadí. Soubor přitom zůstává přístupný všem (`audience` se
     nemění), jde jen o to, aby bylo vidět, co je co (Karel 25. 9. 2026). */
  const jeReseniUlohy =
    /^((Word|Excel|PowerBI) › Úlohy|Sbírka úloh) › /.test(it.group?.cs ?? "") &&
    /^řešení/i.test(it.label.cs);
  const ucitelske = it.audience === "teacher" || jeReseniUlohy;
  return (
    /* Náhled otevře KLIK KAMKOLI do řádku, ne jen ikona oka. Karlova kolegyně
       klikla pro náhled rovnou na buňku – když řádek vypadá jako karta, člověk
       na něj klikne. Vpravo proto zůstalo jen stahování.

       `role="button"` na `<li>`, ne `<button>` kolem: uvnitř je odkaz ke
       stažení a odkaz uvnitř tlačítka je neplatné HTML.

       Nepreviewovatelné typy zůstávají obyčejným řádkem – ani kurzor, ani
       zvýraznění, ani štítek. Slibovat náhled tam, kde není, je horší než
       nenabízet nic. */
    <li
      {...(previewable
        ? {
            role: "button",
            tabIndex: 0,
            "aria-label": `${n.previewTitle}: ${label}`,
            onClick: () => onPreview(it),
            onKeyDown: (e: React.KeyboardEvent) => {
              // Jen klávesa mířená na řádek sám. Enter na odkazu „Stáhnout“
              // uvnitř sem probublá – a `preventDefault` by mu zrušil stažení
              // a místo něj otevřel náhled (Codex 27. 9. 2026).
              if (e.target !== e.currentTarget) return;
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                onPreview(it);
              }
            },
          }
        : {})}
      className={`povrch group/radek flex flex-wrap items-center gap-x-3 gap-y-1 rounded-karta px-4 py-3 transition hover:shadow-lg hover:shadow-accent-600/15 sm:flex-nowrap sm:gap-4 sm:py-3.5 ${
        previewable
          ? "cursor-pointer hover:border-accent-500/40 dark:hover:border-accent-500/40"
          : ""
      }`}
    >
      <span className="flex shrink-0 sm:w-[5.25rem]">
        <span
          title={t.label}
          className="inline-flex items-center gap-1.5 rounded-stitek bg-accent-500/15 px-2 py-1 text-xs font-bold uppercase tracking-wide text-accent-700 dark:text-accent-300"
        >
          <TypeIcon className="h-4 w-4 shrink-0" />
          {it.ext}
        </span>
      </span>
      {/* Na mobilu si text vezme skoro celý řádek, takže tlačítka spadnou pod něj.
          Jinak by dva dotykové cíle po 44 px ukrojily z názvu skoro všechno. */}
      <span className="min-w-0 flex-1 basis-[calc(100%-5rem)] sm:basis-auto">
        <span className="block truncate font-medium text-zinc-900 dark:text-white">
          {label}
        </span>
        {/* Popisek ukázek se schválně zalamuje místo ořezávání: na 375 px
            zbývá 204 px a celý se nevejde, takže by se uřízl přesně na počtu
            souborů („Ukázky do výkladu – 5 soubo…"). Drobečky se ořezávat
            smějí – tam je uříznutý konec cesty pořád k něčemu. */}
        {(it.popis || it.ukazky || !vKarte) && (
          <span
            // Vlastní popis se zalamuje, ne ořezává – ze stejného důvodu jako
            // popisek ukázek. Je to celá věta a uříznout jí konec znamená
            // zahodit právě to, kvůli čemu se psala („…najdeš i zvlášť u každé
            // úlohy" se ořízlo na „…najd"). Drobečky se ořezávat smějí.
            className={`mt-0.5 block text-sm text-zinc-600 dark:text-zinc-400 ${
              it.ukazky || it.popis ? "" : "truncate"
            }`}
          >
            {/* Balík ukázek je jediný řádek, který sám o sobě neřekne, co je
                uvnitř – „ZIP · Obrázky · 1,5 MB" může být cokoli. Popisek
                proto zůstává i v kartě lekce, kde se drobečky schovávají. */}
            {it.ukazky ? <span>{s.ukazkyNote(it.ukazky)}</span> : null}
            {it.popis && (
              <span>
                {it.popis[lang]}
                {vKarte ? "" : " · "}
              </span>
            )}
            {!vKarte && (
              <>
                {L(it.topicLabel, lang)}
                {it.group ? ` · ${L(it.group, lang)}` : ""}
              </>
            )}
          </span>
        )}
      </span>
      {/* Odznak jen u vyhraněných materiálů. „both" (většina) ho nemá – tvrdit
          u průvodce pro učitele „žáci" nedávalo smysl. */}
      {/* Odznak se ukazuje i na mobilu. Dřív měl `hidden sm:inline-flex`, takže
          pod 640 px zmizel – a „Klíč k testům" pak vypadal stejně jako pracovní
          list. Odkazy do skupin se přitom otevírají hlavně na telefonu. */}
      {(it.audience !== "both" || jeReseniUlohy) && (
        <span className="inline-flex shrink-0 items-center gap-1.5">
          {ucitelske ? (
            <span className="inline-flex items-center gap-1 rounded-stitek bg-amber-500/15 px-2 py-0.5 text-xs font-medium text-amber-700 dark:text-amber-300">
              <GraduationCap className="h-3.5 w-3.5" /> {s.teacherBadge}
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 rounded-stitek bg-accent-500/10 px-2 py-0.5 text-xs font-medium text-accent-700 dark:text-accent-300">
              <Users className="h-3.5 w-3.5" /> {s.studentBadge}
            </span>
          )}
        </span>
      )}
      {/* `dark:text-zinc-400`: bez něj měla velikost v tmavém motivu kontrast
          1,8 : 1 (šedá #52525b na tmavě zelené), skoro neviditelná. */}
      <span className="hidden w-14 shrink-0 text-right text-xs text-zinc-600 md:block dark:text-zinc-400">
        {fmtSize(it.sizeBytes, lang)}
      </span>
      <span className="ml-auto flex shrink-0 items-center gap-1 sm:ml-0 sm:gap-0">
        {/* Popisek „Náhled" tu býval jako náznak, že řádek něco umí. Odebrán:
            při najetí se dějí tři jiné věci naráz – kurzor je ruka, řádek se
            nadzvedne stínem a orámování zezelená. Čtvrtý signál k témuž byl
            navíc. Pro odečítač obrazovky ani na mobilu stejně nikdy nebyl
            (`aria-hidden`, `hidden sm:inline-flex`); přístupnost drží
            `aria-label` na řádku. */}
        {/* Stejná prezentace v Canvě (`_canva.json`). Vedle stahování, ne místo
            něj: .pptx do PowerPointu zůstává (Karel 1. 12. 2026). */}
        {it.canva && (
          <a
            href={it.canva}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => e.stopPropagation()}
            title={s.openCanva}
            aria-label={`${s.openCanva}: ${label}`}
            className="inline-flex h-11 shrink-0 items-center justify-center gap-1.5 rounded-full px-3 text-sm font-medium text-accent-700 transition hover:bg-accent-500/10 sm:h-9 dark:text-accent-300"
          >
            <span>Canva</span>
            <ExternalLink className="h-4 w-4 shrink-0" />
          </a>
        )}
        <a
          href={it.href}
          download
          onClick={(e) => {
            e.stopPropagation();
            zaznamenejStazeni(it);
          }}
          title={n.downloadTitle}
          aria-label={`${n.downloadTitle}: ${label}`}
          className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full sm:h-9 sm:w-9 text-zinc-600 transition hover:bg-accent-500/10 hover:text-accent-700 dark:text-accent-400 dark:hover:text-accent-400"
        >
          <Download className="h-5 w-5" />
        </a>
      </span>
    </li>
  );
}

function SlotTag({
  kind,
  children,
}: {
  kind: "student" | "teacher" | "neutral";
  children: React.ReactNode;
}) {
  const cls =
    kind === "teacher"
      ? "bg-amber-500/15 text-amber-700 dark:text-amber-300"
      : "bg-accent-500/10 text-accent-700 dark:text-accent-300";
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-stitek px-2 py-0.5 text-[11px] font-medium ${cls}`}
    >
      {children}
    </span>
  );
}

/**
 * Rozdělí materiály kurzu na karty lekcí, rozcestník nahoře a zbytek (složky).
 * Volné soubory v kořeni tématu (typicky „Začni zde") patří NAD lekce –
 * je to rozcestník, kterým má člověk začít, ne dodatek na konci.
 *
 * Podmínka na `it.rozcestnik` tu musí být zvlášť: `isRozcestnik()` dává
 * těmhle souborům odznak „učitelé", takže na `audience === "both"` neprošly
 * a padaly mezi extras úplně dolů. V tématech Internet a bezpečnost i Umělá
 * inteligence stálo „Začni zde" jako poslední položka.
 */
function rozdelLekce(items: BankItem[], cfg: LessonConfig) {
  const map = new Map<number, BankItem[]>();
  const rest: BankItem[] = [];
  for (const it of items) {
    if (
      (isStudentSlot(it, cfg) || isTeacherSlot(it, cfg)) &&
      it.lessonNo != null
    ) {
      const arr = map.get(it.lessonNo) ?? [];
      arr.push(it);
      map.set(it.lessonNo, arr);
    } else {
      rest.push(it);
    }
  }
  const lessons = [...map.entries()]
    .sort((a, b) => a[0] - b[0])
    .map(([no, its]) => ({ no, items: its }));
  return {
    lessons,
    intro: rest.filter(
      (it) => it.rozcestnik || (!it.group && it.audience === "both"),
    ),
    extras: rest.filter(
      (it) => !it.rozcestnik && (it.group || it.audience !== "both"),
    ),
  };
}

/**
 * Jedna hodina na kartě. `no` je číslo lekce v souborech (a v odkazu
 * `?lekce=N`), `poradi` číslo, které vidí učitel. Hodina ze složky s odkazy
 * nemá `no`, lekce v Navíc nemá `poradi`.
 */
type Hodina = { no?: number; poradi?: number; items: BankItem[] };

/** „Balíčky lekcí": materiály oboru seskupené do karet (žákovský list + učitelská část). */
function ToolLessons({
  tool,
  items,
  lang,
  openLesson,
  onPreview,
}: {
  tool: string;
  items: BankItem[];
  lang: Lang;
  openLesson: number | null;
  onPreview: (it: BankItem) => void;
}) {
  const cfg = LESSON_CONFIG[tool];
  const { hlavni, navic, venku } = useMemo(() => {
    const obal = cfg.obal;
    if (!obal) {
      const r = rozdelLekce(items, cfg);
      const hodiny = r.lessons.map((l): Hodina => ({ ...l, poradi: l.no }));
      return { hlavni: { ...r, hodiny }, navic: null, venku: [] };
    }
    const mimo = obal.mimo.map(norm);
    const doNavic = obal.navic.slozky.map(norm);
    const slozkyHodin = obal.poradi.filter((h) => typeof h === "string").map(norm);
    const venku: BankItem[] = [];
    const navicPolozky: BankItem[] = [];
    const zbytek: BankItem[] = [];
    const zeSlozek = new Map<string, BankItem[]>();
    for (const it of items) {
      const koren = korenSlozky(it);
      if (koren && mimo.includes(koren)) venku.push(it);
      else if (koren && slozkyHodin.includes(koren))
        zeSlozek.set(koren, [...(zeSlozek.get(koren) ?? []), it]);
      // Rozcestník „Začni zde“ je mapa původních osmi hodin, patří k nim.
      else if (it.rozcestnik || (koren && doNavic.includes(koren)))
        navicPolozky.push(it);
      else zbytek.push(it);
    }
    const r = rozdelLekce(zbytek, cfg);
    const hodiny = obal.poradi.flatMap((h, i): Hodina[] => {
      if (typeof h === "number") {
        const l = r.lessons.find((x) => x.no === h);
        return l ? [{ ...l, poradi: i + 1 }] : [];
      }
      const its = zeSlozek.get(norm(h));
      return its ? [{ items: its, poradi: i + 1 }] : [];
    });
    const n = rozdelLekce(navicPolozky, cfg);
    return {
      venku,
      hlavni: { ...r, hodiny },
      navic: {
        ...n,
        hodiny: r.lessons.filter((l) => !obal.poradi.includes(l.no)) as Hodina[],
      },
    };
  }, [items, cfg]);

  const obsah = (r: NonNullable<typeof navic>) => (
    <>
      {r.intro.length > 0 && (
        <ul className="space-y-2.5">
          {r.intro.map((it) => (
            <MaterialRow
              key={`${it.href}|${it.audience}|${it.group?.cs ?? ""}`}
              it={it}
              lang={lang}
              onPreview={onPreview}
            />
          ))}
        </ul>
      )}
      {r.hodiny.map((h) => (
        <LessonCard
          key={h.no ?? `slozka-${h.poradi}`}
          no={h.no}
          poradi={h.poradi}
          items={h.items}
          cfg={cfg}
          tool={tool}
          lang={lang}
          autoOpen={h.no != null && h.no === openLesson}
          onPreview={onPreview}
        />
      ))}
      {r.extras.length > 0 &&
        (foldersWorthIt(r.extras) ? (
          <ToolFolders items={r.extras} lang={lang} onPreview={onPreview} />
        ) : (
          <ul className="space-y-2.5 pt-1">
            {r.extras.map((it) => (
              <MaterialRow
                key={`${it.href}|${it.audience}|${it.group?.cs ?? ""}`}
                it={it}
                lang={lang}
                onPreview={onPreview}
              />
            ))}
          </ul>
        ))}
    </>
  );

  if (!cfg.obal || !navic)
    return <div className="mt-4 space-y-2.5">{obsah(hlavni)}</div>;

  const pocet = (r: NonNullable<typeof navic>) =>
    r.intro.length +
    r.extras.length +
    r.hodiny.reduce((n, h) => n + h.items.length, 0);
  // Odkaz na konkrétní lekci (?tema=…&lekce=N) otevře nabídku, ve které je.
  const maLekci = (r: NonNullable<typeof navic>) =>
    openLesson != null && r.hodiny.some((h) => h.no === openLesson);
  return (
    <div className="mt-4 space-y-2.5">
      <ObalLekci
        nazev={cfg.obal.nazev[lang]}
        popis={cfg.obal.popis[lang]}
        pocet={pocet(hlavni)}
        autoOpen={maLekci(hlavni)}
        lang={lang}
      >
        {obsah(hlavni)}
      </ObalLekci>
      <ObalLekci
        nazev={cfg.obal.navic.nazev[lang]}
        popis={cfg.obal.navic.popis[lang]}
        pocet={pocet(navic)}
        autoOpen={maLekci(navic)}
        lang={lang}
      >
        {obsah(navic)}
      </ObalLekci>
      {venku.length > 0 && (
        <ToolFolders items={venku} lang={lang} onPreview={onPreview} zaviratelne />
      )}
    </div>
  );
}

/**
 * Rozbalovací nabídka přes řadu hodin nebo Navíc (`LessonConfig.obal`).
 * Vypadá jako složka v bance, jen místo souborů nese karty lekcí.
 */
function ObalLekci({
  nazev,
  popis,
  pocet,
  autoOpen,
  lang,
  children,
}: {
  nazev: string;
  popis: string;
  pocet: number;
  autoOpen: boolean;
  lang: Lang;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(autoOpen);
  const panelId = useId();
  useZabalit(() => setOpen(false));
  // Větší než obyčejná složka (Karel 30. 11. 2026): je to celý kurz, ne
  // jedna z podsložek. Popis stojí v hlavičce, ať je vidět i zavřený.
  // Bez `aria-label` – tlačítko čte čtečka podle viditelného textu.
  return (
    <div className="povrch rounded-karta">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-controls={panelId}
        className="flex w-full flex-wrap items-center gap-x-4 px-5 py-5 text-left transition active:scale-[0.99] active:duration-100 sm:gap-x-5 sm:px-6 sm:py-6"
      >
        <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-ovladac bg-accent-500/15 text-accent-700 dark:text-accent-300">
          {open ? <FolderOpen className="h-7 w-7" /> : <Folder className="h-7 w-7" />}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-lg font-semibold text-zinc-900 dark:text-white">
            {nazev}
          </span>
          <span className="mt-0.5 block text-sm text-zinc-600 dark:text-zinc-400">
            {countMaterials(pocet, lang)}
          </span>
        </span>
        <ChevronDown
          className={`h-6 w-6 shrink-0 text-zinc-600 transition-transform ${open ? "rotate-180" : ""}`}
        />
        {/* Na telefonu přes celou šířku karty, od `sm` odsazený pod název. */}
        <span className="mt-3 block w-full text-sm leading-relaxed text-zinc-700 dark:text-zinc-300 sm:pl-[76px] sm:pr-11">
          {popis}
        </span>
      </button>
      <div
        className={`grid transition-[grid-template-rows] duration-300 ease-out ${
          open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
        }`}
      >
        <div id={panelId} inert={!open} className="sbalitelny overflow-hidden">
          <div className="space-y-2.5 px-3 pb-3 sm:px-4 sm:pb-4">{children}</div>
        </div>
      </div>
    </div>
  );
}

/**
 * Složkový pohled: materiály se v seznamu seskupí podle PODSLOŽEK, ve kterých
 * leží na disku – tedy tak, jak je autor balíčku rozdělil (metodika,
 * prezentace, podklady…). Bez toho je z desítek souborů plochá hromada.
 *
 * Učitelské soubory bez podsložky dostanou virtuální složku „Pro učitele":
 * na disku v takové složce opravdu leží, jen z ní `materials.ts` dělá
 * publikum (odznak), ne skupinu – v seznamu by se jinak válely volně.
 *
 * Volné žákovské soubory (např. „Začni zde") zůstávají nahoře nad složkami,
 * stejně jako leží v kořeni balíčku.
 */
/** Grupovat do složek má smysl, jakmile je co grupovat (aspoň jedna složka). */
function foldersWorthIt(items: BankItem[]): boolean {
  const names = new Set(
    items.map(
      (it) =>
        it.group?.cs ?? (it.audience === "both" ? "" : `\u0000${it.audience}`),
    ),
  );
  names.delete("");
  return items.length >= 2 && names.size >= 1;
}

function ToolFolders({
  items,
  lang,
  onPreview,
  zaviratelne = false,
}: {
  items: BankItem[];
  lang: Lang;
  onPreview: (it: BankItem) => void;
  /** Ani jediná složka se nerozbalí natrvalo (vedle obalu lekcí je to jen jedna z nabídek). */
  zaviratelne?: boolean;
}) {
  const s = STR[lang];
  const { rozcestniky, loose, folders } = useMemo(() => {
    // Klíč nese i publikum. Na disku má `_ucitel/` podsložky pojmenované stejně
    // jako žákovské (téma Databáze: „1. Kurz SQL v prohlížeči" je v obou), a
    // dokud se grupovalo jen podle názvu, slily se do jedné karty – vedle
    // pracovního listu tak ležela i řešení a karta nebyla ani jantarová.
    //
    // Klíčem je navíc CESTA (`groupSort`), ne jen zobrazovaný název: podle ní
    // se pozná, že „Obrázky" patří dovnitř své lekce, a ne vedle ní.
    type Uzel = {
      cesta: string;
      name: string;
      ucitelska: boolean;
      items: BankItem[];
      deti: Uzel[];
    };
    const map = new Map<string, Uzel>();
    const rest: BankItem[] = [];
    const start: BankItem[] = [];
    for (const it of items) {
      if (it.rozcestnik) {
        start.push(it);
        continue;
      }
      const name = it.group
        ? L(it.group, lang)
        : it.audience === "teacher"
          ? s.teacherFolder
          : it.audience === "student"
            ? s.studentFolder
            : null;
      if (name === null) {
        rest.push(it);
        continue;
      }
      const ucitelska = it.audience === "teacher";
      const cesta = it.groupSort ?? name;
      const klic = `${cesta} ${ucitelska ? "u" : "z"}`;
      const zaznam = map.get(klic) ?? {
        cesta,
        name,
        ucitelska,
        items: [],
        deti: [],
      };
      zaznam.items.push(it);
      map.set(klic, zaznam);
    }

    // MEZIČLÁNKY. Mapa vzniká ze souborů, takže složka, která žádné soubory
    // přímo nemá a jen sdružuje podsložky (`Word/Úlohy`), v ní chybí. Bez
    // dodělání by si úlohy nenašly rodiče a vysypaly se na nejvyšší úroveň –
    // tedy přesně ten seznam 32 karet, kvůli kterému se „Úlohy" zaváděly.
    for (const u of [...map.values()]) {
      const casti = u.cesta.split("/");
      const nazvy = u.name.split(" › ");
      for (let i = 1; i < casti.length; i += 1) {
        const cesta = casti.slice(0, i).join("/");
        const klic = `${cesta} ${u.ucitelska ? "u" : "z"}`;
        if (map.has(klic)) continue;
        map.set(klic, {
          cesta,
          name: nazvy.slice(0, i).join(" › "),
          ucitelska: u.ucitelska,
          items: [],
          deti: [],
        });
      }
    }

    // Vnoření: „1. Rastrová grafika/Obrázky" je dítě „1. Rastrová grafika".
    // Bez toho měla grafika devatenáct karet – každou lekci dvakrát, jednou ji
    // samotnou a jednou její přílohy – a největší kartou v celém tématu byla
    // složka s osmnácti obrázky ke kompresi.
    const korenove: Uzel[] = [];
    for (const u of map.values()) {
      const lom = u.cesta.lastIndexOf("/");
      const rodic =
        lom > 0
          ? map.get(`${u.cesta.slice(0, lom)} ${u.ucitelska ? "u" : "z"}`)
          : undefined;
      if (rodic) {
        // Uvnitř stačí název samotné podsložky – nadřazenou lekci má člověk
        // před očima v hlavičce karty, ve které ten řádek stojí.
        //
        // Věší se ODKAZEM, ne kopií (`{...u}`). U dvou úrovní na tom nezáleželo,
        // u tří ano: „Úlohy" se pověsí pod „Word" dřív, než se pod ně samotné
        // stihnou pověsit jednotlivé úlohy – a do kopie by se už nepropsaly.
        u.name = u.name.split(" › ").pop() ?? u.name;
        rodic.deti.push(u);
      } else {
        korenove.push(u);
      }
    }

    // Pár složek patří na konec tématu (viz SLOZKY_NA_KONEC). Řazení je stabilní,
    // ostatní si drží pořadí, ve kterém přišly.
    const naKonec = (u: Uzel) => Number(SLOZKY_NA_KONEC.includes(u.cesta.split("/")[0]));
    korenove.sort((a, b) => naKonec(a) - naKonec(b));

    // Rozlišující popisek se přidá JEN při skutečné kolizi. Složka, která je
    // celá učitelská (např. „Python – řešení testů"), ho nepotřebuje – že je
    // učitelská, je vidět z jantarové karty.
    const kolize = new Set<string>();
    for (const a of korenove)
      for (const b of korenove)
        if (a.name === b.name && a.ucitelska !== b.ucitelska)
          kolize.add(a.name);

    /**
     * Autor složky. Hledá se i mezi potomky – složka „Úlohy" sama žádné
     * soubory nemá, takže by u ní autor jinak chyběl.
     */
    const autor = (u: Uzel): string | undefined =>
      u.items.find((i) => i.groupAuthor)?.groupAuthor ??
      u.deti.map(autor).find((a) => a !== undefined);

    /** Popis složky, která sama soubory nemá – nesou ho za ni její potomci. */
    const popisZPotomku = (u: Uzel): BankItem["groupPopis"] => {
      const hledej = (v: Uzel): BankItem["groupPopis"] =>
        v.items.find((i) => i.popisySlozek?.[u.cesta])?.popisySlozek?.[u.cesta] ??
        v.deti.map(hledej).find((p) => p !== undefined);
      return hledej(u);
    };

    // Rekurzivně, ne na dvě úrovně: hloubka je věc složek na disku, ne kódu.
    const naKartu = (u: Uzel): Karta => ({
      name: u.name,
      items: u.items,
      author: autor(u),
      // Jen z PŘÍMÝCH souborů složky: `_popis.json` se do podsložek nedědí,
      // takže popis Wordu nesmí vyskočit i u každé jednotlivé úlohy.
      popis:
        u.items.find((i) => i.groupPopis)?.groupPopis ?? popisZPotomku(u),
      deti: u.deti.map(naKartu),
    });

    return {
      rozcestniky: start,
      loose: rest,
      folders: korenove.map((f) => ({
        ...naKartu(f),
        name:
          kolize.has(f.name) && f.ucitelska
            ? `${f.name} · ${s.teacherFolder}`
            : f.name,
      })),
    };
  }, [items, lang, s.teacherFolder, s.studentFolder]);

  return (
    <div className="mt-4 space-y-2.5">
      {/* Rozcestník tématu jde první. Je psaný vyučujícímu, takže si nechává
          jantarový odznak – ale schovávat ho na konec do složky „Pro učitele"
          bylo přesně naopak, než k čemu je: má to být první, co člověk otevře. */}
      {rozcestniky.length > 0 && (
        <ul className="space-y-2.5">
          {rozcestniky.map((it) => (
            <MaterialRow
              key={`${it.href}|${it.audience}|rozcestnik`}
              it={it}
              lang={lang}
              onPreview={onPreview}
            />
          ))}
        </ul>
      )}
      {loose.length > 0 && (
        <ul className="space-y-2.5">
          {loose.map((it) => (
            <MaterialRow
              key={`${it.href}|${it.audience}|${it.group?.cs ?? ""}`}
              it={it}
              lang={lang}
              onPreview={onPreview}
            />
          ))}
        </ul>
      )}
      {folders.map((f) => (
        <FolderCard
          key={f.name}
          name={f.name}
          author={f.author}
          popis={f.popis}
          // Jediná složka v dlaždici = víko přes celý obsah, takže se nezavírá
          // vůbec. Když jich je víc (grafika má podklady, prezentace, pro
          // učitele…), chovají se normálně a zůstávají zavřené – rozbalit je
          // všechny by z přehledu udělalo zeď textu.
          vzdyOtevrena={folders.length === 1 && !zaviratelne}
          items={f.items}
          deti={f.deti}
          lang={lang}
          onPreview={onPreview}
        />
      ))}
    </div>
  );
}

/**
 * Kolik materiálů složka nese VČETNĚ všeho pod sebou.
 *
 * Musí to jít do hloubky. Dřív se sčítala jen složka a její přímí potomci,
 * což u dvou úrovní vycházelo – jenže „Word" má dnes uvnitř „Úlohy" a v nich
 * teprve soubory, takže v hlavičce svítilo „1 materiál" u složky se 74.
 */
function spocitejMaterialy(items: BankItem[], deti: Karta[]): number {
  return (
    items.length +
    deti.reduce((n, d) => n + spocitejMaterialy(d.items, d.deti), 0)
  );
}

/**
 * Hlavička složky. Tlačítko jen tehdy, když se složka dá zavřít.
 *
 * Nezavíratelná karta nesmí být `<button>`: odečítač obrazovky by ji ohlásil
 * jako ovládací prvek, klávesnice by na ni tabovala a nic by se nestalo.
 * Stejné rozvržení, jiný prvek.
 */
function Hlavicka({
  vzdyOtevrena,
  open,
  name,
  s,
  onClick,
  panelId,
  children,
}: {
  vzdyOtevrena: boolean;
  open: boolean;
  name: string;
  s: (typeof STR)[Lang];
  onClick: () => void;
  /** Id panelu, který tlačítko rozbaluje – pro `aria-controls`. */
  panelId: string;
  children: React.ReactNode;
}) {
  const trida = "flex w-full items-center gap-3 px-4 py-3 text-left";
  if (vzdyOtevrena) return <div className={trida}>{children}</div>;
  return (
    <button
      type="button"
      onClick={onClick}
      aria-expanded={open}
      aria-controls={panelId}
      aria-label={`${open ? s.collapseFolder : s.expandFolder}: ${name}`}
      className={`transition active:scale-[0.99] active:duration-100 ${trida}`}
    >
      {children}
    </button>
  );
}

/** Složka tak, jak ji vykresluje banka. Zanořuje se do sebe – viz `naKartu`. */
type Karta = {
  name: string;
  items: BankItem[];
  author?: string;
  /** Vlastní věta o složce z `_popis.json`. */
  popis?: { cs: string; en: string };
  deti: Karta[];
};

function FolderCard({
  name,
  author,
  zdedenyAutor,
  popis,
  items,
  deti = [],
  vzdyOtevrena = false,
  lang,
  onPreview,
}: {
  name: string;
  /** Autor celé složky (převzaté materiály) – ukáže se vedle šipky. */
  author?: string;
  /**
   * Autor, který je už napsaný na některé z nadřazených karet.
   *
   * `_autor.txt` se dědí do všech podsložek, takže u cvičebnice měl autora
   * i každý z 32 úkolů – a to uvnitř karty, která ho má v hlavičce. Opakovat
   * ho u každé položky je šum; ukáže se, jen když se od zděděného liší.
   */
  zdedenyAutor?: string;
  /** Věta o tom, co ve složce je a jak se s tím pracuje (`_popis.json`). */
  popis?: { cs: string; en: string };
  items: BankItem[];
  /** Podsložky – vykreslí se uvnitř, pod soubory samotné složky. */
  deti?: Karta[];
  /**
   * Složka, která se ZAVŘÍT NEDÁ – je vždycky otevřená a nemá ani šipku.
   *
   * Používá se, když je složka v dlaždici jediná (Word, Excel, Power BI).
   * Taková karta není složka mezi jinými, je to víko přes celý obsah
   * dlaždice: zavřít ji znamená zůstat na prázdné obrazovce a pak ji zase
   * otevřít. Tlačítko, které nikam nevede, radši nebýt.
   *
   * Podsložky uvnitř se zavírat dají a jsou zavřené – jinak by se z Wordu
   * vysypalo sto řádků najednou.
   */
  vzdyOtevrena?: boolean;
  lang: Lang;
  onPreview: (it: BankItem) => void;
}) {
  const s = STR[lang];
  const [open, setOpen] = useState(vzdyOtevrena);
  const panelId = useId();
  useZabalit(() => setOpen(vzdyOtevrena));
  /**
   * Jantarová barva = celá složka je pro učitele.
   *
   * Musí koukat i do podsložek a musí trvat na tom, že tam něco JE. Samotné
   * `items.every(...)` totiž na prázdném poli vrací `true`, takže každá
   * složka, která má jen podsložky a žádný vlastní soubor, se obarvila jako
   * učitelská – „Úlohy" u cvičebnice i „Python – testy z minulých let",
   * ačkoli v ani jedné nic učitelského není.
   */
  const vsechnyPolozky = (function sesbirej(
    i: BankItem[],
    d: Karta[],
  ): BankItem[] {
    // Obyčejný cyklus, ne `flatMap`: ten umí Chrome až od 69 a cíl
    // prohlížečů (.browserslistrc) sahá na 64. Neznámá metoda neshodí jen
    // tenhle výpočet, ale celý balík – a to je právě balík banky.
    const ze = [...i];
    for (const k of d) ze.push(...sesbirej(k.items, k.deti));
    return ze;
  })(items, deti);
  const onlyTeacher =
    vsechnyPolozky.length > 0 &&
    vsechnyPolozky.every((it) => it.audience === "teacher");

  return (
    <div className="povrch rounded-karta">
      <Hlavicka
        vzdyOtevrena={vzdyOtevrena}
        open={open}
        name={name}
        s={s}
        onClick={() => setOpen((o) => !o)}
        panelId={panelId}
      >
        <span
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-ovladac ${
            onlyTeacher
              ? "bg-amber-500/15 text-amber-700 dark:text-amber-300"
              : "bg-accent-500/15 text-accent-700 dark:text-accent-300"
          }`}
        >
          {open ? (
            <FolderOpen className="h-5 w-5" />
          ) : (
            <Folder className="h-5 w-5" />
          )}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate font-medium text-zinc-900 dark:text-white">
            {name}
          </span>
          <span className="mt-0.5 block text-sm text-zinc-600 dark:text-zinc-400">
            {/* Počet včetně podsložek – karta se tváří jako jeden celek,
                takže by lhala, kdyby své přílohy nepočítala. */}
            {countMaterials(spocitejMaterialy(items, deti), lang)}
          </span>
        </span>
        {author && author !== zdedenyAutor && (
          <span className="hidden shrink-0 text-sm text-zinc-600 dark:text-zinc-400 sm:block">
            {author}
          </span>
        )}
        {/* Šipka jen tam, kde se opravdu dá klikat. U nezavíratelné karty
            by slibovala akci, která se nestane. */}
        {!vzdyOtevrena && (
          <ChevronDown
            className={`h-5 w-5 shrink-0 text-zinc-600 transition-transform ${open ? "rotate-180" : ""}`}
          />
        )}
      </Hlavicka>
      {/* Výška se animuje přes grid-template-rows, obsah zůstává v DOM –
          jde to zavřít v půlce otevírání, na rozdíl od {open && …}. */}
      <div
        className={`grid transition-[grid-template-rows] duration-300 ease-out ${
          open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
        }`}
      >
        {/* Sbalený obsah je `inert`: jinak by do schovaných odkazů dál
            skákal Tab a četla je čtečka (Codex 27. 9. 2026). */}
        <div id={panelId} inert={!open} className="sbalitelny overflow-hidden">
          {/* Věta o složce stojí NAD soubory, ne v hlavičce karty: v hlavičce
              se text ořezává na jeden řádek a tohle jsou dvě tři věty o tom,
              jak spolu úlohy souvisí. Zavřenou kartu to navíc nenafoukne. */}
          {popis && (
            <p className="mx-3 mb-2 rounded-karta bg-accent-500/[0.07] px-4 py-3 text-sm leading-relaxed text-zinc-700 dark:text-zinc-300">
              {popis[lang]}
            </p>
          )}
          <ul className="space-y-2 px-3 pb-3">
            {items.map((it) => (
              <MaterialRow
                key={`${it.href}|${it.audience}|${it.group?.cs ?? ""}|${it.label.cs}`}
                it={it}
                lang={lang}
                vKarte
                onPreview={onPreview}
              />
            ))}
            {/* Podsložka (Obrázky, Média, Výstupy) jako sbalený řádek uvnitř
                lekce, ne jako karta vedle ní. */}
            {deti.map((d) => (
              <li key={d.name}>
                <FolderCard
                  name={d.name}
                  author={d.author}
                  // Co už je napsané výš. Vlastní autor se ukáže, jen když se
                  // od toho liší.
                  zdedenyAutor={author ?? zdedenyAutor}
                  popis={d.popis}
                  items={d.items}
                  deti={d.deti}
                  lang={lang}
                  onPreview={onPreview}
                />
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

/** Odstraní kódové prefixy („PracL01 - ", „01_") a slovní přípony (plán hodiny, řešení…). */
function cleanTitle(raw: string): string {
  let s = raw;
  s = s.replace(
    /\s*[-–]?\s*(plán hodiny|metodika|řešení|reseni|lesson plan|worksheet|solution)\s*$/i,
    "",
  );
  s = s.replace(/^[A-Za-zÁ-Žá-ž]*\d+\s*[-–_]?\s*/, "");
  s = s
    .replace(/_/g, " ")
    .replace(/\s{2,}/g, " ")
    .trim();
  return s;
}

/**
 * Název lekce. Bere se z PREZENTACE k hodině, ne z nejdelšího názvu souboru.
 *
 * Dřív rozhodovala délka a v ostatních tématech to vycházelo, protože
 * prezentace tam nese celé téma a je nejdelší. V Grafice ne: v hodinách
 * 3 a 6 je „Laboratoř – komprese a formáty" delší než „Formáty obrázků
 * a komprese", takže by se karta jmenovala po laboratoři místo po tématu.
 *
 * Prezentace je plán té hodiny, takže je to i významově správně. Nejdelší
 * název zůstává jako záloha pro balíčky, které prezentaci nemají.
 */
function lessonTitle(items: BankItem[], lang: Lang, cfg: LessonConfig): string {
  const zPrezentace = items
    .filter((it) => isTeacherSlot(it, cfg))
    .map((it) => cleanTitle(L(it.label, lang)))
    .filter(Boolean)
    .sort((a, b) => b.length - a.length);

  const candidates = zPrezentace.length
    ? zPrezentace
    : items
        .map((it) => cleanTitle(L(it.label, lang)))
        .filter(Boolean)
        .sort((a, b) => b.length - a.length);

  if (!candidates.length) return "";
  const t = candidates[0];
  return t.charAt(0).toUpperCase() + t.slice(1);
}

function LessonCard({
  no,
  poradi,
  items,
  cfg,
  tool,
  lang,
  autoOpen,
  onPreview,
}: Hodina & {
  cfg: LessonConfig;
  tool: string;
  lang: Lang;
  autoOpen: boolean;
  onPreview: (it: BankItem) => void;
}) {
  const s = STR[lang];
  const [open, setOpen] = useState(autoOpen);
  const panelId = useId();
  useZabalit(() => setOpen(false));
  const [copied, setCopied] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const hasStudent = items.some((it) => isStudentSlot(it, cfg));
  const hasTeacher = items.some((it) => isTeacherSlot(it, cfg));
  // Hodina ze složky se jmenuje po složce a nese její popis (`_popis.json`).
  const slozka = no == null ? items[0]?.group : undefined;
  const title = slozka ? L(slozka, lang) : lessonTitle(items, lang, cfg);
  const popis = slozka ? items[0]?.groupPopis?.[lang] : undefined;
  const num = poradi == null ? null : String(poradi).padStart(2, "0");

  // Otevření ze sdíleného odkazu (?tema=...&lekce=N) – odscroluj k ní jednou po načtení.
  useEffect(() => {
    if (autoOpen)
      ref.current?.scrollIntoView({
        // S „omezit pohyb“ bez animace (Codex 27. 9. 2026).
        behavior: omezitPohyb()
          ? "auto"
          : "smooth",
        block: "center",
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleShare = async (e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      const url = new URL(window.location.href);
      url.searchParams.set("tema", tool);
      url.searchParams.set("lekce", String(no));
      await navigator.clipboard.writeText(url.toString());
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      /* clipboard nemusí být dostupný (chybějící oprávnění) */
    }
  };

  return (
    <div ref={ref} className="povrch rounded-karta">
      <div className="flex items-center gap-1 px-2.5 py-2 sm:px-3">
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          aria-controls={panelId}
          className="flex min-w-0 flex-1 items-center gap-3 rounded-ovladac px-1.5 py-1.5 text-left"
        >
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-ovladac bg-accent-500/15 font-display text-sm font-bold text-accent-700 dark:text-accent-300">
            {num ?? "+"}
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate font-medium text-zinc-900 dark:text-white">
              {num ? `${s.lesson} ${num}${title ? ` · ${title}` : ""}` : title}
            </span>
            <span className="mt-1 flex flex-wrap gap-1.5">
              {slozka && cfg.obal && (
                <SlotTag kind="neutral">{L(cfg.obal.stitekSlozky, lang)}</SlotTag>
              )}
              {hasStudent && (
                <SlotTag kind="student">{L(cfg.studentLabel, lang)}</SlotTag>
              )}
              {hasTeacher && (
                <SlotTag
                  kind={cfg.teacherTone === "neutral" ? "neutral" : "teacher"}
                >
                  {L(cfg.teacherLabel, lang)}
                </SlotTag>
              )}
            </span>
          </span>
        </button>
        {no != null && (
        <button
          type="button"
          onClick={handleShare}
          title={s.shareLesson}
          aria-label={`${s.shareLesson}: ${title || num}`}
          className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full sm:h-9 sm:w-9 text-zinc-600 transition hover:bg-accent-500/10 hover:text-accent-700 dark:text-accent-400 dark:hover:text-accent-400"
        >
          {copied ? (
            <Check className="h-4 w-4 text-accent-700 dark:text-accent-400" />
          ) : (
            <Link2 className="h-4 w-4" />
          )}
        </button>
        )}
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          aria-controls={panelId}
          aria-label={open ? s.collapseLesson : s.expandLesson}
          className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full sm:h-9 sm:w-9 text-zinc-600 transition hover:bg-accent-500/10 hover:text-accent-700 dark:text-accent-400 dark:hover:text-accent-400"
        >
          <ChevronDown
            className={`h-5 w-5 transition-transform ${open ? "rotate-180" : ""}`}
          />
        </button>
      </div>
      <div
        className={`grid transition-[grid-template-rows] duration-300 ease-out ${
          open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
        }`}
      >
        {/* Sbalený obsah je `inert`: jinak by do schovaných odkazů dál
            skákal Tab a četla je čtečka (Codex 27. 9. 2026). */}
        <div id={panelId} inert={!open} className="sbalitelny overflow-hidden">
          {popis && (
            <p className="px-4 pb-3 text-sm leading-relaxed text-zinc-700 dark:text-zinc-300">
              {popis}
            </p>
          )}
          <ul className="space-y-2 px-3 pb-3">
            {items.map((it) => (
              <MaterialRow
                key={`${it.href}|${it.audience}|${it.group?.cs ?? ""}|${it.label.cs}`}
                it={it}
                lang={lang}
                vKarte
                onPreview={onPreview}
              />
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}
