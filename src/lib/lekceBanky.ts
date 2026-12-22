/**
 * Které skupiny souborů tvoří karty lekcí v bance (LESSON_CONFIG) a počty
 * na dlaždicích témat. Vyčleněno z BankBrowser.tsx (12. 12. 2026), protože
 * dlaždice se teď počítají na serveru: položky banky už nejdou v HTML úvodní
 * stránky, prohlížeč si je stáhne zvlášť (`/banka/cs`, `/banka/en`).
 */
import type { BankItem } from "@/lib/materials";
import { TOOL_ORDER, countByKind, type TileCounts } from "@/lib/bankLabels";

// macOS ukládá názvy v NFD (rozložená diakritika); porovnáváme přes NFC.
export const norm = (s?: string) => (s ?? "").normalize("NFC");

/** Konfigurace „balíčků lekcí" po oboru: které skupiny tvoří žákovský/učitelský slot. */
export type LessonConfig = {
  studentGroups: string[];
  teacherGroups?: string[];
  /**
   * Odstín druhého štítku. „teacher" (výchozí) = jantarový, tedy „metodika,
   * nedávej žákům". U balíčků, kde je druhý slot prezentace do hodiny, se
   * hodí neutrální zelená – prezentace není tajná.
   */
  teacherTone?: "teacher" | "neutral";
  /** Učitelské soubory bez podsložky (leží přímo v _ucitel), např. volné plány hodin. */
  teacherNoGroup?: boolean;
  studentLabel: { cs: string; en: string };
  teacherLabel: { cs: string; en: string };
  /**
   * Krátká řada hodin místo celého kurzu. Vybrané lekce a složky dostanou
   * vlastní pořadí 1, 2, 3…, zbylé lekce jdou do druhé nabídky „Navíc“.
   * Soubory na disku ani jejich adresy se tím nemění a odkaz `?lekce=N`
   * dál míří na původní číslo lekce.
   */
  obal?: {
    nazev: { cs: string; en: string };
    /** Krátce, o co v kurzu jde – vidět i u zavřené nabídky. */
    popis: { cs: string; en: string };
    /** Číslo = lekce kurzu, text = složka s odkazy, která je celou hodinou. */
    poradi: (number | string)[];
    /** Štítek u hodiny ze složky (místo „Podklad“ a „Prezentace“). */
    stitekSlozky: { cs: string; en: string };
    navic: {
      nazev: { cs: string; en: string };
      popis: { cs: string; en: string };
      /** Složky, které patří do Navíc spolu s nevybranými lekcemi. */
      slozky: string[];
    };
    /** Složky, které se k hodinám nevážou a stojí venku (Online nástroje). */
    mimo: string[];
  };
};

/** Složka v kořeni tématu, ve které materiál leží (nebo prázdný text). */
export const korenSlozky = (it: BankItem) =>
  norm((it.groupSort ?? it.group?.cs ?? "").split("/")[0]);

export const LESSON_CONFIG: Record<string, LessonConfig> = {
  "Digitální gramotnost": {
    // Podklady (laboratoř sítí, CHAOS) patří do karty své hodiny – bez nich
    // padaly pod všechny lekce a u hodiny, kam patří, nebyly vidět.
    studentGroups: ["Pracovní listy", "Podklady k aktivitám"],
    teacherNoGroup: true,
    studentLabel: { cs: "Pracovní list", en: "Worksheet" },
    teacherLabel: { cs: "Plán hodiny", en: "Lesson plan" },
  },
  "Internet a bezpečnost": {
    studentGroups: ["Podklady k aktivitám"],
    teacherGroups: ["Prezentace k hodinám"],
    teacherTone: "neutral",
    studentLabel: { cs: "Podklad", en: "Activity file" },
    teacherLabel: { cs: "Prezentace", en: "Slides" },
  },
  "Umělá inteligence": {
    studentGroups: ["Podklady k aktivitám"],
    teacherGroups: ["Prezentace k hodinám"],
    teacherTone: "neutral",
    studentLabel: { cs: "Podklad", en: "Activity file" },
    teacherLabel: { cs: "Prezentace", en: "Slides" },
  },
  "Grafika a multimédia": {
    studentGroups: ["Podklady k aktivitám"],
    teacherGroups: ["Prezentace k hodinám"],
    teacherTone: "neutral",
    studentLabel: { cs: "Podklad", en: "Activity file" },
    teacherLabel: { cs: "Prezentace", en: "Slides" },
    // Karel 22. 12. 2026: osm hodin i „Canva na 6 hodin“ byly zbytečně
    // dlouhé. Řada odpovídá pěti bodům tematického plánu; zbylé hodiny jsou
    // v Navíc, soubory na disku zůstaly kvůli odkazům v cizích zadáních.
    obal: {
      nazev: { cs: "Kurz na 6 hodin", en: "6-lesson course" },
      popis: {
        cs: "Rastr a vektor, formáty a komprese, úprava fotky v GIMPu, zvuk a video, leták a prezentace o vlastním oboru. První čtyři hodiny mají prezentaci s poznámkami a podklady, leták a prezentace vznikají ze šablon v Canvě. Plány hodin, pracovní sešit a hodnocení jsou z původních osmi hodin, platí z nich hodiny 1, 3, 4 a 6.",
        en: "Raster and vector, formats and compression, photo editing in GIMP, sound and video, a flyer and a presentation about the student's own field. The first four lessons come with slides, speaker notes and activity files; the flyer and the presentation are made from Canva templates. The lesson plans, workbook and assessment come from the original eight lessons: use lessons 1, 3, 4 and 6. The materials are in Czech.",
      },
      poradi: [1, 3, 4, 6, "Leták v Canvě", "Prezentace v Canvě"],
      stitekSlozky: { cs: "Video a šablony", en: "Video and templates" },
      navic: {
        nazev: { cs: "Navíc", en: "Extras" },
        popis: {
          cs: "Hodiny z původního kurzu na 8 hodin, které se do řady nevešly: barevná hloubka, vektorová značka v Inkscapu, infografika v Excelu a PowerPointu a závěrečný výstup s obhajobou. K tomu mapa všech osmi hodin a bonus.",
          en: "Lessons from the original eight-lesson course that did not make the short one: colour depth, a vector logo in Inkscape, an infographic in Excel and PowerPoint, and a final project with a defence. Plus a map of all eight lessons and a bonus.",
        },
        slozky: ["Bonus – co se do osmi hodin nevešlo"],
      },
      mimo: ["Online nástroje"],
    },
  },
  // Power BI tu mělo skupiny „Úlohy" a „Řešení", které na disku neexistovaly,
  // takže konfigurace nikdy nevytvořila jedinou kartu lekce a jen mátla.
  // Karty lekcí párují žákovský list s metodikou; cvičebnice má místo toho
  // u každé úlohy zadání, pracovní soubor a řešení pohromadě ve složce,
  // což dělá totéž a nepotřebuje to zvláštní konfiguraci.
  //
  // Grafika a multimédia tu není schválně: balíček je rozdělený rovnou do
  // složek hodin, takže si karty lekcí nemá z čeho stavět a nepotřebuje je –
  // složka hodiny dělá totéž a nese i média, která hodina používá.
};

export function matchesGroup(it: BankItem, names: string[]): boolean {
  const g = norm(it.group?.cs);
  return names.some((n) => g === norm(n));
}
export function isStudentSlot(it: BankItem, cfg: LessonConfig): boolean {
  return matchesGroup(it, cfg.studentGroups);
}
export function isTeacherSlot(it: BankItem, cfg: LessonConfig): boolean {
  if (cfg.teacherGroups && matchesGroup(it, cfg.teacherGroups)) return true;
  if (cfg.teacherNoGroup && it.audience === "teacher" && !it.group) return true;
  return false;
}

/** Dlaždice tématu: název (klíč `tool`) a složení pro podtitulek. */
export type Dlazdice = { name: string; pocty: TileCounts };

/**
 * Dlaždice nástrojů + počty. Vlastní soubory a externí odkazy se počítají
 * zvlášť. Hero hlásí jen vlastní soubory, takže dokud dlaždice počítaly obojí
 * dohromady, součet dlaždic nesouhlasil s číslem nad nimi (161 proti 152).
 */
export function spocitejDlazdice(items: BankItem[]): Dlazdice[] {
  // Seskupení na CELÉ položky, ne rovnou na čísla: podtitulek potřebuje
  // rozlišit soubory, nástroje a odkazy, a navíc spočítat lekce.
  const podle = new Map<string, BankItem[]>();
  for (const it of items) {
    const list = podle.get(it.tool);
    if (list) list.push(it);
    else podle.set(it.tool, [it]);
  }

  /**
   * Kolik karet lekcí téma po otevření vykreslí. Počítá se ze stejné
   * konfigurace, podle které se karty skládají – kdyby se to počítalo
   * jinak, dlaždice by slibovala jiné číslo, než co učitel uvidí.
   */
  const pocetLekci = (tool: string, its: BankItem[]) => {
    const cfg = LESSON_CONFIG[tool];
    if (!cfg) return 0;
    const nos = new Set<number>();
    for (const it of its) {
      if ((isStudentSlot(it, cfg) || isTeacherSlot(it, cfg)) && it.lessonNo != null) {
        nos.add(it.lessonNo);
      }
    }
    // Krátká řada: počítají se jen její hodiny, ne lekce z Navíc.
    if (cfg.obal)
      return cfg.obal.poradi.filter((h) =>
        typeof h === "number"
          ? nos.has(h)
          : its.some((it) => korenSlozky(it) === norm(h)),
      ).length;
    return nos.size;
  };
  // Řazení podle OSNOVY, ne podle objemu. Dřív šlo první to, čeho je
  // nejvíc – jenže tím mřížka říkala „tady je toho hodně" místo „takhle to
  // jde za sebou", a nové téma s jedním materiálem spadlo na konec bez
  // ohledu na to, kdy se učí. Pořadí drží TOOL_ORDER, které se řídí
  // obsahovými okruhy informatiky v RVP 78-42-M/01 (Technické lyceum).
  const poradi = (t: string) => {
    const i = TOOL_ORDER.indexOf(t);
    return i < 0 ? TOOL_ORDER.length : i;
  };
  return [...podle.entries()]
    .map(([name, its]) => ({
      name,
      pocty: { ...countByKind(its), lekce: pocetLekci(name, its) },
    }))
    .sort((a, b) => poradi(a.name) - poradi(b.name));
}
