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
   * Celý stávající kurz (rozcestník, lekce, složky) schovaný do jedné
   * rozbalovací nabídky. Venku zůstanou jen složky z `mimo`, které se
   * k lekcím nevážou (Online nástroje).
   */
  obal?: {
    nazev: { cs: string; en: string };
    /** Krátce, o co v kurzu jde – vidět i u zavřené nabídky. */
    popis: { cs: string; en: string };
    mimo: string[];
    /**
     * Další kurzy tématu, každý ve vlastní složce na disku (např. „Canva na
     * 6 hodin/“ se stejnými podsložkami jako hlavní kurz). Dostanou vlastní
     * nabídku a vlastní karty lekcí.
     */
    dalsi?: {
      slozka: string;
      nazev: { cs: string; en: string };
      popis: { cs: string; en: string };
    }[];
  };
};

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
    // Karel 30. 11. 2026: téma se bude předělávat, stávajících osm hodin
    // jde celé do jedné nabídky. Soubory na disku zůstaly, kde byly – odkazy
    // na ně mají učitelé v zadáních a jsou i v Googlu.
    obal: {
      nazev: { cs: "Kurz na 8 hodin", en: "8-lesson course" },
      // Podle „Začni zde.txt“ (mapa hodin, software). Při změně kurzu upravit.
      popis: {
        cs: "Ucelený blok 8 × 45 minut pro střední školu: rastr a vektor, barvy a rozlišení, formáty a komprese, úprava fotky v GIMPu, vektorová značka v Inkscapu, zvuk a video, infografika v Excelu a PowerPointu a závěrečný výstup s obhajobou. Ke každé hodině prezentace s poznámkami a podklady, k tomu metodika, pracovní sešit a hodnocení. Čtyři laboratoře běží v prohlížeči bez instalace.",
        en: "A complete block of 8 × 45 minutes for secondary school: raster and vector, colour and resolution, formats and compression, photo editing in GIMP, a vector logo in Inkscape, sound and video, an infographic in Excel and PowerPoint, and a final project with a short defence. Slides with speaker notes and activity files for every lesson, plus teaching notes, a student workbook and assessment. Four labs run in the browser with nothing to install. The materials are in Czech.",
      },
      mimo: ["Leták a prezentace v Canvě", "Online nástroje"],
      dalsi: [
        {
          slozka: "Canva na 6 hodin",
          nazev: { cs: "Canva na 6 hodin", en: "Canva in 6 lessons" },
          // Podle „Canva na 6 hodin/Začni zde.txt“ (scripts/canva-kurz/obsah.py).
          popis: {
            cs: "Blok 6 × 45 minut v Canvě pro vzdělávání: pozvánka, oprava přeplácaného plakátu, příspěvek s ověřenou čitelností a licencí obrázků, prezentace s grafem a exportem do PowerPointu, krátké video s titulky a závěrečný projekt ve dvojicích s obhajobou. Každá hodina končí testem pěti sekund u spolužáka. Prezentace s poznámkami, podklady, metodika, pracovní sešit a hodnocení.",
            en: "A block of 6 × 45 minutes in Canva for Education: an invitation, fixing a cluttered poster, a social media post checked for readability and image licences, a presentation with a chart exported to PowerPoint, a short video with captions and a final project in pairs with a short defence. Every lesson ends with a five-second test with a classmate. Slides with speaker notes, activity files, teaching notes, a student workbook and assessment. The materials are in Czech.",
          },
        },
      ],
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
