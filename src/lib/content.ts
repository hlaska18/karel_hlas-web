export type Lang = "cs" | "en";

export const SITE = {
  name: "Karel Hlas",
  fullName: "Mgr. Karel Hlas",
  initials: "KH",
  // Web zatím běží zdarma na Vercelu. Až koupíš doménu karelhlas.xyz,
  // vrať tyto dvě hodnoty na "karelhlas.xyz" a přidej doménu ve Vercelu.
  domain: "karelhlas.vercel.app",
  url: "https://karelhlas.vercel.app",
  email: "hlas@sps-tabor.cz",
  emailPersonal: "hlaska18@gmail.com",
  phoneDisplay: "381 500 025",
  phoneHref: "+420381500025",
  cabinet: "A252",
  address: "Komenského 1670, 390 41 Tábor",
  mapsUrl:
    "https://www.google.com/maps/search/?api=1&query=" +
    encodeURIComponent(
      "Střední průmyslová škola strojní a stavební Tábor, Komenského 1670, Tábor",
    ),
  eduPageUrl: "https://sps-tabor.edupage.org/",
  photo: "/images/karel.jpg",
};

export type Social = {
  network: "instagram" | "youtube";
  handle: string;
  href: string;
};

/**
 * Čtení k digitálním technologiím – odkazy v úvodní sekci (komponenta `Ctenie`).
 *
 * Schválně BEZ DATA: seznam odkazů bez data zestárne pomaleji než rubrika,
 * u které je vidět, že poslední přírůstek je z května. Když je pole prázdné,
 * sekce se vůbec nevykreslí – nikdy tedy nesvítí prázdná.
 *
 * Nový odkaz = jeden řádek sem. STROP JSOU ČTYŘI POLOŽKY (viz `KOLIK_CLANKU`
 * v `Ctenie.tsx`); delší seznam v úvodu přebíjí tlačítko k materiálům.
 * Když přibude pátý, vyhoď nejstarší.
 *
 * `jazyk` se ukazuje jen tomu, komu je cizí – Čech vidí u anglických textů
 * „anglicky", Angličan u českých „in Czech".
 *
 * `pozor` říká, co člověka po kliknutí čeká (přihlášení, předplatné, limit).
 * Stejná konvence jako u nástrojů v sekci „Nejen do informatiky" a u převzatých
 * odkazů v bance (`note` v `_zdroj.json`). Úvod tuhle podmínku schválně
 * neslibuje paušálně: moje vlastní soubory přihlášení nechtějí, ale cizí kurz
 * nebo cvičebnice ano, a to patří k té konkrétní položce – ať to člověk ví
 * dřív, než na odkaz klikne, a ne až po něm.
 *
 * JEN PÁR SLOV. Lepí se za zdroj na JEDEN řádek, který se ořezává
 * (`Ctenie.tsx`), takže věta se usekne uprostřed a zbyde z ní šum:
 * „Seznam Zprávy · Web si před otevření…". Vyzkoušeno a zase odstraněno.
 * Sem patří „předplatné" nebo „vyžaduje účet", ne vysvětlení.
 *
 * A nepatří sem to, co čtenář čeká stejně: souhlas s cookies má skoro každý
 * zpravodajský web, takže varovat před ním znamená plýtvat tím jediným
 * řádkem, který na upozornění je.
 */
export type Clanek = {
  title: string;
  source: string;
  url: string;
  /** Jazyk článku. Ukazuje se jako štítek vpravo – jako štítek u karet
   *  simulátorů nad články. Čtenář tak na první pohled pozná, do čeho jde. */
  jazyk: Lang;
  pozor?: { cs: string; en: string };
  /**
   * Značka zdroje jako jednobarevná silueta v `public/images/clanky/`.
   * Používá se jako CSS maska, ne jako obrázek – barvu tak určuje styl
   * (šedá, po najetí zelená) a stačí jeden soubor místo dvou.
   * `pomer` je šířka/výška ořezané značky; bez něj by se široký nápis
   * (InfoQ 3,23) vtěsnal do čtverce a scvrkl se na nečitelnou šmouhu.
   */
  logo: { src: string; pomer: number };
};

/**
 * Rubrika je KOLOTOČ, ne archiv – ukazují se jen tři nejnovější (viz
 * `KOLIK_CLANKU` v `Ctenie.tsx`) a ranní rutina sem nové přidává NAHORU
 * a stejný počet nejstarších maže.
 *
 * Značky zdrojů v `public/images/clanky/` se přitom NEMAŽOU s článkem.
 * Wired, HN nebo InfoQ se v rubrice střídají dokola, takže je to zásobník,
 * ne mrtvý soubor – stahovat je pokaždé znovu by byla zbytečná práce.
 */
export const CLANKY: Clanek[] = [
  // Karel 10. 12. 2026 vybral z mého hledání: průzkum, studie, esej.
  {
    title: "AI používá ve škole 9 z 10 středoškoláků, pravidla chybí",
    source: "ISIC",
    url: "https://www.isic.cz/clanek/ai-pouziva-pro-skolni-ucely-devet-z-deseti-studentu-ale-pravidla-ma-jen-petina-skol",
    logo: { src: "/images/clanky/isic.png", pomer: 1 },
    jazyk: "cs",
  },
  {
    title: "Is This Code Mine? Student Ownership When AI Agents Write the Spec and the Code",
    source: "arXiv",
    url: "https://arxiv.org/abs/2611.21501",
    logo: { src: "/images/clanky/arxiv.png", pomer: 2.216 },
    jazyk: "en",
  },
  {
    title: "Teaching Coding When AI Can Write the Code",
    source: "O'Reilly Radar",
    url: "https://www.oreilly.com/radar/teaching-coding-when-ai-can-write-the-code/",
    logo: { src: "/images/clanky/oreilly.png", pomer: 1.205 },
    jazyk: "en",
  },
];

export const SOCIALS: Social[] = [
  { network: "youtube", handle: "@karelhlas", href: "https://www.youtube.com/@karelhlas" },
  { network: "instagram", handle: "@karelbowls", href: "https://instagram.com/karelbowls" },
  { network: "instagram", handle: "@viewsbykarel", href: "https://instagram.com/viewsbykarel" },
];

/**
 * Certifikáty / odznaky (sekce O mně). `circle: true` = kruhový odznak,
 * který se ořízne do kruhu (skryje plné rohové pozadí). Nový odznak: vlož
 * obrázek do public/images/badges/ a přidej sem řádek.
 */
export type Badge = { src: string; alt: string; circle?: boolean; href?: string };

export const BADGES: Badge[] = [
  // Nejnovější nahoře – seznam se čte odshora a nejčerstvější odznak má být
  // první, co člověk uvidí.
  {
    src: "/images/badges/teacher-essentials.png",
    alt: "Canva: Teacher Essentials",
    href: "/certs/teacher-essentials.pdf",
  },
  {
    src: "/images/badges/ai-skills-for-students.png",
    alt: "Canva: AI skills for students",
    href: "/certs/ai-skills-for-students.pdf",
  },
  {
    src: "/images/badges/minecraft-ambassador.png",
    alt: "Minecraft Education: Minecraft Ambassador",
    href: "https://education.minecraft.net/en-us/community/minecraft-ambassador",
  },
  {
    src: "/images/badges/sciobot-workshop.png",
    alt: "ScioBot: Microsoft Roadshow – Workshop ScioBot 2.0 v praxi",
    href: "https://www.sciobot.cz/c/SB-6SZ2-M3GY-WY8A",
  },
  {
    src: "/images/badges/microsoft-elevate-educator-explorer.png",
    alt: "Microsoft Elevate: Educator – Explorer",
    href: "https://www.credly.com/badges/7b2e8616-3d8c-4e39-98fb-20dce274ed54/public_url",
  },
  {
    src: "/images/badges/anthropic-claude-code-101.png",
    alt: "Anthropic: Claude Code 101",
    href: "https://verify.skilljar.com/c/wi2fekyfwr83",
  },
  {
    src: "/images/badges/anthropic-claude-platform-101.png",
    alt: "Anthropic: Claude Platform 101",
    href: "https://verify.skilljar.com/c/wsj95ri2n3ut",
  },
  {
    src: "/images/badges/anthropic-teaching-ai-fluency.png",
    alt: "Anthropic: Teaching AI Fluency",
    href: "https://verify.skilljar.com/c/v7uvcqdjfgm9",
  },
  {
    src: "/images/badges/ai-ve-vyuce.png",
    alt: "Microsoft: Úvod do konceptů AI",
    href: "https://learn.microsoft.com/cs-cz/training/modules/get-started-ai-fundamentals/",
  },
  {
    src: "/images/badges/ai-kniha.png",
    alt: "Microsoft: Umožnit vyučujícím prozkoumat potenciál umělé inteligence",
    href: "https://learn.microsoft.com/cs-cz/training/modules/empower-educators-explore-potential-artificial-intelligence/",
  },
  {
    src: "/images/badges/copilot.png",
    alt: "Microsoft: Návrh cíle snů pomocí Microsoft Copilotu",
    href: "https://learn.microsoft.com/cs-cz/training/modules/design-dream-destination-ai-copilot/",
  },
  {
    src: "/images/badges/copilot-vyuka.png",
    alt: "Microsoft: Vylepšení výuky a učení pomocí Microsoft 365 Copilot Chat",
    href: "https://learn.microsoft.com/cs-cz/training/modules/enhance-teaching-learning-microsoft-copilot/",
  },
  {
    src: "/images/badges/kyberbezpecnost.png",
    alt: "Microsoft: Build cybersecurity resilience in K-12 classrooms with Microsoft tools",
    href: "https://learn.microsoft.com/cs-cz/training/modules/build-cybersecurity-resilience-k-12-classrooms-microsoft-tools/",
  },
  {
    src: "/images/badges/accessibility.png",
    alt: "Microsoft: Umožněte každému studentu inkluzivní učebnu",
    href: "https://learn.microsoft.com/cs-cz/training/modules/empower-every-student-with-inclusive-classroom/",
  },
  {
    src: "/images/badges/accessibility-kontakty.png",
    alt: "Microsoft: Přístupnost – Vytvoření základu inkluzivního učení",
    href: "https://learn.microsoft.com/cs-cz/training/modules/accessibility-build-foundation-inclusive-learning/",
  },
  {
    src: "/images/badges/minecraft.png",
    // Bez odkazu: Microsoft kurz z katalogu stáhl a adresa vede jen na obecné
    // centrum pro učitele (ověřeno 18. 12. 2026).
    alt: "Microsoft: Minecraft Trainer Academy",
  },
  {
    src: "/images/badges/oceneni.png",
    alt: "Microsoft: Build an initial agent with Microsoft Copilot Studio",
    href: "https://learn.microsoft.com/cs-cz/training/modules/create-copilots-copilot-studio/",
  },
  { src: "/images/badges/veo.png", alt: "Coursiv: Master of Veo", href: "/certs/master-of-veo.pdf" },
  {
    src: "/images/badges/perplexity.png",
    alt: "Coursiv: Master of Perplexity",
    href: "/certs/master-of-perplexity.pdf",
  },
  {
    src: "/images/badges/claude.png",
    alt: "Coursiv: Master of Claude",
    href: "/certs/master-of-claude.pdf",
  },
  {
    src: "/images/badges/midjourney.png",
    alt: "Coursiv: Master of Midjourney",
    href: "/certs/master-of-midjourney.pdf",
  },
];

/* ───────────────────────── VÝUKA / ČASOVÁ OSA ─────────────────────────
 * Kurzy (ročníky) s tematickým plánem. Materiály doplňuj postupně do pole
 * `materials` u jednotlivých témat:
 *   { label: { cs: "Název", en: "Title" }, href: "https://...", kind: "doc" }
 * kind: "doc" | "slides" | "video" | "code" | "link"
 * Materiál s href "#" se zobrazí jako „brzy" (zástupný odkaz doplníš později).
 * Další ročník přidáš jako další objekt do pole COURSES.
 * ─────────────────────────────────────────────────────────────────────── */

/** Pro koho je materiál určený (odznak v učitelském pohledu). */
export type Audience = "teacher" | "student" | "both";

export type Material = {
  label: { cs: string; en: string };
  href: string;
  kind?: "doc" | "slides" | "video" | "code" | "link";
  /** Jen pro učitelský pohled (žáci ho nevidí). */
  teacherOnly?: boolean;
  /** Vynutí odznak publika; jinak se odvodí automaticky z názvu. */
  audience?: Audience;
};

/** Skupina materiálů = podsložka (rozbalí se po kliknutí). */
export type MaterialGroup = {
  label: { cs: string; en: string };
  items: Material[];
  /** Jen pro učitelský pohled (žáci ho nevidí). */
  teacherOnly?: boolean;
  /** Vynutí odznak publika; jinak se odvodí automaticky z názvu. */
  audience?: Audience;
};

/** Položka v seznamu materiálů: buď jeden soubor/odkaz, nebo skupina. */
export type MaterialEntry = Material | MaterialGroup;

export type CurriculumItem = {
  month: { cs: string; en: string };
  title: { cs: string; en: string };
  goal: { cs: string; en: string };
  topics: { cs: string[]; en: string[] };
  /** Metodická poznámka / časování – zobrazí se jen v učitelském pohledu. */
  teacherNote?: { cs: string; en: string };
  materials: Material[];
};

export type Course = {
  id: string;
  year: { cs: string; en: string };
  field: { cs: string; en: string };
  schoolYear: string;
  items: CurriculumItem[];
};

export const COURSES: Course[] = [
  {
    id: "1L",
    year: { cs: "1. ročník", en: "Year 1" },
    field: { cs: "Technické lyceum", en: "Technical Lyceum" },
    schoolYear: "2025/2026",
    items: [
      {
        month: { cs: "Září", en: "September" },
        title: {
          cs: "Organizace, bezpečnost a školní informační systémy",
          en: "Organisation, safety & school IT systems",
        },
        goal: {
          cs: "Zorientovat se ve školních systémech a zásadách bezpečné práce.",
          en: "Get oriented in the school systems and safe-working rules.",
        },
        topics: {
          cs: [
            "Organizace výuky, BOZP",
            "Školní informační systém, web školy",
            "Systém pro online výuku a komunikaci",
            "Cloudové disky a přístupy, školní licence",
          ],
          en: [
            "Lesson organisation, health & safety",
            "School information system, school website",
            "Online learning & communication system",
            "Cloud drives & access, school licences",
          ],
        },
        materials: [
          {
            label: { cs: "Školní řád a BOZP (PDF)", en: "School rules & safety (PDF)" },
            href: "https://www.sps-tabor.cz/wp-content/uploads/2026/02/2025_Skolni-rad_akt.pdf",
            kind: "doc",
          },
        ],
      },
      {
        month: { cs: "Září – Říjen", en: "September – October" },
        title: {
          cs: "Úvod do informatiky a digitální gramotnost",
          en: "Introduction to informatics & digital literacy",
        },
        goal: {
          cs: "Znát základy práce s počítačem, operačním systémem a kybernetickou bezpečností.",
          en: "Know the basics of the computer, operating system and cybersecurity.",
        },
        topics: {
          cs: [
            "Práce s operačním systémem a základní nastavení",
            "Správa souborů a složek, cloudové úložiště",
            "Zásady kybernetické bezpečnosti, ochrana osobních údajů",
            "Základní principy počítačových sítí",
            "Typy softwaru, licence a autorská práva",
            "Základy práce v příkazovém řádku (Windows)",
          ],
          en: [
            "Working with the operating system & basic settings",
            "File & folder management, cloud storage",
            "Cybersecurity principles, personal data protection",
            "Basic principles of computer networks",
            "Types of software, licences & copyright",
            "Basics of the command line (Windows)",
          ],
        },
        materials: [
          {
            label: {
              cs: "Microsoft Learn: Příkazový řádek – syntaxe",
              en: "Microsoft Learn: Command-line syntax",
            },
            href: "https://learn.microsoft.com/cs-cz/dotnet/standard/commandline/syntax",
            kind: "doc",
          },
        ],
      },
      {
        month: { cs: "Říjen", en: "October" },
        title: {
          cs: "Textový procesor a práce s dokumenty",
          en: "Word processing & working with documents",
        },
        goal: {
          cs: "Umět efektivně vytvářet, formátovat a sdílet textové dokumenty.",
          en: "Create, format and share text documents effectively.",
        },
        topics: {
          cs: [
            "Popis pracovního prostředí, základní operace",
            "Formátování textu a pokročilé úpravy dokumentů",
            "Vkládání tabulek, grafiky a multimediálních prvků",
            "Export, sdílení a spolupráce na dokumentech",
            "Automatizace formátování, styly a šablony",
          ],
          en: [
            "The workspace & basic operations",
            "Text formatting & advanced document editing",
            "Inserting tables, graphics & multimedia",
            "Export, sharing & document collaboration",
            "Formatting automation, styles & templates",
          ],
        },
        materials: [],
      },
      {
        month: { cs: "Listopad", en: "November" },
        title: {
          cs: "Tabulkové procesory a práce s daty",
          en: "Spreadsheets & working with data",
        },
        goal: {
          cs: "Ovládat tabulkový procesor pro analýzu a vizualizaci dat.",
          en: "Use a spreadsheet for data analysis and visualisation.",
        },
        topics: {
          cs: [
            "Základní operace v tabulkovém procesoru (Excel)",
            "Formátování tabulek, vzorce a základní funkce",
            "Vytváření grafů a vizualizace dat",
            "Úvod do analýzy dat",
            "Podmíněné formátování a pokročilé vzorce",
            "Automatizace úloh pomocí maker",
          ],
          en: [
            "Basic operations in a spreadsheet (Excel)",
            "Table formatting, formulas & basic functions",
            "Charts & data visualisation",
            "Introduction to data analysis",
            "Conditional formatting & advanced formulas",
            "Task automation with macros",
          ],
        },
        materials: [],
      },
      {
        month: { cs: "Prosinec – Leden", en: "December – January" },
        title: {
          cs: "Programování a algoritmizace",
          en: "Programming & algorithms",
        },
        goal: {
          cs: "Chápat základy algoritmizace a blokového programování.",
          en: "Understand the basics of algorithms and block-based programming.",
        },
        topics: {
          cs: [
            "Myšlení v algoritmech, vývojové diagramy",
            "Blokové programování (Scratch, Minecraft Education Edition)",
            "Podmínky, cykly a proměnné v programování",
            "Tvorba jednoduchých projektů v Minecraft Education Edition",
            "Úvod do textového programování (Python, JavaScript)",
            "Práce s proměnnými, funkcemi a vstupně-výstupní operace",
          ],
          en: [
            "Algorithmic thinking, flowcharts",
            "Block-based programming (Scratch, Minecraft Education Edition)",
            "Conditions, loops & variables",
            "Simple projects in Minecraft Education Edition",
            "Introduction to text-based programming (Python, JavaScript)",
            "Variables, functions & input/output operations",
          ],
        },
        materials: [
          {
            label: { cs: "Crash Course: Computer Science", en: "Crash Course: Computer Science" },
            href: "https://thecrashcourse.com/topic/computerscience/",
            kind: "video",
          },
          {
            label: {
              cs: "Minecraft Education: Coding Fundamentals",
              en: "Minecraft Education: Coding Fundamentals",
            },
            href: "https://education.minecraft.net/en-us/resources/computer-science/coding-fundamentals",
            kind: "code",
          },
          {
            label: { cs: "Minecraft Education: Python 101", en: "Minecraft Education: Python 101" },
            href: "https://education.minecraft.net/en-us/resources/computer-science/python-101",
            kind: "code",
          },
          {
            label: {
              cs: "Jak naimportovat svět do Minecraft Education Edition",
              en: "How to import a world into Minecraft Education Edition",
            },
            href: "https://edusupport.minecraft.net/hc/en-us/articles/360047555391-Import-Export-and-Manage-Worlds",
            kind: "link",
          },
        ],
      },
      {
        month: { cs: "Únor – Březen", en: "February – March" },
        title: {
          cs: "Počítačová grafika a práce s multimédii",
          en: "Computer graphics & multimedia",
        },
        goal: {
          cs: "Znát principy počítačové grafiky a umět tvořit grafiku a pracovat s multimédii.",
          en: "Know the principles of computer graphics and create graphics and multimedia.",
        },
        topics: {
          cs: [
            "Rozdíl mezi vektorovou a rastrovou grafikou",
            "Úprava obrázků v jednoduchých editorech (Canva, GIMP)",
            "Základy práce s videem a zvukem",
            "Formáty obrázků a komprese dat",
            "Vytváření infografiky a prezentací",
          ],
          en: [
            "Vector vs. raster graphics",
            "Editing images in simple editors (Canva, GIMP)",
            "Basics of video & audio",
            "Image formats & data compression",
            "Creating infographics & presentations",
          ],
        },
        materials: [
          {
            label: { cs: "Canva: Základy grafického designu", en: "Canva: Graphic design basics" },
            href: "https://www.canva.com/design-school/courses/graphic-design-basics-from-the-experts",
            kind: "video",
          },
        ],
      },
      {
        month: { cs: "Duben", en: "April" },
        title: {
          cs: "Internet, bezpečnost a práce s informacemi",
          en: "Internet, safety & information literacy",
        },
        goal: {
          cs: "Znát zásady bezpečného využívání internetu a ověřování informací.",
          en: "Know the principles of safe internet use and verifying information.",
        },
        topics: {
          cs: [
            "Zásady bezpečného chování na internetu",
            "Vyhledávání informací a ověřování zdrojů",
            "Sociální sítě, digitální stopa a fake news",
            "Ochrana soukromí, GDPR, autorská práva",
            "Šifrování dat a dvoufaktorová autentizace",
            "Hrozby v kyberprostoru a prevence útoků",
          ],
          en: [
            "Principles of safe behaviour online",
            "Searching for information & verifying sources",
            "Social media, digital footprint & fake news",
            "Privacy protection, GDPR, copyright",
            "Data encryption & two-factor authentication",
            "Cyberspace threats & attack prevention",
          ],
        },
        materials: [
          {
            label: {
              cs: "Kybertest.cz – test kybernetické bezpečnosti",
              en: "Kybertest.cz – cybersecurity test",
            },
            href: "https://www.kybertest.cz",
            kind: "link",
          },
          {
            label: { cs: "Kyberpříběhy (PDF)", en: "Cyber stories (PDF)" },
            href: "https://digitalizace.rvp.cz/files/aidig-kyberpribehy.pdf",
            kind: "doc",
          },
          {
            label: { cs: "Kyberbezpečnost a anonymita (PDF)", en: "Cybersecurity & anonymity (PDF)" },
            href: "https://digitalizace.rvp.cz/files/aidigi-kyberbsanon.pdf",
            kind: "doc",
          },
          {
            label: { cs: "Bezpečná hesla (PDF)", en: "Safe passwords (PDF)" },
            href: "https://digitalizace.rvp.cz/files/bezpecna-hesla.pdf",
            kind: "doc",
          },
          {
            label: { cs: "DigiVýuka: Digitální stopa", en: "DigiVýuka: Digital footprint" },
            href: "https://www.digivyuka.cz/mod/book/view.php?id=71",
            kind: "link",
          },
        ],
      },
      {
        month: { cs: "Květen", en: "May" },
        title: {
          cs: "Základy databází a práce s informacemi",
          en: "Database basics & working with information",
        },
        goal: {
          cs: "Chápat principy databází a umět pracovat se základními SQL dotazy.",
          en: "Understand database principles and work with basic SQL queries.",
        },
        topics: {
          cs: [
            "Co je databáze a jak funguje",
            "Struktura databázových tabulek, základní operace",
            "Práce se základními dotazy v SQL",
            "Tvorba jednoduché databáze a propojení s aplikací",
          ],
          en: [
            "What a database is and how it works",
            "Database table structure & basic operations",
            "Working with basic SQL queries",
            "Building a simple database & connecting it to an app",
          ],
        },
        materials: [],
      },
      {
        month: { cs: "Červen", en: "June" },
        title: {
          cs: "Časová rezerva a opakování",
          en: "Reserve time & revision",
        },
        goal: {
          cs: "Prostor na dokončení projektů, opakování a aktuální témata.",
          en: "Time to finish projects, revise and cover current topics.",
        },
        topics: { cs: [], en: [] },
        materials: [],
      },
    ],
  },

  {
    id: "1S",
    year: { cs: "1. ročník", en: "Year 1" },
    field: { cs: "Strojírenství", en: "Mechanical Engineering" },
    schoolYear: "2025/2026",
    items: [
      {
        month: { cs: "Září", en: "September" },
        title: {
          cs: "Organizace, bezpečnost a školní informační systémy",
          en: "Organisation, safety & school IT systems",
        },
        goal: {
          cs: "Zorientovat se ve školních systémech a zásadách bezpečné práce.",
          en: "Get oriented in the school systems and safe-working rules.",
        },
        topics: {
          cs: [
            "Organizace výuky, BOZP",
            "Školní informační systém, web školy",
            "Systém pro online výuku a komunikaci",
            "Cloudové disky a přístupy, školní licence",
          ],
          en: [
            "Lesson organisation, health & safety",
            "School information system, school website",
            "Online learning & communication system",
            "Cloud drives & access, school licences",
          ],
        },
        materials: [
          {
            label: { cs: "Školní řád a BOZP (PDF)", en: "School rules & safety (PDF)" },
            href: "https://www.sps-tabor.cz/wp-content/uploads/2026/02/2025_Skolni-rad_akt.pdf",
            kind: "doc",
          },
        ],
      },
      {
        month: { cs: "Září – Říjen", en: "September – October" },
        title: {
          cs: "Operační systémy a práce se soubory",
          en: "Operating systems & working with files",
        },
        goal: {
          cs: "Ovládat správu souborů a složek, chápat fungování operačního systému a umět zabezpečit data.",
          en: "Manage files and folders, understand how the OS works and secure data.",
        },
        topics: {
          cs: ["Struktura OS", "Správa souborů", "Cloudové služby", "Zabezpečení dat"],
          en: ["OS structure", "File management", "Cloud services", "Data security"],
        },
        materials: [],
      },
      {
        month: { cs: "Říjen – Prosinec", en: "October – December" },
        title: { cs: "Kancelářské aplikace", en: "Office applications" },
        goal: {
          cs: "Umět pracovat s textovými a tabulkovými dokumenty a ovládat tvorbu prezentací.",
          en: "Work with text and spreadsheet documents and create presentations.",
        },
        topics: {
          cs: ["Textový editor", "Tabulkový procesor", "Prezentační software"],
          en: ["Word processor", "Spreadsheet software", "Presentation software"],
        },
        materials: [],
      },
      {
        month: { cs: "Leden – Únor", en: "January – February" },
        title: {
          cs: "Základy programování a algoritmizace (Minecraft Education Edition)",
          en: "Programming & algorithm basics (Minecraft Education Edition)",
        },
        goal: {
          cs: "Chápat základní principy algoritmizace a umět vytvářet jednoduché programy v Minecraftu.",
          en: "Understand the basics of algorithms and create simple programs in Minecraft.",
        },
        topics: {
          cs: [
            "Algoritmy, sekvence, cykly, podmínky",
            "Tvorba skriptů pro automatizaci v Pythonu",
            "Programování a simulace technických procesů v Minecraft Education Edition",
            "Využití Minecraftu pro modelování výrobních systémů",
          ],
          en: [
            "Algorithms, sequences, loops, conditions",
            "Writing automation scripts in Python",
            "Programming & simulating technical processes in Minecraft Education Edition",
            "Using Minecraft to model production systems",
          ],
        },
        materials: [
          {
            label: { cs: "Crash Course: Computer Science", en: "Crash Course: Computer Science" },
            href: "https://thecrashcourse.com/topic/computerscience/",
            kind: "video",
          },
          {
            label: {
              cs: "Minecraft Education: Coding Fundamentals",
              en: "Minecraft Education: Coding Fundamentals",
            },
            href: "https://education.minecraft.net/en-us/resources/computer-science/coding-fundamentals",
            kind: "code",
          },
          {
            label: { cs: "Minecraft Education: Python 101", en: "Minecraft Education: Python 101" },
            href: "https://education.minecraft.net/en-us/resources/computer-science/python-101",
            kind: "code",
          },
          {
            label: {
              cs: "Jak naimportovat svět do Minecraft Education Edition",
              en: "How to import a world into Minecraft Education Edition",
            },
            href: "https://edusupport.minecraft.net/hc/en-us/articles/360047555391-Import-Export-and-Manage-Worlds",
            kind: "link",
          },
        ],
      },
      {
        month: { cs: "Březen", en: "March" },
        title: {
          cs: "Základy skriptování a automatizace",
          en: "Scripting & automation basics",
        },
        goal: {
          cs: "Psát a spouštět jednoduché skripty, používat proměnné a výpočty, rozumět základnímu zápisu algoritmu v textovém jazyce.",
          en: "Write and run simple scripts, use variables and calculations, and understand basic algorithm notation in a text language.",
        },
        topics: {
          cs: [
            "Úvod do textového programování",
            "Proměnné a datové typy",
            "Vstup a výstup, výrazy a výpočty",
            "Základní algoritmické struktury",
            "Psaní a spouštění jednoduchých skriptů",
            "Automatizace běžných úloh",
          ],
          en: [
            "Introduction to text-based programming",
            "Variables & data types",
            "Input/output, expressions & calculations",
            "Basic algorithmic structures",
            "Writing & running simple scripts",
            "Automating routine tasks",
          ],
        },
        materials: [],
      },
      {
        month: { cs: "Duben", en: "April" },
        title: {
          cs: "Vyhledávání a ověřování informací, práce s AI",
          en: "Finding & verifying information, working with AI",
        },
        goal: {
          cs: "Vyhledávat technické informace, ověřovat jejich důvěryhodnost, vytvářet citace a seznam použité literatury.",
          en: "Find technical information, verify its credibility, and create citations and a bibliography.",
        },
        topics: {
          cs: [
            "Práce s informacemi na internetu",
            "Vyhledávače, hodnocení zdrojů",
            "Citace a bibliografie",
            "Fake news",
          ],
          en: [
            "Working with information online",
            "Search engines & evaluating sources",
            "Citations & bibliography",
            "Fake news",
          ],
        },
        materials: [
          {
            label: {
              cs: "Kybertest.cz – test kybernetické bezpečnosti",
              en: "Kybertest.cz – cybersecurity test",
            },
            href: "https://www.kybertest.cz",
            kind: "link",
          },
        ],
      },
      {
        month: { cs: "Květen", en: "May" },
        title: {
          cs: "Úvod do internetu věcí (IoT)",
          en: "Introduction to the Internet of Things (IoT)",
        },
        goal: {
          cs: "Popsat, jak probíhá přenos a zpracování dat v IoT, rozlišit základní části systému a chápat význam datového formátu a zabezpečení.",
          en: "Describe how data is transferred and processed in IoT, identify the basic parts of a system, and understand data formats and security.",
        },
        topics: {
          cs: [
            "Přenos a zpracování dat mezi zařízeními v síti",
            "Informační tok v IoT – zařízení, brána, cloud",
            "Datové formáty (např. JSON)",
            "Přístupová práva a zabezpečení",
          ],
          en: [
            "Data transfer & processing between networked devices",
            "Information flow in IoT – device, gateway, cloud",
            "Data formats (e.g. JSON)",
            "Access rights & security",
          ],
        },
        materials: [],
      },
      {
        month: { cs: "Květen – Červen", en: "May – June" },
        title: {
          cs: "Grafika a technická dokumentace",
          en: "Graphics & technical documentation",
        },
        goal: {
          cs: "Umět pracovat s grafickými nástroji.",
          en: "Work with graphics tools.",
        },
        topics: {
          cs: ["Základy bitmapové a vektorové grafiky", "Práce s technickými výkresy"],
          en: ["Basics of bitmap & vector graphics", "Working with technical drawings"],
        },
        materials: [],
      },
      {
        month: { cs: "Červen", en: "June" },
        title: { cs: "Časová rezerva a opakování", en: "Reserve time & revision" },
        goal: {
          cs: "Prostor na dokončení projektů, opakování a aktuální témata.",
          en: "Time to finish projects, revise and cover current topics.",
        },
        topics: { cs: [], en: [] },
        materials: [],
      },
    ],
  },

  {
    id: "1P",
    year: { cs: "1. ročník", en: "Year 1" },
    field: { cs: "Pozemní stavitelství", en: "Building Construction" },
    schoolYear: "2025/2026",
    items: [
      {
        month: { cs: "Září", en: "September" },
        title: {
          cs: "Organizace, bezpečnost a školní informační systémy",
          en: "Organisation, safety & school IT systems",
        },
        goal: {
          cs: "Zorientovat se ve školních systémech a zásadách bezpečné práce.",
          en: "Get oriented in the school systems and safe-working rules.",
        },
        topics: {
          cs: [
            "Organizace výuky, BOZP",
            "Školní informační systém, web školy",
            "Systém pro online výuku a komunikaci",
            "Cloudové disky a přístupy, školní licence",
          ],
          en: [
            "Lesson organisation, health & safety",
            "School information system, school website",
            "Online learning & communication system",
            "Cloud drives & access, school licences",
          ],
        },
        materials: [
          {
            label: { cs: "Školní řád a BOZP (PDF)", en: "School rules & safety (PDF)" },
            href: "https://www.sps-tabor.cz/wp-content/uploads/2026/02/2025_Skolni-rad_akt.pdf",
            kind: "doc",
          },
        ],
      },
      {
        month: { cs: "Září – Říjen", en: "September – October" },
        title: {
          cs: "Operační systémy a práce se soubory",
          en: "Operating systems & working with files",
        },
        goal: {
          cs: "Ovládat správu souborů a složek, chápat fungování operačního systému a umět zabezpečit data.",
          en: "Manage files and folders, understand how the OS works and secure data.",
        },
        topics: {
          cs: ["Struktura OS", "Správa souborů", "Cloudové služby", "Zabezpečení dat"],
          en: ["OS structure", "File management", "Cloud services", "Data security"],
        },
        materials: [],
      },
      {
        month: { cs: "Říjen – Prosinec", en: "October – December" },
        title: { cs: "Kancelářské aplikace", en: "Office applications" },
        goal: {
          cs: "Umět pracovat s textovými a tabulkovými dokumenty a ovládat tvorbu prezentací.",
          en: "Work with text and spreadsheet documents and create presentations.",
        },
        topics: {
          cs: ["Textový editor", "Tabulkový procesor", "Prezentační software"],
          en: ["Word processor", "Spreadsheet software", "Presentation software"],
        },
        materials: [],
      },
      {
        month: { cs: "Leden – Únor", en: "January – February" },
        title: {
          cs: "Základy programování a algoritmizace (Minecraft Education Edition)",
          en: "Programming & algorithm basics (Minecraft Education Edition)",
        },
        goal: {
          cs: "Chápat základní principy algoritmizace a umět vytvářet jednoduché programy v Minecraftu.",
          en: "Understand the basics of algorithms and create simple programs in Minecraft.",
        },
        topics: {
          cs: [
            "Algoritmy, sekvence, cykly, podmínky",
            "Tvorba skriptů pro automatizaci v Pythonu",
            "Programování a simulace technických procesů v Minecraft Education Edition",
            "Využití Minecraftu pro modelování výrobních systémů",
          ],
          en: [
            "Algorithms, sequences, loops, conditions",
            "Writing automation scripts in Python",
            "Programming & simulating technical processes in Minecraft Education Edition",
            "Using Minecraft to model production systems",
          ],
        },
        materials: [
          {
            label: { cs: "Crash Course: Computer Science", en: "Crash Course: Computer Science" },
            href: "https://thecrashcourse.com/topic/computerscience/",
            kind: "video",
          },
          {
            label: {
              cs: "Minecraft Education: Coding Fundamentals",
              en: "Minecraft Education: Coding Fundamentals",
            },
            href: "https://education.minecraft.net/en-us/resources/computer-science/coding-fundamentals",
            kind: "code",
          },
          {
            label: { cs: "Minecraft Education: Python 101", en: "Minecraft Education: Python 101" },
            href: "https://education.minecraft.net/en-us/resources/computer-science/python-101",
            kind: "code",
          },
          {
            label: {
              cs: "Jak naimportovat svět do Minecraft Education Edition",
              en: "How to import a world into Minecraft Education Edition",
            },
            href: "https://edusupport.minecraft.net/hc/en-us/articles/360047555391-Import-Export-and-Manage-Worlds",
            kind: "link",
          },
        ],
      },
      {
        month: { cs: "Březen", en: "March" },
        title: {
          cs: "Základy skriptování a automatizace",
          en: "Scripting & automation basics",
        },
        goal: {
          cs: "Psát a spouštět jednoduché skripty, používat proměnné a výpočty, rozumět základnímu zápisu algoritmu v textovém jazyce.",
          en: "Write and run simple scripts, use variables and calculations, and understand basic algorithm notation in a text language.",
        },
        topics: {
          cs: [
            "Úvod do textového programování",
            "Proměnné a datové typy",
            "Vstup a výstup, výrazy a výpočty",
            "Základní algoritmické struktury",
            "Psaní a spouštění jednoduchých skriptů",
            "Automatizace běžných úloh",
          ],
          en: [
            "Introduction to text-based programming",
            "Variables & data types",
            "Input/output, expressions & calculations",
            "Basic algorithmic structures",
            "Writing & running simple scripts",
            "Automating routine tasks",
          ],
        },
        materials: [],
      },
      {
        month: { cs: "Duben", en: "April" },
        title: {
          cs: "Vyhledávání a ověřování informací, práce s AI",
          en: "Finding & verifying information, working with AI",
        },
        goal: {
          cs: "Vyhledávat technické informace, ověřovat jejich důvěryhodnost, vytvářet citace a seznam použité literatury.",
          en: "Find technical information, verify its credibility, and create citations and a bibliography.",
        },
        topics: {
          cs: [
            "Práce s informacemi na internetu",
            "Vyhledávače, hodnocení zdrojů",
            "Citace a bibliografie",
            "Fake news",
          ],
          en: [
            "Working with information online",
            "Search engines & evaluating sources",
            "Citations & bibliography",
            "Fake news",
          ],
        },
        materials: [
          {
            label: {
              cs: "Kybertest.cz – test kybernetické bezpečnosti",
              en: "Kybertest.cz – cybersecurity test",
            },
            href: "https://www.kybertest.cz",
            kind: "link",
          },
        ],
      },
      {
        month: { cs: "Květen", en: "May" },
        title: {
          cs: "Úvod do internetu věcí (IoT)",
          en: "Introduction to the Internet of Things (IoT)",
        },
        goal: {
          cs: "Popsat, jak probíhá přenos a zpracování dat v IoT, rozlišit základní části systému a chápat význam datového formátu a zabezpečení.",
          en: "Describe how data is transferred and processed in IoT, identify the basic parts of a system, and understand data formats and security.",
        },
        topics: {
          cs: [
            "Přenos a zpracování dat mezi zařízeními v síti",
            "Informační tok v IoT – zařízení, brána, cloud",
            "Datové formáty (např. JSON)",
            "Přístupová práva a zabezpečení",
          ],
          en: [
            "Data transfer & processing between networked devices",
            "Information flow in IoT – device, gateway, cloud",
            "Data formats (e.g. JSON)",
            "Access rights & security",
          ],
        },
        materials: [],
      },
      {
        month: { cs: "Květen – Červen", en: "May – June" },
        title: {
          cs: "Grafika a technická dokumentace",
          en: "Graphics & technical documentation",
        },
        goal: {
          cs: "Umět pracovat s grafickými nástroji.",
          en: "Work with graphics tools.",
        },
        topics: {
          cs: ["Základy bitmapové a vektorové grafiky", "Práce s technickými výkresy"],
          en: ["Basics of bitmap & vector graphics", "Working with technical drawings"],
        },
        materials: [],
      },
      {
        month: { cs: "Červen", en: "June" },
        title: { cs: "Časová rezerva a opakování", en: "Reserve time & revision" },
        goal: {
          cs: "Prostor na dokončení projektů, opakování a aktuální témata.",
          en: "Time to finish projects, revise and cover current topics.",
        },
        topics: { cs: [], en: [] },
        materials: [],
      },
    ],
  },
];

/* ───────────────────────────── PŘEKLADY UI ───────────────────────────── */

/**
 * Položka časové osy v sekci O mně.
 *
 * `od`/`do` jsou roky, ze kterých se počítá délka pruhu; `do: null` znamená
 * „trvá dodnes". `period` zůstává jako čitelný zápis – z pruhu se přesný
 * rozsah vyčíst nedá a odečítač obrazovky by z něj nedostal nic.
 */
type TimelineItem = {
  period: string;
  place: string;
  detail: string;
  od: number;
  do: number | null;
};

type Dict = {
  nav: {
    about: string;
    lessons: string;
    contact: string;
    bank: string;
    /** Sekce Poradenství v menu (Karel 14. 12. 2026: „ŠPP“ = školní poradenské pracoviště). */
    spp: string;
    /** Logo v hlavičce: čím web JE (nahoře) a kdo za ním stojí (pod tím). */
    brand: string;
    brandSub: string;
  };
  hero: {
    badge: string;
    headline: string;
    role: string;
    tagline: string;
    byline: string;
    /** Důkazní řádek. `{files}` a `{topics}` se nahradí reálnými čísly. */
    stats: string;
    /** Popisek nad tlačítky simulátorů (komponenta `HeroSimulatory`). */
    simulators: string;
    simWindows: string;
    simMacos: string;
    simDilna: string;
    simDblab: string;
    /** ALGOLAB v úvodu od 9. 12. 2026 (Karel: „Ukaž“). Do té doby skrytý. */
    simAlgolab: string;
    /** Řádek pod názvem: k čemu to je a kolik je v tom úloh (`{tasks}` = počet i se slovem). NETLAB, DBLAB ani
     *  ALGOLAB cizímu učiteli název nic neřekne (21. 12. 2026, dřív „jménem či kódem“ – to je v návodu Jak zadat). */
    simNoteWindows: string;
    simNoteMacos: string;
    simNoteDilna: string;
    /** DBLAB je v angličtině anglicky (`?z=en`), proto vlastní řádek místo „in Czech“. */
    simNoteDblab: string;
    /** ALGOLAB je jen česky; počet hodin místo úloh. */
    simNoteAlgolab: string;
    /** Štítek vpravo na tlačítku simulátoru. */
    simOpen: string;
    /**
     * Návod „Jak zadat simulátor nebo lab žákům“ pod tlačítky simulátorů (rada
     * 26. 10. 2026). Cizí učitelé simulátor zadávají přes Teams a adresa se
     * jim slepila s textem úkolu (/windowsPostup:1.Přihlas… v Analytics).
     * `zadatText` je zadání ke zkopírování: `{nazev}` a `{url}` se doplní,
     * adresa stojí na vlastním řádku, aby se neslepila.
     */
    zadatTitle: string;
    zadatKroky: string[];
    zadatText: string;
    /** Totéž pro Síťovou dílnu: nemá tlačítko Úkoly ani Moje výsledky. */
    zadatTextDilna: string;
    /** Totéž pro DBLAB: lekce a Moje výsledky jsou v panelu Kurz SQL. */
    zadatTextDblab: string;
    /** Totéž pro ALGOLAB: hodina se vybírá vlevo, kód postupu je jen k pokračování (hodnotí se hodina 8). */
    zadatTextAlgolab: string;
    zadatCopy: string;
    zadatCopied: string;
    /**
     * „Co je nového v simulátorech a labech“ pod návodem k zadání (31. 10. 2026, cvičení
     * Síť a poruchy). Cizí učitelé mají simulátory v zadáních, ať vidí, co se
     * změnilo a co ne. Nejnovější položka nahoře.
     */
    novinkyTitle: string;
    novinky: string[];
    /** Popisek nad odkazy na čtení (komponenta `Ctenie`). */
    reading: string;
    ctaLessons: string;
    ctaContact: string;
    scroll: string;
  };
  about: {
    kicker: string;
    heading: string;
    paragraphs: string[];
    eduTitle: string;
    expTitle: string;
    interestsTitle: string;
    badgesTitle: string;
    interests: string[];
    /** Popisek konce otevřeného období („nyní"). */
    nyni: string;
    education: TimelineItem[];
    experience: TimelineItem[];
  };
  /** Pozn.: sekce „Výuka" byla z homepage odstraněna (duplicitní plány 1S/1P,
      pro cizího učitele bez užitku). Texty i COURSES zůstávají – COURSES
      dodává bance názvy témat a oborů, takže se NESMÍ smazat.

      POZOR: řetězce v `lessons` se dnes NIKDE nevykreslují (`tr.lessons` nikdo
      nečte, vlastní texty má i stránka 404). Než se sekce vrátí, projdi je –
      tón se mezitím posunul k tykání a k prvnímu člověku. */
  lessons: {
    kicker: string;
    heading: string;
    intro: string;
    subject: string;
    pick: string;
    goalLabel: string;
    topicsLabel: string;
    materialsLabel: string;
    noMaterials: string;
    soon: string;
    teacherNoteLabel: string;
    audienceTeacher: string;
    audienceStudent: string;
    audienceBoth: string;
  };
  /** Sekce „Nejen do informatiky" – hodiny z banky použitelné i v jiných předmětech. */
  aihub: {
    kicker: string;
    heading: string;
    badge: string;
    intro: string;
    /** Popisky polí šablony z kapitoly 10.1 projektového záměru. */
    labelCil: string;
    labelNastroj: string;
    labelOvereni: string;
    /** Kolik času postup ušetřil – měřítko, podle kterého se sem věci vybírají. */
    labelUspora: string;
    labelReflexe: string;
    labelDoporuceni: string;
    labelPrilohy: string;
    /** Nadpisy tří fází, podle kterých se sekce dělí. */
    fazePred: string;
    fazePo: string;
    /** Štítek na kartě: vyplatilo se, nebo ne. */
    vysledekVyplatilo: string;
    vysledekNevyplatilo: string;
    /** Řádek o označení a licenci pod seznamem. */
    licenceNote: string;
    countOne: string;
    countFew: string;
    countMany: string;
  };
  /**
   * Sekce pro školní poradenská pracoviště (Karel 13. 11. 2026): výchovní a
   * kariéroví poradci, školní psychologové, metodici prevence. Zatím jedna
   * kategorie s jedním nástrojem; u nástroje je rovnou vidět, co to je a jak
   * se to používá, ne až po rozkliknutí jako v AI Hubu.
   */
  poradenstvi: {
    kicker: string;
    heading: string;
    intro: string;
    labelCo: string;
    labelJak: string;
    labelPouziti: string;
    labelPozor: string;
    items: {
      kategorie: string;
      what: string;
      tools: {
        name: string;
        url: string;
        co: string;
        kroky: string[];
        pouziti: string;
        pozor: string;
        /** Kdy jsem nástroj naposledy ověřil („2026-11“). */
        overeno: string;
      }[];
    }[];
  };
  cross: {
    kicker: string;
    heading: string;
    /** Odznak u nadpisu – přizná, že sekce teprve vzniká. */
    badge: string;
    intro: string;
    note: string;
    /** Výzva v poslední (šedé) dlaždici – sběr od kolegů přímo ve vizuálu. */
    inviteTitle: string;
    inviteText: string;
    materialsLabel: string;
    toolsLabel: string;
    download: string;
    back: string;
    /**
     * Dlaždice = PŘEDMĚT. `tool` odkazuje na téma v bance (vlastní materiály),
     * `tools` jsou ověřené externí nástroje – u každého je `note` s tím, co
     * učitele může zaskočit (účty, jazyk, expirace odkazu, limity).
     */
    items: {
      subject: string;
      what: string;
      icon: string;
      tool?: string;
      tools?: {
        name: string;
        url: string;
        why: string;
        note: string;
        /** Kdy jsem nástroj naposledy ověřil („2026-10“). Bez údaje platí `OVERENO_PUVODNE`. */
        overeno?: string;
      }[];
    }[];
  };
  /**
   * Nástroje uvnitř AI Hubu – ROZCESTNÍK vedle ověřených výstupů.
   *
   * Vykresluje se v `AiHub.tsx` pod výstupy, ne jako vlastní sekce: Karel to
   * chtěl mít pohromadě („Vlož to do AI Hubu a AI nástroje smaž“).
   *
   * Hub si tím ale musí ohlídat vlastní slib: měřené jsou jen výstupy. Že
   * nástroje měřené nejsou, říká `aihub.intro`; pod výstupy se blok oddělí
   * čarou a nadpisem. O ušetřeném čase tu nepadne ani slovo.
   *
   * `navod` je stručný první krok: čím začít, aby to dalo použitelný výsledek.
   * `note` drží konvenci celého webu – co člověka po kliknutí čeká: účet,
   * jazyk, limit, cookies.
   */
  nastroje: {
    /** Nadpis nad dlaždicemi – ukáže se jen pod ověřenými výstupy, ať nesplynou. */
    heading: string;
    zavrit: string;
    /** Popisky nad dvěma texty u nástroje – bez nich karta splyne v odstavec. */
    labelNavod: string;
    labelPouziti: string;
    /**
     * První dlaždice: nástroje, které učitel otevře a používá hned. Jen jména
     * z ostatních kategorií; musí být v jazyce stránky a bez účtu.
     */
    hned: { kategorie: string; what: string; nazvy: string[] };
    /** Atribuce: výběr kategorií vznikl podle databáze na aidetem.cz. */
    credit: string;
    creditUrl: string;
    items: {
      kategorie: string;
      what: string;
      icon: "kniha" | "chat" | "obraz" | "trida" | "stavba";
      tools: {
        name: string;
        url: string;
        why: string;
        /** Jazyk rozhraní a účet – to, co rozhoduje dřív než popis. Musí sedět s `note`. */
        stitky: string;
        /** Čím začít, aby první pokus dal použitelný výsledek. */
        navod: string;
        /** Na co to učitel reálně nasadí – konkrétní situace z jeho týdne. */
        pouziti: string;
        note: string;
        /** Kdy jsem nástroj naposledy ověřil („2026-10“). Bez údaje platí `OVERENO_PUVODNE`. */
        overeno?: string;
      }[];
    }[];
  };
  /**
   * Stránka o zpracování údajů (`/soukromi`).
   *
   * Nestojí na homepage jako sekce, i když web je jinak one-page: tohle se
   * nečte při procházení, ale když někdo hledá konkrétní odpověď, a odkazuje
   * se na to z patičky i ze zamykací obrazovky prostředí.
   *
   * Text vychází z `NAVRH-ZPRACOVANI-UDAJU.md` a popisuje SKUTEČNOST, ne
   * záměr: účty žáků byly zrušené (`2a29fef`) a Karel 4. 9. 2026 smazal
   * i databázi v Upstashi. Kdyby se na web někdy vrátilo cokoli, co se ukládá
   * na server, musí se tenhle text změnit DŘÍV, než to půjde ven.
   *
   * Poštovní adresa tu není schválně – Karel to jako provozovatel rozhodl
   * 6. 9. 2026 a kontaktem je e-mail.
   */
  soukromi: {
    title: string;
    intro: string;
    updated: string;
    zpet: string;
    sekce: { nadpis: string; odstavce: string[] }[];
  };
  materials: {
    kicker: string;
    heading: string;
    sub: string;
  };
  contact: {
    kicker: string;
    heading: string;
    intro: string;
    school: string;
    addressLabel: string;
    emailLabel: string;
    emailPersonalLabel: string;
    phoneLabel: string;
    cabinetLabel: string;
    consultLabel: string;
    consultValue: string;
    mapLink: string;
    socialsTitle: string;
  };
  /**
   * Podpora Nadačního fondu P3tule (Karel 23. 11. 2026): materiály jsou zdarma,
   * kdo chce poděkovat, může přispět fondu. Karta s motýlem v Kontaktu
   * (`#podpora`), krátký řádek v úvodu a v patičce.
   */
  podpora: {
    nadpis: string;
    text: string;
    /** Krátké představení fondu – podle jeho webu p3tule.cz (čteno 23. 11. 2026). */
    fond: string;
    tlacitko: string;
    obrazekAlt: string;
    /** Úvod vlevo pod tlačítkem: velký motýl, tučný nadpis a věta, odkazuje na kartu `#podpora`. */
    uvodNadpis: string;
    uvod: string;
    /** Patička: věta a za ní odkaz `fondOdkaz` na web fondu. */
    paticka: string;
    fondOdkaz: string;
  };
  footer: {
    role: string;
    /** Uvozuje odkaz na licenci, proto končí bez tečky. */
    rights: string;
    affiliation: string;
    /** Přiznání AI u ikon – Karel to učí v hodině 8 grafiky, web to má dodržet. */
    ikonyAI: string;
    licenseName: string;
    /** Odkaz na text licence – česká i anglická verze mají vlastní „deed“. */
    licenseHref: string;
    analytics: string;
    /** Odkaz na `/soukromi`. V patičce schválně hned za větou o měření. */
    soukromiOdkaz: string;
    top: string;
    sqlCourse: string;
    windows: string;
    macos: string;
  };
  ui: { theme: string; animaceVypnout: string; animaceZapnout: string };
};

/**
 * Kdy byly ověřené nástroje bez vlastního údaje `overeno` – celý původní
 * výběr pro předměty i AI Hub jsem procházel v srpnu 2026. Nový nebo znovu
 * prověřený nástroj dostane vlastní datum (audit 4. 10. 2026: jedno společné
 * datum stárne u všech naráz).
 */
export const OVERENO_PUVODNE = "2026-08";

/** „Ověřeno 8/2026“ / „Checked 8/2026“. */
export function overenoText(overeno: string | undefined, lang: Lang): string {
  const [rok, mesic] = (overeno ?? OVERENO_PUVODNE).split("-");
  const kdy = `${Number(mesic)}/${rok}`;
  return lang === "en" ? `Checked ${kdy}` : `Ověřeno ${kdy}`;
}

export const t: Record<Lang, Dict> = {
  cs: {
    nav: {
      about: "O mně",
      lessons: "Výuka",
      contact: "Kontakt",
      bank: "Materiály do informatiky",
      spp: "ŠPP",
      brand: "Materiály do výuky",
      brandSub: "Karel Hlas · SPŠ Tábor",
    },
    hero: {
      badge: "Materiály do výuky · zdarma",
      headline: "Hotové přípravy a materiály nejen do informatiky",
      role: "Učitel informatiky a angličtiny",
      tagline:
        "Pro střední školy. Moje soubory si stáhneš i upravíš zdarma; virtuální Windows a macOS běží rovnou v prohlížeči. Cvičebnice k Office je tu celá i s řešeními a autoři jsou u ní uvedení.",
      byline: "Připravuje Karel Hlas · učitel informatiky na SPŠ Tábor",
      stats: "{files} souborů · {topics} témat · všechny ročníky SŠ",
      simulators: "Simulátory a laby v prohlížeči",
      simWindows: "Virtuální Windows 11",
      simMacos: "Virtuální macOS",
      simDilna: "NETLAB",
      simDblab: "DBLAB",
      simAlgolab: "ALGOLAB",
      simNoteWindows: "ovládání systému · {tasks}",
      simNoteMacos: "srovnání s Windows · {tasks}",
      simNoteDilna: "oprav síť · {tasks}",
      simNoteDblab: "kurz SQL · {tasks}",
      simNoteAlgolab: "algoritmy · {tasks}",
      simOpen: "Spustit",
      zadatTitle: "Jak zadat simulátor nebo lab žákům",
      zadatKroky: [
        "Zkopíruj hotové zadání níž a vlož ho do Teams nebo Classroomu. Adresa je v něm na samostatném řádku, aby se neslepila s textem.",
        "Žáci pracují na počítači s myší (na telefonu to nejde). Přihlásí se jménem a příjmením, nic se jim nezakládá. Ve Windows a na Macu jsou úlohy v tlačítku Úkoly vpravo dole, v NETLABu zakázky v levém panelu, v DBLABu lekce v panelu Kurz SQL. Odškrtávají se samy.",
        "Na konci hodiny ti žák pošle kód postupu jako odpověď. Ve Windows a na Macu ho najde v panelu Úkoly pod Moje výsledky, v NETLABu pod tlačítkem Kód postupu nahoře, v DBLABu pod Moje výsledky v panelu Kurz SQL. Práce se ukládá jen v prohlížeči. Na jiném počítači může pokračovat, když se místo jménem přihlásí kódem postupu.",
        "Kódy vlož do Přehledu třídy. Ve Windows a na Macu je v panelu Úkoly, v NETLABu dole v levém panelu (Pro učitele: Přehled třídy), v DBLABu v nabídce Nápověda. Stačí celé zprávy, kódy se v nich najdou samy. Přehled stáhneš do Excelu.",
        "ALGOLAB je jinak: hodiny 1–7 se nehodnotí, kód postupu v Moje práce slouží žákovi jen k pokračování. Známku dává hodina 8. Otevři ji, v části Pro vyučující vytvoř zadání a pošli žákům text pro třídu. Jejich odevzdané zprávy vyhodnotíš tamtéž.",
      ],
      zadatText:
        "Úkol: {nazev}\n\nOtevři na počítači (ne v telefonu) tuto adresu:\n\n{url}\n\n1. Přihlas se svým jménem a příjmením.\n2. Vpravo dole klikni na Úkoly a plň úlohy – odškrtávají se samy.\n3. Na konci klikni v panelu Úkoly na Moje výsledky, zkopíruj kód postupu a pošli mi ho jako odpověď.\n",
      zadatTextDilna:
        "Úkol: {nazev}\n\nOtevři na počítači (ne v telefonu) tuto adresu:\n\n{url}\n\n1. Přihlas se svým jménem a příjmením.\n2. Vlevo vyber zakázku a plň ji – hotové se odškrtávají samy.\n3. Na konci klikni nahoře na Kód postupu, zkopíruj ho a pošli mi ho jako odpověď.\n",
      zadatTextDblab:
        "Úkol: {nazev}\n\nOtevři na počítači (ne v telefonu) tuto adresu:\n\n{url}\n\n1. Přihlas se svým jménem a příjmením.\n2. Plň lekce v panelu Kurz SQL – splněné úkoly se odškrtávají samy.\n3. Na konci klikni v panelu Kurz SQL na Moje výsledky, zkopíruj kód postupu a pošli mi ho jako odpověď.\n",
      zadatTextAlgolab:
        "Úkol: {nazev}\n\nOtevři na počítači (ne v telefonu) tuto adresu:\n\n{url}\n\n1. Přihlas se svým jménem a příjmením.\n2. Vlevo vyber hodinu, kterou máš zadanou, a projdi ji až do konce.\n3. Chceš pokračovat na jiném počítači? Klikni nahoře na Moje práce, zkopíruj kód postupu a při přihlášení ho vlož místo jména.\n",
      zadatCopy: "Zkopírovat zadání",
      zadatCopied: "Zkopírováno",
      novinkyTitle: "Co je nového v simulátorech a labech",
      novinky: [
        "Prosinec 2026: přibyl ALGOLAB, algoritmická dílna na osm hodin (efektivita algoritmů, rozděl a panuj, dynamické programování, heuristiky, grafy, laboratoř efektivity a závěrečné ověření se známkou). Běží jen česky.",
        "Listopad 2026: kurz SQL se nově jmenuje DBLAB. Adresa /sql, lekce i kódy postupu jsou beze změny. Ve Windows, na Macu, v NETLABu i v DBLABu jde v práci pokračovat rovnou při přihlášení. Kdo je tu poprvé, napíše jméno, kdo pokračuje z jiného počítače, vloží místo jména svůj kód postupu. Odškrtnou se mu splněné úlohy, soubory, plocha ani rozdělaná práce se nepřenesou. V DBLABu se jméno nově píše hned na začátku, ne až v Moje výsledky.",
        "Síťové úlohy jsem ze simulátoru Windows vyndal, jsou teď v NETLABu v tématu Digitální gramotnost: 20 zakázek se schématem domácí sítě, Terminálem a routerem. U pěti poruch si žák tipne, kde je chyba, doloží to příkazy, opraví ji a opravu ověří.",
        "Kódy se síťovými úlohami (WSIT1- i WIN1-) Přehled třídy čte dál a ukáže je v sekci NETLAB. Rozdělaná práce se v tomtéž prohlížeči přenese do NETLABu sama.",
        "Beze změny: 33 úloh Windows, úlohy macOS a formát kódu postupu. Kódy, které už žáci odevzdali, Přehled třídy čte stejně jako dřív.",
      ],
      reading: "Zajímavé články",
      ctaLessons: "Procházet materiály",
      ctaContact: "O mně",
      scroll: "Materiály",
    },
    about: {
      kicker: "O mně",
      heading: "Učitel, kterého baví technologie",
      paragraphs: [
        "Učím informatiku a angličtinu na SPŠ strojní a stavební v Táboře. Vystudoval jsem zdejší Technické lyceum a učitelství na Pedagogické fakultě Jihočeské univerzity.",
        "Ve výuce hledám praktické a srozumitelné cesty, jak žákům přiblížit moderní technologie. Mimo školu mě baví tvorba webů, programování a bowling.",
      ],
      eduTitle: "Vzdělání",
 nyni: "nyní",
      expTitle: "Praxe",
      interestsTitle: "Co mě baví",
      badgesTitle: "Certifikáty a odznaky",
      interests: ["Moderní technologie", "Vzdělávání", "Tvorba webů", "Programování", "Bowling"],
      education: [
        {
          period: "2015–2019",
          od: 2015,
          do: 2019,
          place: "SPŠ strojní a stavební, Tábor",
          detail: "Technické lyceum – programování a robotika",
        },
        {
          period: "2019–2022",
          od: 2019,
          do: 2022,
          place: "Pedagogická fakulta JČU",
          detail: "Bc. – učitelství informatiky a angličtiny pro 2. stupeň",
        },
        {
          period: "2024–2026",
          od: 2024,
          do: 2026,
          place: "Pedagogická fakulta JČU",
          detail: "Mgr. – učitelství informatiky a angličtiny pro 2. stupeň",
        },
      ],
      experience: [
        {
          period: "2022–2024",
          od: 2022,
          do: 2024,
          place: "ZŠ a MŠ Malšice, okres Tábor",
          detail: "Asistent pedagoga, poté učitel informatiky na 2. stupni",
        },
        {
          period: "2024 – nyní",
          od: 2024,
          do: null,
          place: "SPŠ strojní a stavební, Tábor",
          detail: "Učitel informatiky a angličtiny",
        },
      ],
    },
    lessons: {
      kicker: "Ověřeno ve výuce",
      heading: "Výuka informatiky",
      intro:
        "Takhle vypadá moje výuka v praxi – vyber si ročník a rozbalí se časová osa témat, kterými se svými třídami během roku projdeme.",
      subject: "Informatika",
      pick: "Klikni pro zobrazení časové osy",
      goalLabel: "Cíl",
      topicsLabel: "Co probereme",
      materialsLabel: "Materiály",
      noMaterials: "Materiály sem postupně doplním.",
      soon: "brzy",
      teacherNoteLabel: "Pro učitele",
      audienceTeacher: "Pro učitele",
      audienceStudent: "Pro žáky",
      audienceBoth: "Pro učitele i žáky",
    },
    aihub: {
      kicker: "AI Hub",
      heading: "Jak si s AI ušetřit čas kolem hodiny",
      badge: "Nová sekce",
      intro:
        "Nástroje na přípravu, opravování a vyhodnocování a pár věcí, které jde pustit rovnou žákům. U každého je napsané, čím začít a na co ho nasadit. Ověřené postupy přibydou, až je odučím, i s tím, kolik času opravdu ušetřily.",
      labelCil: "Co bylo potřeba udělat",
      labelNastroj: "AI nástroj a postup",
      labelOvereni: "Na čem jsem to zkusil",
      labelUspora: "Kolik času to ušetřilo",
      labelReflexe: "Co fungovalo a co ne",
      labelDoporuceni: "Za jakých podmínek to převzít",
      labelPrilohy: "Přílohy",
      vysledekVyplatilo: "Vyplatilo se",
      vysledekNevyplatilo: "Nevyplatilo se",
      fazePred: "Před hodinou",
      fazePo: "Po hodině",
      licenceNote:
        "AI Hub vzniká na Střední průmyslové škole strojní a stavební Tábor v rámci mé práce koordinátora ICT. Vkládám sem vlastní materiály, nebo cizí se svolením autora; sdílejí se pod stejnou licencí jako zbytek webu.",
      countOne: "výstup",
      countFew: "výstupy",
      countMany: "výstupů",
    },
    poradenstvi: {
      kicker: "Poradenství",
      heading: "Školní poradenská pracoviště",
      intro:
        "Pro výchovné a kariérové poradce, školní psychology a metodiky prevence. U každého nástroje je napsané, co to je, jak se to používá a na co si dát pozor.",
      labelCo: "Co to je",
      labelJak: "Jak to použít",
      labelPouziti: "K čemu se hodí v poradenství",
      labelPozor: "Na co pozor",
      items: [
        {
          kategorie: "Kariérové poradenství",
          what: "Hledání práce po škole: čtení inzerátu, životopis na konkrétní pozici, příprava na pohovor.",
          tools: [
            {
              name: "career-ops",
              url: "https://career-ops.org",
              co: "Open-source AI agent pro hledání práce (licence MIT, zdarma, bez účtu). Neběží na webu, ale na vlastním počítači uvnitř AI asistenta v terminálu (Claude Code, Codex, OpenCode a další). Porovná inzerát s životopisem a ohodnotí ho od 1 do 5 i s odůvodněním a s tím, co v životopisu chybí. Připraví životopis upravený na danou pozici (PDF), návrh odpovědí do přihlášky a přípravu na pohovor a vede přehled podaných přihlášek. Nic sám neodešle, přihlášku posílá člověk.",
              kroky: [
                "Na počítači musí být Node.js 22.13 nebo novější, Git a AI asistent v terminálu (Claude Code, Codex, OpenCode…). Zdarma to jde s OpenCode a bezplatným poskytovatelem AI.",
                "V terminálu ve složce, kam to chceš dát, spusť `npx @santifer/career-ops init` a pak `cd career-ops`.",
                "Spusť AI asistenta (třeba `claude`). Před prvním hodnocením se na pár minut vyptá na životopis, hledané pozice, plat a místo.",
                "Vlož odkaz na inzerát nebo jeho text (v Claude Code: `/career-ops auto-pipeline` a odkaz). Asi za dvě minuty je hodnocení, zpráva ve složce `reports` a upravený životopis ve složce `output`.",
              ],
              pouziti:
                "Spíš do rukou poradce než celé třídě. Na jednom inzerátu s maturantem, který po škole hledá práci, projdeš, co nabídka chce, co v jeho životopisu chybí a jak se připravit na pohovor. Zpráva cituje konkrétní řádky inzerátu i životopisu, takže je o čem mluvit.",
              pozor:
                "Je to nástroj pro dospělé uchazeče, ne hotová aplikace pro žáky: chce terminál a AI asistenta s účtem, který má vlastní podmínky a věkové limity (Claude například od 18 let). Životopis jsou osobní údaje a odchází k poskytovateli AI; nezůstane na počítači jen s místním modelem, který potřebuje výkonný počítač. Web a návody jsou anglicky a prohledávané portály hlavně zahraniční, český inzerát se dá vložit odkazem nebo textem. Projekt je zdarma; stránka, která za career-ops chce peníze, je jiný produkt.",
              overeno: "2026-11",
            },
          ],
        },
      ],
    },
    cross: {
      kicker: "Pro ostatní předměty",
      heading: "Nejen do informatiky",
      badge: "Nová sekce",
      intro:
        "Digitální dovednosti se podle nových osnov učí napříč předměty, ne jen v informatice. Klikni na svůj předmět – najdeš u něj nástroje do hodiny a u každého je napsané, jestli potřebuje účet, jestli je česky a co tě při první hodině zaskočí. Cvičebnici k Wordu a Excelu najdeš v bance materiálů nahoře.",
      note:
        "U každého nástroje je, kdy jsem ho naposledy ověřil – u cloudových služeb se podmínky mění, před hodinou si je proklikni. Učíš jiný předmět a něco ve výuce používáš? Napiš mi, rád to sem doplním a uvedu tě jako autora.",
      inviteTitle: "Chybí tu tvůj předmět?",
      inviteText: "Napiš mi, co ve svých hodinách používáš.",
      // Dřív tu byly jen odkazy k autorovi; od nahrání cvičebnice k Office
      // jsou to skutečné soubory ke stažení. Popisek zůstává obecný, protože
      // u některých předmětů jsou pořád jen nástroje.
      materialsLabel: "Materiály k předmětu",
      toolsLabel: "Nástroje do hodin",
      download: "Stáhnout",
      back: "Zavřít předmět",
      items: [
        {
          subject: "Český jazyk",
          icon: "cesky-jazyk",
          what: "Četba a práce s vlastním textem: e-knihy ke stažení, nechat si text přečíst nahlas a opravit ho. K tomu psaní všemi deseti.",
          tools: [
            {
              name: "eKnihy zdarma",
              url: "https://eknihyzdarma.cz/",
              why: "Přes 3 400 e-knih ke stažení (EPUB, PDF, MOBI) – česká a světová klasika, sekce Povinná četba a Rozbory děl.",
              note: "Zdarma, bez registrace, česky, s reklamou. Licenci u knih web neuvádí a vedle volných děl nabízí i české překlady, které můžou být ještě chráněné autorským zákonem. Na úvodní stránce mezi nejstahovanějšími bývají i tituly pro dospělé – žákům dávej odkaz rovnou na konkrétní knihu.",
              overeno: "2026-10",
            },
            {
              name: "AgileFingers",
              url: "https://agilefingers.com/cs",
              why: "Psaní všemi deseti – kurz od základů, opisování textů, hry a test rychlosti.",
              note: "Zdarma a bez přihlášení, celé česky. Na stránkách běží reklama. Učitelská zóna se třídami a zadáváním úkolů účet chce, samotné procvičování ne.",
            },
            {
              name: "Asistivní čtečka ve Wordu",
              url: "https://support.microsoft.com/cs-cz/accessibility/word/use-immersive-reader-in-word",
              why: "Přečte žákovi jeho vlastní text nahlas, rozdělí slova na slabiky a nechá číst po jednom řádku – opakování a krkolomné věty se tak slyší, i když je oko přehlédne.",
              note: "Součást Office 365, nic dalšího se nezakládá: Zobrazení → Asistivní čtečka, ve Wordu na počítači i na webu. U češtiny umí předčítání, slabiky a překlad, slovní druhy ne.",
              overeno: "2026-10",
            },
          ],
        },
        {
          subject: "Angličtina",
          icon: "anglictina",
          what: "Vlastní psaný projev v odborné angličtině: napsat pracovní e-mail nebo popis výrobku, dostat zpětnou vazbu a opravit ho.",
          tools: [
            {
              name: "Write & Improve (Cambridge)",
              url: "https://writeandimprove.com/",
              why: "Žák napíše krátký text, třeba pracovní e-mail, dostane automatickou zpětnou vazbu, opraví ho a pošle znovu. U každé opravy řekne, proč ji udělal.",
              note: "Zdarma a bez registrace; profil je potřeba jen na uložení práce. Odhad úrovně podle CEFR je orientační, ne známka. Rozhraní anglicky. Placené jsou Test Zone a Class View na správu třídy.",
              overeno: "2026-10",
            },
            {
              name: "LanguageTool",
              url: "https://languagetool.org/",
              why: "Kontrola gramatiky, pravopisu a stylu anglického textu – podnět k vlastní opravě. Žák u jedné opravy vysvětlí, proč ji přijal, a u jiné, proč ne.",
              note: "Základní kontrola zdarma a bez účtu, plná verze placená. Text se odesílá do jejich služby, takže nevkládej nic osobního. Češtinu nepodporuje.",
              overeno: "2026-10",
            },
          ],
        },
        {
          subject: "Matematika",
          icon: "matematika",
          what: "Tabulky, vzorce a grafy. Data, na kterých je vidět, k čemu funkce a procenta jsou.",
          tools: [
            {
              name: "GeoGebra",
              url: "https://www.geogebra.org/calculator",
              why: "Grafy funkcí, geometrie a dynamické konstrukce.",
              note: "Zdarma, bez účtu, celé česky. Web si vyžádá souhlas s reklamou – u nezletilých to zvaž předem.",
            },
            {
              name: "Desmos",
              url: "https://www.desmos.com/calculator",
              why: "Rychlá grafická kalkulačka a regrese z naměřených dat.",
              note: "Zdarma, bez účtu. Rozhraní je česky jen zčásti, přihlašování zůstává anglicky.",
            },
            {
              name: "Realistické učebnice – matematika",
              url: "http://www.realisticky.cz/ucebnice.php?id=2",
              why: "Středoškolská matematika rozepsaná po vyučovacích hodinách: ke každé lekce s výkladem a příklady. Autor Martin Krynický je učitel, učebnice průběžně aktualizuje.",
              note: "Zdarma, bez reklam, česky, bez účtu (účet je jen pro přispěvatele). Lekce jsou PDF ke stažení. Web běží jen přes HTTP, prohlížeč proto ukáže „Nezabezpečeno“; nic se na něm nezadává.",
              overeno: "2026-10",
            },
            {
              name: "Příklady.eu",
              url: "https://www.priklady.eu/cs/index",
              why: "Sbírka řešených příkladů k učivu SŠ, rozdělená podle témat – od rovnic a funkcí po derivace a integrály. Hodí se na procvičení a na hledání příkladů do písemky.",
              note: "Zdarma, bez účtu, česky (i slovensky, anglicky a německy). Web je s reklamou a chce souhlas s cookies.",
              overeno: "2026-10",
            },
          ],
        },
        {
          subject: "Fyzika",
          icon: "fyzika",
          what: "Simulace, na kterých žák mění jednu veličinu a sleduje, co to udělá. K tomu rozbor vlastního měření.",
          tools: [
            {
              name: "PhET",
              url: "https://phet.colorado.edu/cs/",
              why: "Mechanika, elektřina, optika, termika – simulace k měření a hypotézám.",
              note: "Zdarma, bez účtu, od University of Colorado. Všech 119 simulací je česky.",
            },
            {
              name: "Falstad Circuit Simulator",
              url: "https://www.falstad.com/circuit/",
              why: "Elektrické obvody s okamžitým průběhem napětí a proudu.",
              note: "Zdarma, bez účtu. Výchozí je angličtina; češtinu přepneš v nabídce Možnosti → Change Language, ale překlad není úplný.",
            },
            {
              name: "oPhysics",
              url: "https://ophysics.com/",
              why: "Simulace v GeoGebře od kinematiky přes vlny a světlo po elektřinu a tekutiny, u každé krátký popis. Autor Tom Walsh je učitel fyziky v důchodu.",
              note: "Zdarma, bez účtu, bez reklam, anglicky. Autor dovoluje použití pro neziskovou výuku. Simulace se načítají z geogebra.org, školní filtr ji musí pouštět.",
              overeno: "2026-11",
            },
            {
              name: "Fyzika ve škole (Vaščák)",
              url: "https://www.vascak.cz/physicsanimations.php?l=cz",
              why: "Animace a simulace po kapitolách od mechaniky po jadernou fyziku. Třeba u Ohmova zákona nastavíš napětí a odpor a hned vidíš proud na měřáku i v grafu. Autor Vladimír Vaščák.",
              note: "Zdarma, bez účtu, česky i anglicky. V bočních sloupcích běží reklama, při promítání ji uvidí celá třída. Web si nejdřív vyžádá souhlas s cookies; odmítneš ho přes Manage options → Confirm choices. Autor dovoluje z animací dělat videa a snímky obrazovky.",
              overeno: "2026-11",
            },
            {
              name: "GeoGebra",
              url: "https://www.geogebra.org/calculator",
              why: "Zpracování naměřených dat, graf a regrese.",
              note: "Zdarma, bez účtu, česky. Web si vyžádá souhlas s reklamou.",
            },
            {
              name: "Tracker Online",
              url: "https://opensourcephysics.github.io/tracker-online/",
              why: "Rozbor pohybu z videa: nastavíš měřítko, klikáš polohu předmětu snímek po snímku a dostaneš graf polohy na čase.",
              note: "Zdarma a open source, běží v prohlížeči bez instalace a bez účtu. Video musí být MP4 (H.264) – MOV nebo AVI z telefonu je potřeba předem převést. Desktopový Tracker umí česky, u online verze jsem češtinu neověřil. Kameru povolovat nemusíš, stačí otevřít hotové video.",
              overeno: "2026-10",
            },
            {
              name: "CODAP",
              url: "https://codap.concord.org/app/",
              why: "Průzkum vlastních naměřených dat: vybereš řádky v tabulce a hned je vidíš v grafu, a naopak. Na tom se dá ukázat, které body výsledek táhnou a že vztah dvou veličin ještě neříká, co je příčina.",
              note: "Zdarma, bez účtu; práci uložíš jako soubor do počítače, na Google Disk jen s účtem Google. Rozhraní anglicky, česky jsem ho nenašel. Na počítači; na tabletu s omezeními, na telefonu ne.",
              overeno: "2026-10",
            },
            {
              name: "Encyklopedie fyziky",
              url: "http://fyzika.jreichl.com",
              why: "Multimediální encyklopedie fyziky (Jaroslav Reichl): výklad středoškolské fyziky po tematických celcích, s obrázky, zvuky a videi – na opakování a samostudium.",
              note: "Zdarma, bez účtu, česky, bez reklam. Web se od roku 2012 nemění a běží jen přes nezabezpečené HTTP (certifikát HTTPS vypršel), takže prohlížeč ukáže „Nezabezpečeno“ a přísnější školní filtr ho může zablokovat. Nic se na něm nezadává, čtení to neohrožuje.",
              overeno: "2026-10",
            },
            {
              name: "Realistické učebnice – fyzika",
              url: "http://www.realisticky.cz/ucebnice.php?id=1",
              why: "Středoškolská fyzika po vyučovacích hodinách od kinematiky dál: ke každé lekce s výkladem a příklady, místy i tabulky v Excelu. Autor Martin Krynický, průběžně aktualizováno.",
              note: "Zdarma, bez reklam, česky, bez účtu. Lekce jsou PDF ke stažení. Web běží jen přes HTTP, prohlížeč proto ukáže „Nezabezpečeno“; nic se na něm nezadává.",
              overeno: "2026-10",
            },
            {
              name: "Příklady.eu",
              url: "https://www.priklady.eu/cs/index",
              why: "Sbírka řešených příkladů k učivu SŠ, rozdělená podle témat – od kinematiky po elektřinu a magnetismus. Hodí se na procvičení a na hledání příkladů do písemky.",
              note: "Zdarma, bez účtu, česky (i slovensky, anglicky a německy). Web je s reklamou a chce souhlas s cookies.",
              overeno: "2026-10",
            },
          ],
        },
        {
          subject: "Chemie",
          icon: "chemie",
          what: "Virtuální laboratoř a odborná databáze látek – příprava před reálným pokusem.",
          tools: [
            {
              name: "PubChem",
              url: "https://pubchem.ncbi.nlm.nih.gov/",
              why: "Databáze látek: vzorce, vlastnosti, bezpečnostní údaje, 3D modely molekul.",
              note: "Zdarma, bez účtu, provozuje americké NCBI. Jen anglicky.",
            },
            {
              name: "ChemCollective",
              url: "https://chemcollective.org/vlabs",
              why: "Virtuální laboratoř: roztoky, titrace, pH, stechiometrie.",
              note: "Zdarma, bez účtu, běží v prohlížeči (žádná Java). Anglicky; licence nedovoluje úpravy ani překlad.",
            },
            {
              name: "MolView",
              url: "https://app.molview.com/",
              why: "Nakreslený vzorec převede rovnou do 3D modelu molekuly.",
              note: "Zdarma, bez účtu. Načítá Google Analytics – při práci s nezletilými to zvaž předem.",
            },
            {
              name: "Chemix",
              url: "https://chemix.org/",
              why: "Žák sestaví schéma laboratorní aparatury z hotových dílů a vysvětlí, k čemu která část je – hodnotí se smysl zapojení, ne hezký obrázek.",
              note: "Základní editor zdarma, celá knihovna dílů je placená. Po přihlášení uloží do cloudu nejvýš 3 schémata zdarma, víc chce předplatné. Anglicky.",
              overeno: "2026-10",
            },
            {
              name: "Příklady.eu",
              url: "https://www.priklady.eu/cs/index",
              why: "Sbírka řešených příkladů k učivu SŠ, rozdělená podle témat – vyčíslování rovnic, chemické výpočty, roztoky a názvosloví anorganických látek. Hodí se na procvičení a na hledání příkladů do písemky.",
              note: "Zdarma, bez účtu, česky (i slovensky, anglicky a německy). Web je s reklamou a chce souhlas s cookies.",
              overeno: "2026-10",
            },
          ],
        },
        {
          subject: "Deskriptivní geometrie",
          icon: "deskriptivni-geometrie",
          what: "Řezy a průniky, které si žák může otočit a ověřit proti rysu.",
          tools: [
            {
              name: "GeoGebra 3D",
              url: "https://www.geogebra.org/3d",
              why: "Průniky rovin s tělesy, řezy, sítě těles, transformace.",
              note: "Zdarma, bez účtu, česky. Ukládání konstrukcí chce přihlášení.",
            },
            {
              name: "SketchUp for Schools",
              url: "https://edu.sketchup.com/",
              why: "Model tělesa a kontrola řezu proti ručně vytvořenému nárysu.",
              note: "Zdarma pro školy, ale musí ho povolit správce školní domény – učitel si to sám nezapne.",
            },
            {
              name: "Online 3D Viewer",
              url: "https://3dviewer.net/",
              why: "Otevře hotový 3D model ze souboru (STL, OBJ, STEP, IFC a další) – žák ho otáčí a porovnává s představou z rysu. Konstruovat se dál dá v GeoGebře.",
              note: "Zdarma, bez účtu. Model se podle autora nikam nenahrává, zpracuje se přímo v prohlížeči. Ovládání je hlavně v ikonách, nápověda anglicky. Na počítači; model jen ukazuje, nekreslí.",
              overeno: "2026-10",
            },
          ],
        },
        {
          subject: "Strojírenství",
          icon: "strojirenstvi",
          what: "Cloudový CAD, čtení cizího modelu a simulace elektroniky.",
          tools: [
            {
              name: "Onshape",
              url: "https://www.onshape.com/en/education/",
              why: "Parametrický CAD v prohlížeči, sestavy a týmová práce nad jedním modelem.",
              note: "Pro školy zdarma, ale každý žák potřebuje vlastní účet. Přihlášení školním Microsoftem je až v placené verzi.",
            },
            {
              name: "Autodesk Viewer",
              url: "https://viewer.autodesk.com/",
              why: "Prohlížení a měření cizího CAD modelu – role technologa nebo zákazníka.",
              note: "Model nahraje učitel s účtem, žák si ho otevře odkazem bez přihlášení. Pozor: odkaz platí 30 dnů.",
            },
            {
              name: "Wokwi",
              url: "https://wokwi.com/",
              why: "Simulace Arduina a ESP32 – zapojení i program bez fyzického hardwaru.",
              note: "Spustí se bez přihlášení. Bez účtu je projekt vázaný na jedno zařízení a je veřejný.",
            },
            {
              name: "Online 3D Viewer",
              url: "https://3dviewer.net/",
              why: "Rychlé otevření dílu ve STEP nebo STL bez cloudu a registrace – učitel pošle soubor, žák si ho prohlédne a otočí.",
              note: "Zdarma, bez účtu. Model se podle autora nikam nenahrává, zpracuje se přímo v prohlížeči. Ovládání je hlavně v ikonách, nápověda anglicky. Na počítači; model jen ukazuje, nekreslí.",
              overeno: "2026-10",
            },
          ],
        },
        {
          subject: "Stavebnictví",
          icon: "stavebnictvi",
          what: "3D model stavby, kontrola cizí dokumentace a rychlý výpočet nosníku.",
          tools: [
            {
              name: "SketchUp for Schools",
              url: "https://edu.sketchup.com/",
              why: "3D modelování staveb a konstrukčních detailů v prohlížeči.",
              note: "Zdarma pro školy, ale musí ho povolit správce školní domény.",
            },
            {
              name: "Autodesk Viewer",
              url: "https://viewer.autodesk.com/",
              why: "Prohlížení modelů a výkresů včetně IFC a Revitu, měření a připomínky.",
              note: "Nahrání vyžaduje účet, prohlížení odkazem ne. Odkaz platí 30 dnů.",
            },
            {
              name: "SkyCiv Beam",
              url: "https://skyciv.com/free-beam-calculator/",
              why: "Kontrola ručního výpočtu nosníku – reakce, momenty, průhyb.",
              note: "Bez registrace. Zdarma spočítá reakce, posouvající síly, ohybové momenty, průhyb a napětí, ale nejvýš se 2 bodovými a 2 spojitými zatíženími a 2 momenty; materiál zadáš jen modulem pružnosti.",
              overeno: "2026-10",
            },
            {
              name: "Online 3D Viewer",
              url: "https://3dviewer.net/",
              why: "Otevře i model budovy v IFC – žák projde, z čeho se model skládá, a porovná ho s představou stavby. Plnou koordinaci BIM nenahradí.",
              note: "Zdarma, bez účtu. Model se podle autora nikam nenahrává, zpracuje se přímo v prohlížeči. Ovládání je hlavně v ikonách, nápověda anglicky. Na počítači; model jen ukazuje, nekreslí.",
              overeno: "2026-10",
            },
          ],
        },
        {
          subject: "Hudební výchova",
          icon: "hudebni-vychova",
          what: "Nástroj, na kterém je harmonie vidět a cítit v rukou dřív, než ji žák umí pojmenovat.",
          tools: [
            {
              name: "Gesture Synth",
              url: "https://gesture-synth-weld.vercel.app/",
              why: "Hraní akordů rukama před kamerou. Levá ruka určuje stupeň (počet prstů I–VII) a náklonem dur nebo moll, pravá obrat a septakord; výška ruky je hlasitost. Do hodiny se hodí přesně na to, co se z tabule vysvětluje těžko – že akord má stupeň, pohlaví a obrat. Žák si vyzkouší I–IV–V–I, uslyší rozdíl mezi durem a mollem jako otočení dlaně a na obratech pozná, že jde pořád o tentýž akord. Vybrat jde tónina i nástroj (smyčce, žestě, tři syntezátory), takže se dá ukázat i to, jak stejná harmonie zní jinou barvou.",
              note: "Zdarma, bez účtu, potřebuje ale povolit kameru a slušné světlo. Rozhraní je anglicky. Sledování rukou běží v prohlížeči (MediaPipe od Googlu) – obraz z kamery se nikam neodesílá, jen se jednorázově stáhne model. Autorem je Eric Wei. Je i režim pro jednu ruku.",
            },
            {
              name: "Song Maker (Chrome Music Lab)",
              url: "https://musiclab.chromeexperiments.com/Song-Maker",
              why: "Žák poskládá krátkou melodii a rytmus v mřížce, hned je slyší, změní pár tónů a porovná, co to udělalo.",
              note: "Zdarma, bez účtu. Funguje na počítači, tabletu i telefonu, nejlíp v Chromu. Kamera ani mikrofon nejsou potřeba.",
              overeno: "2026-10",
            },
            {
              name: "AudioMass",
              url: "https://audiomass.co/",
              why: "Střih a úprava zvuku v prohlížeči – ořez, zeslabení, hlasitost, efekty i nahrávání.",
              note: "Zdarma, bez účtu, open source. Podle autora běží jen v prohlížeči a zvuk nikam neodesílá. Export do MP3 nebo WAV. Anglicky; na nahrávání je potřeba mikrofon, na úpravu hotové nahrávky ne.",
              overeno: "2026-10",
            },
          ],
        },
        {
          subject: "Biologie a geologie",
          icon: "biologie-geologie",
          what: "3D modely, na kterých si žák otočí tělo zvířete, rostlinu nebo buňku a najde, kde která část leží.",
          tools: [
            {
              name: "Živý svět ve 3D",
              url: "https://zivy-svet-ve-3d.karelrejthar.chatgpt.site/",
              why: "Interaktivní atlas 3D modelů: hospodářská zvířata (skot, prase, kur, kůň), plodiny (pšenice, kukuřice, brambor, cukrová řepa, slunečnice), člověk a rostlinná i živočišná buňka. Model jde otáčet a přibližovat, kliknutím vybrat jednu část nebo zapnout celou soustavu (trávicí, cévní, dýchací…) a ukázat ji samostatně. Do hodiny se hodí na stavbu těla a orgánové soustavy – žák vidí, kde co v těle leží a jak to souvisí, což z obrázku v učebnici poznat nejde.",
              note: "Zdarma, bez účtu, česky. Modely se načítají přímo z webu, nic se neposílá jinam. Autorem je Karel Rejthar. Modely pocházejí z otevřených zdrojů a licence je uvedená u každého atlasu. Web se sám označuje jako pracovní katalog bez odborné revize, takže české názvy částí si před hodinou projdi.",
            },
          ],
        },
      ],
    },
    nastroje: {
      heading: "Čím si pomoct při přípravě, opravování a reflexi",
      zavrit: "Zavřít",
      labelNavod: "Jak začít",
      labelPouziti: "K čemu to použiješ",
      credit: "Výběr kategorií vznikl podle databáze AI nástrojů na aidetem.cz.",
      creditUrl: "https://aidetem.cz/databaze-ai-nastroju-a-aplikaci-s-navody/",
      hned: {
        kategorie: "Vyzkoušej hned",
        what: "Česky, zdarma a bez účtu. Otevřeš stránku a za minutu víš, jestli ti to k něčemu je.",
        nazvy: ["ChatGPT", "Zoner AI", "133 tipů – Jak využít AI"],
      },
      items: [
        {
          kategorie: "Kde se to naučit",
          what: "Když to nechceš zkoušet naslepo a hledáš, jak konkrétní věc udělat krok za krokem.",
          icon: "kniha",
          tools: [
            {
              name: "133 tipů – Jak využít AI",
              stitky: "česky · bez účtu",
              url: "https://klatovsky.cz/ai/",
              why: "Online příručka Karla Klatovského, autora učebnic Office. Tipy hledáš podle tématu i nástroje, vše v prostředí Microsoftu.",
              navod:
                "Nečti ji od začátku. Napiš do hledání, co potřebuješ, nebo vyber téma, třeba Příprava výuky. Tipům z částí Nástroje a aplikace a Copilot většinou stačí školní Office 365 a Copilot Chat. Část Microsoft 365 Copilot přeskoč, dokud nevíš, že ho škola platí.",
              pouziti:
                "Když chceš vědět, jak konkrétní věc udělat krok za krokem: test nebo doplňovačka z PDF, paměťové kartičky, plán hodiny, slovní mrak, ale i titulky s překladem nebo předčítání textu žákům, kteří čtou pomaleji.",
              note: "Celý název: 133 tipů – Jak využít AI (nejen) ve školství. Autor je dlouholetý lektor pro školy. Zdarma, česky, bez účtu, na webu autora. Otevře se hned; celá kniha je tam i ke stažení jako PDF (asi 40 MB, 144 stran), to se otevírá déle. Celá kapitola Microsoft 365 Copilot (asi 40 tipů) chce placený doplněk; Copilot Chat ze školního Office 365 je zdarma. Snímky jsou z června 2026 – názvy a obrazovky se můžou měnit, autor sám píše, že nejde o oficiální dokumentaci.",
              overeno: "2026-10",
            },
            {
              name: "Superhuman AI Prompts",
              stitky: "anglicky · bez účtu",
              url: "https://gpt-prompts-directory.netlify.app",
              why: "Přes tisíc hotových zadání pro AI, z toho 48 ke vzdělávání: plán hodiny, rubrika, test. Doplníš třeba předmět a ročník.",
              navod:
                "Pod nadpisem Categories klikni na Education. Zkopíruj zadání a místa v hranatých závorkách, třeba [subject] a [grade level], nahraď předmětem a ročníkem. Vlož ho do Copilotu se školním účtem a na konec připiš „Odpověz česky“.",
              pouziti:
                "Když chceš rychlý první návrh, který pak upravíš: plán hodiny s časy, výstupní lístky, kritéria hodnocení, sadu komentářů k písemné práci nebo aktivitu do třídy.",
              note: "Zdarma a bez účtu. Stránka nabízí odběr newsletteru, k zadáním ho nepotřebuješ. Zadání jsou anglicky a s českým RVP nepočítají, takže ho doplň do kontextu. Knihovna mluví o ChatGPT, ale jsou to obyčejné texty, které jdou vložit i do Copilotu. Některá zadání chtějí odpovědi žáků: vkládej je bez jmen. Provozuje ji newsletter Superhuman AI.",
              overeno: "2026-11",
            },
          ],
        },
        {
          kategorie: "Čím psát",
          what: "Univerzální pomocník na text. Rozdíl mezi nimi je hlavně v tom, k jakému účtu tě pustí škola.",
          icon: "chat",
          tools: [
            {
              name: "Microsoft Copilot",
              stitky: "česky · školní účet",
              url: "https://copilot.microsoft.com",
              why: "Nejblíž tomu, co škola nejspíš už má: se školním účtem Microsoft 365 je to Copilot Chat a zůstaneš v prostředí Microsoftu.",
              navod:
                "Přihlas se školním účtem, ne osobním – ochrana dat platí jen u toho školního. Do prvního zadání dej vždycky tři věci: kdo jsi, pro koho to je a kolik na to máš času („Učím informatiku v prvním ročníku SŠ, potřebuju aktivitu na 20 minut na…“). Bez nich dostaneš obecnou vatu, kterou stejně přepíšeš.",
              pouziti:
                "Na přípravy, které se opakují: z osnovy tématu vygeneruješ pět kontrolních otázek na konec hodiny, zadání navíc pro rychlíky nebo shrnutí na tabuli. Práce žáků do něj neposílej – ani se školním účtem k tomu není důvod.",
              note: "Zdarma, česky. Jestli máš se školním účtem Copilot Chat zapnutý, s ochranou dat a pro koho (učitelé, žáci), rozhoduje správce školního Microsoft 365 – ověř si u něj, jak to má vaše škola nastavené. Osobní Copilot a další placené funkce jsou jiná věc.",
            },
            {
              name: "Google Gemini",
              stitky: "česky · účet Google",
              url: "https://gemini.google.com",
              why: "Volba pro školy, které jedou na Google Workspace; česky umí a drží se v témže účtu jako Disk a Učebna.",
              navod:
                "Přihlas se školním účtem Google. Hlavní výhoda je, že mu můžeš povolit přístup na svůj Disk – pak nemusíš nic vkládat a rovnou řekneš, ať z existujícího materiálu udělá osnovu, otázky nebo shrnutí pro žáky.",
              pouziti:
                "Máš na Disku loňskou prezentaci a potřebuješ z ní letos pracovní list? Necháš ho sáhnout přímo na ten soubor a přepsat ho do úkolů. Ušetří to přepisování, ne přemýšlení – obsah si stejně projdi.",
              note: "Chce účet Google. U žákovských účtů rozhoduje nastavení školy a věková hranice – sám si to žák neodemkne.",
            },
            {
              name: "ChatGPT",
              stitky: "česky · i bez účtu",
              url: "https://chatgpt.com",
              why: "Nejrozšířenější, takže ho žáci nejspíš už znají. Zvládne text i obrázky a česky mluví dobře. Zkusíš ho i bez účtu.",
              navod:
                "Zkusíš ho i bez účtu, jen se ti neuloží historie. Nejrychlejší zisk pro učitele není psaní od nuly, ale úpravy: vlož vlastní hotové zadání a nech si k němu udělat variantu B, klíč nebo tři těžší otázky. S cizím textem si poradí líp než s prázdnou stránkou.",
              pouziti:
                "Nejlíp poslouží na varianty: z hotového testu uděláš skupinu B, z jednoho zadání tři obtížnosti, z dlouhého textu verzi pro žáka, který čte pomaleji.",
              note: "Bez účtu jen omezeně, plné funkce chtějí registraci. Podmínky žádají věk 13+ a u nezletilých souhlas rodiče.",
            },
            {
              name: "Prompts for Education",
              stitky: "anglicky · bez účtu",
              url: "https://github.com/microsoft/prompts-for-edu",
              why: "Není to chatbot, ale hotová sbírka zadání pro ně – od Microsoftu, rozdělená zvlášť pro učitele, žáky a vedení školy.",
              navod:
                "Otevři složku Educators a vybírej podle situace, ne podle předmětu. Prompty jsou šablony s hranatými závorkami, do kterých doplníš svůj předmět, ročník a délku hodiny – bez toho z nich vypadne obecná vata. Hotové zadání pak zkopíruj do Copilota nebo ChatGPT výš.",
              pouziti:
                "Když nevíš, jak se AI zeptat. Rychleji než vymýšlet vlastní zadání tu najdeš hotové na rubriku k hodnocení, na rozdělení úkolu do tří obtížností nebo na zpětnou vazbu k žákovské práci.",
              note: "Zdarma, bez účtu, pod licencí MIT. Celé anglicky – prompt si musíš přeložit, nebo ho nechat přeložit rovnou tím chatem. Text odkazuje na Bing Chat, což je dnešní Copilot.",
            },
            {
              name: "Databáze AI asistentů",
              stitky: "česky · bez účtu",
              url: "https://chatveskole.cz/databaze-ai-asistentu/",
              why: "22 hotových českých asistentů od spolku AI dětem: kritéria hodnocení, slovní hodnocení, plán hodiny, kvíz z chemie.",
              navod:
                "Vyber skupinu, třeba AI asistenti pro hodnocení, a otevři asistenta. Polovina má systémový prompt: zkopíruj ho a vlož jako první zprávu do kterékoli AI, nejlíp do Copilotu se školním účtem. Ostatní otevřeš jako GPT v ChatGPT, část z nich i jako Gem v Gemini.",
              pouziti:
                "Když chceš z výukového cíle udělat kritéria hodnocení a sebehodnoticí škálu pro žáky, napsat slovní hodnocení nebo naplánovat hodinu. Oboroví asistenti (zeměpisný kvíz, chemické prvky) jsou pro žáky.",
              note: "Zdarma, česky. Web je bez účtu. GPT chtějí účet ChatGPT (stačí bezplatný), Gemy účet Google, systémový prompt vložíš kamkoli. Podmínky ChatGPT žádají věk 13+ a u nezletilých souhlas rodiče. Jména žáků do asistentů nevkládej, ani u slovního hodnocení. Stejný spolek provozuje Tiny, databázi průběžně doplňuje.",
              overeno: "2026-11",
            },
          ],
        },
        {
          kategorie: "Čím to ukázat",
          what: "Když potřebuješ vizuál do materiálu a nechceš ho hledat ve fotobance ani řešit licenci cizí fotky.",
          icon: "obraz",
          tools: [
            {
              name: "Zoner AI",
              stitky: "česky · bez účtu",
              url: "https://zonerai.com/cs/image-creator/",
              why: "Generátor obrázků od české firmy. Zadáš popis česky a hned generuješ – nejnižší práh ze všech tady.",
              navod:
                "Nic nezakládáš – napiš popis česky rovnou do pole na stránce a dej Generovat. Popiš scénu, styl i to, co má být v popředí; jedno slovo („traktor“) dá obrázek, který stejně nepoužiješ.",
              pouziti:
                "Když do pracovního listu potřebuješ obrázek, který ve fotobance není – konkrétní stroj v konkrétní situaci, ilustrace přesně k tvému zadání, obrázek na titulní stranu.",
              note: "Zdarma a bez registrace, celé česky. Po otevření vyskočí lišta se souhlasem s cookies.",
            },
            {
              name: "Napkin AI",
              stitky: "anglicky · účet",
              url: "https://www.napkin.ai/",
              why: "Vložíš hotový text a on z něj udělá diagram nebo schéma. Nic se nepromptuje, což je při přípravě rychlejší.",
              navod:
                "Zkopíruj do něj hotový odstavec a on nabídne několik diagramů, ze kterých vybereš. Nejlíp funguje na text, který už strukturu má – kroky postupu, srovnání dvou věcí, příčina a následek. Na souvislé vyprávění je krátký.",
              pouziti:
                "Máš odstavec teorie a chceš z něj schéma na snímek. Vložíš text z vlastní přípravy a vybereš si diagram – rychlejší než skládat tvary v PowerPointu.",
              note: "Chce účet, rozhraní je anglicky.",
            },
            {
              name: "Ideogram",
              stitky: "anglicky · účet",
              url: "https://ideogram.ai",
              why: "Generátor obrázků, který umí do obrázku vložit krátký čitelný nápis – hodí se na plakát nebo nadpis.",
              navod:
                "Text, který má být v obrázku, dej do popisu v uvozovkách – jinak si ho model přepíše po svém. Sahej po něm jen tam, kde má být nápis součástí obrázku; na běžnou ilustraci ti stačí Zoner a nemusíš zakládat účet.",
              pouziti:
                "Plakát na dveře učebny, titulek do prezentace, cedule na projektový den. Všude, kde má být nápis součástí obrázku a nemá vypadat jako slepenec.",
              note: "Chce účet, zdarma s denním limitem. Anglicky.",
            },
            {
              name: "Adobe Firefly",
              stitky: "anglicky · účet Adobe",
              url: "https://firefly.adobe.com",
              why: "Adobe uvádí, že model trénuje na licencovaném obsahu (Adobe Stock) a na dílech, u kterých autorská práva vypršela.",
              navod:
                "Přihlas se účtem Adobe a hlídej si kredity – po vyčerpání měsíčního přídělu generování zpomalí. Ber ho na obrázky, které půjdou ven ze školy (web, ročenka, plakát na dveře): u nich se hodí vědět, z čeho model podle výrobce vychází.",
              pouziti:
                "Obrázky, které opustí školu: web školy, ročenka, plakát na den otevřených dveří. Tam se původ trénovacích dat řeší víc než rychlost.",
              note: "Chce účet Adobe, zdarma s měsíčním přídělem kreditů. Anglicky.",
            },
            {
              name: "Gamma",
              stitky: "anglicky · účet",
              url: "https://gamma.app",
              why: "Z osnovy po bodech udělá celou prezentaci i s obsahem, ne jen prázdnou šablonu. Fakta si po ní vždycky projdi.",
              navod:
                "Vlož osnovu po bodech, ne jedno téma – z bodů postaví strukturu, ze samotného tématu si obsah vymyslí. Výstup ber jako první verzi a projdi fakta: doplňuje je i tam, kde jsi nic nezadal.",
              pouziti:
                "První verze prezentace k tématu, které učíš poprvé. Dá ti strukturu a rozvržení snímků; obsah pak přepíšeš po svém, ale nezačínáš od prázdné stránky.",
              note: "Chce účet, zdarma s omezeným počtem kreditů. Anglicky.",
            },
          ],
        },
        {
          kategorie: "Čím si postavit vlastní nástroj",
          what: "Popíšeš, co potřebuješ, a AI ti postaví web, kvíz nebo malou aplikaci pro třídu. Tomu se říká vibecoding.",
          icon: "stavba",
          tools: [
            {
              name: "Macaly",
              stitky: "anglicky · účet od 18 let",
              url: "https://www.macaly.com",
              why: "Napíšeš, co chceš, a AI ti postaví a zveřejní web nebo jednoduchou aplikaci. Třeba procvičovací kvíz nebo stránku k tématu.",
              navod:
                "Klikni na Get started a založ si účet, bezplatný tarif je bez platební karty. Popiš, co má stránka umět, pro koho je a co na ní má být. Výsledek si prohlédni, další zprávou ho oprav a teprve pak ho zveřejni.",
              pouziti:
                "Když chceš pro třídu jednoduchou stránku nebo nástroj: procvičovací kvíz, rozcestník k tématu nebo stránku projektu. Žákům na tom ukážeš i to, jak dnes vzniká web s pomocí AI.",
              note: "Provozuje česká firma Langtail z Prahy, rozhraní je anglicky. Účet je jen od 18 let, takže je to nástroj pro tebe, ne pro žáky. Zdarma máš jednu zveřejněnou aplikaci na adrese Macaly a omezené kredity, vlastní doména je od 10 $ měsíčně. Když aplikace sbírá data formulářem nebo přihlášením, odpovídáš za ně ty, proto ať do ní žáci nic osobního nezadávají.",
              overeno: "2026-11",
            },
          ],
        },
        {
          kategorie: "Co pustit žákům",
          what: "Chatbot, se kterým se žák učí pod tvým dohledem, a dvě věci, na kterých pochopí, jak se AI učí.",
          icon: "trida",
          tools: [
            {
              name: "Tiny",
              stitky: "česky · školní účet",
              url: "https://www.tiny.school/",
              why: "Žák si píše s chatbotem, který se ptá a odpověď neprozradí. Ty vidíš všechny rozhovory živě a po hodině dostaneš shrnutí.",
              navod:
                "Školu zaregistruješ na teacher.tiny.school, registraci potvrdí ředitel (tři měsíce jde Tiny používat i bez ověření). Pak vyber jednoho z jedenácti Tinybotů, třeba Opakovacího parťáka, jednou větou napiš téma a žákům dej kód hodiny.",
              pouziti:
                "Opakování před písemkou, kdy každý žák procvičuje svým tempem, nebo rozhovor s historickou postavou. Ze shrnutí poznáš, kde se třída zasekla. Stejný spolek dělá i Mapu informatických konceptů navázanou na RVP (tiny.school/mapa), hodí se, když chceš chatbotovi zadat téma přesně.",
              note: "Zdarma, rozhraní česky, provozuje český neziskový spolek AI dětem. Žák potřebuje účet přes školní Office 365, Google nebo školní e-mail. Pro žáky od 11 let, mladší 13 let jen se souhlasem rodičů. Data jsou v EU a podle provozovatele se na nich AI netrénuje; běží na modelech OpenAI a Google. Do chatu ať žáci nepíšou jména ani citlivé údaje.",
              overeno: "2026-11",
            },
            {
              name: "Teachable Machine",
              stitky: "anglicky · bez účtu",
              url: "https://teachablemachine.withgoogle.com",
              why: "Žák natrénuje z webkamery vlastní model za pár minut. Názorně ukáže, co je trénovací sada a co udělá, když je jednostranná.",
              navod:
                "Get Started → Image Project → Standard. Nasbírej dvě třídy asi po třiceti snímcích z webkamery, natrénuj a hned zkoušej. Nejsilnější moment hodiny přijde, když model natrénuješ schválně jen na jednom žákovi a pak před třídou ukážeš, že ostatní nepozná.",
              pouziti:
                "Patnáct minut hodiny o strojovém učení: dvojice natrénují model, který rozezná dvě věci na lavici, a pak si zkusí, čím ho dokážou rozbít.",
              note: "Zdarma, běží v prohlížeči a k trénování účet nepotřebuje; uložení modelu do cloudu už účet Google chce. Rozhraní anglicky.",
            },
            {
              name: "Experiments with Google",
              stitky: "anglicky · bez účtu",
              url: "https://experiments.withgoogle.com",
              why: "Sbírka hravých pokusů, ze které se dá vybrat pětiminutová ukázka na začátek hodiny. Kvalita se kus od kusu liší.",
              navod:
                "Nevybírej za pochodu před třídou – projdi si to předem a vyber jeden pokus. Do hodiny o strojovém učení sedí Quick, Draw!: žáci kreslí, model hádá a je na tom vidět, z čeho se učí a kde má mezery.",
              pouziti:
                "Pětiminutová rozcvička na začátek hodiny nebo výplň času, který zbyde po písemce.",
              note: "Zdarma, bez účtu, anglicky. Kvalita se kus od kusu liší – vyber a vyzkoušej si to předem.",
            },
          ],
        },
      ],
    },
    soukromi: {
      title: "Co web ukládá",
      intro:
        "Krátce a bez právničiny: nic, podle čeho by šlo poznat, kdo jsi. Níž je napsané, co to znamená u každé části webu, kdo ho provozuje a kde technicky běží.",
      updated: "Naposledy upraveno 1. 1. 2027.",
      zpet: "Zpátky na web",
      sekce: [
        {
          nadpis: "Kdo web provozuje",
          odstavce: [
            "Web provozuje Mgr. Karel Hlas jako fyzická osoba. Není to web školy, i když materiály vznikají a ověřují se ve výuce na Střední průmyslové škole strojní a stavební Tábor.",
            "Kontakt: hlas@sps-tabor.cz",
          ],
        },
        {
          nadpis: "Materiály",
          odstavce: [
            "Prohlížet i stahovat můžeš bez přihlášení. Nic se při tom neodesílá a nic se o tobě neukládá.",
          ],
        },
        {
          nadpis: "Virtuální Windows a macOS",
          odstavce: [
            "Do prostředí se přihlásíš svým jménem. Jméno není účet: zůstává jen v tomhle prohlížeči a na server se neodesílá. Pryč odejde jen v kódu postupu, který sám zkopíruješ a pošleš učiteli – třeba do Teams. Stejně to funguje v DBLABu (kurz SQL).",
            "Co v prostředí uděláš – jaká okna otevřeš, co nakreslíš v Malování, jak daleko dojdeš v úlohách – zůstává v tomhle prohlížeči a na server se neodesílá. Když si smažeš data prohlížeče, zmizí to i tobě.",
            "Dřív si tu žáci mohli zakládat účet a postup se ukládal na server. To bylo 1. 9. 2026 zrušené a 4. 9. 2026 bylo smazané i úložiště včetně účtů, které do té doby vznikly.",
          ],
        },
        {
          nadpis: "SQL hřiště",
          odstavce: ["Rozepsané dotazy zůstávají v tomhle prohlížeči. Na server se neodesílají."],
        },
        {
          nadpis: "Cookies a co zůstane v prohlížeči",
          odstavce: [
            "Web nenastavuje žádnou cookie. Ani vlastní, ani cizí – proto tu nenajdeš lištu, kterou by bylo potřeba odklikávat. Změřeno na všech stránkách včetně virtuálního Windows a SQL hřiště.",
            "Do prohlížeče se ukládají tři věci, a všechny až ve chvíli, kdy si o ně sám řekneš: zvolený světlý nebo tmavý režim, vypnuté animace a stav simulátorů a labů (Windows, macOS, DBLAB, NETLAB), tedy tvoje rozdělaná práce i jméno, pod kterým ses přihlásil(a). Nic z toho se neodesílá na server. Kdo ale po tobě usedne ke stejnému počítači a prohlížeči, uvidí to taky – i tabulky, které sis nahrál(a) do kurzu SQL. Na sdíleném počítači proto nenahrávej skutečné známky ani jména a po práci v kurzu SQL použij Nápověda → Nový žák, nebo smaž data webu v prohlížeči.",
            "Souhlas se na tohle nevyžaduje, protože bez toho uložení by ta funkce nefungovala – motiv i vypnuté animace by se zapomněly při každém načtení a práce v prostředí by zmizela. Smažeš to v nastavení prohlížeče (historie → data webů).",
          ],
        },
        {
          nadpis: "Návštěvnost",
          odstavce: [
            "Web měří návštěvnost přes Vercel Analytics. Nepoužívá cookies a data jsou souhrnná – kolik lidí kterou stránku otevřelo, odkud přišli, na jakém zařízení. Jednotliví návštěvníci se z toho nepoznají a nespojují se s ničím jiným.",
          ],
        },
        {
          nadpis: "Kde web technicky běží",
          odstavce: [
            "Web běží na Vercelu. Požadavek nejdřív obslouží nejbližší okraj sítě – z Česka je to Frankfurt – ale serverová část běží ve Spojených státech (oblast iad1, Washington). Vercel je americká společnost.",
            "Znamená to, že technické údaje, které vzniknou při každém požadavku na jakýkoli web (IP adresa, čas, typ prohlížeče), se zpracují i mimo Evropskou unii. Vercel k tomu má standardní smluvní doložky.",
            "Data se nikomu neprodávají ani nepředávají dál.",
          ],
        },
        {
          nadpis: "Jak dlouho",
          odstavce: [
            "Na serveru se o návštěvnících nedrží nic. Souhrnnou návštěvnost si uchovává Vercel podle svých podmínek.",
            "Co je uložené v tvém prohlížeči, tam zůstane, dokud si to nesmažeš.",
          ],
        },
        {
          nadpis: "Co s tím můžeš udělat",
          odstavce: [
            "Protože o tobě nic neukládáme, není co vymazat ani opravit. Kdyby ti přesto něco vrtalo hlavou, napiš na hlas@sps-tabor.cz.",
            "Data, která si prostředí uložilo u tebe, smažeš v nastavení prohlížeče (historie → data webů) nebo přímo v prostředí.",
          ],
        },
        {
          nadpis: "Nezletilí",
          odstavce: [
            "Prostředí používají žáci střední školy. Proto je postavené tak, aby se zadávalo co nejméně: žádný účet, žádné heslo, žádný e-mail. Jméno žák napíše jen proto, aby učitel poznal, čí kód postupu dostal – zůstává v prohlížeči a samo se nikam neodesílá.",
          ],
        },
      ],
    },
    materials: {
      kicker: "Materiály do informatiky",
      heading: "Vyber si téma",
      sub: "Hotové materiály ke stažení a úpravě – klikni na téma a procházej.",
    },
    contact: {
      kicker: "Kontakt",
      heading: "Ozvi se mi",
      intro:
        "Nejraději vše domluvíme osobně nebo e-mailem. Konzultace si rezervuj přes EduPage.",
      school: "Střední průmyslová škola strojní a stavební Tábor",
      addressLabel: "Adresa",
      emailLabel: "Školní e-mail",
      emailPersonalLabel: "Osobní e-mail",
      phoneLabel: "Telefon",
      cabinetLabel: "Kabinet",
      consultLabel: "Konzultace",
      consultValue: "Rezervace přes EduPage",
      mapLink: "Zobrazit na mapě",
      socialsTitle: "Sleduj mě",
    },
    podpora: {
      nadpis: "Všechno je tu zdarma",
      text:
        "Materiály, simulátory i laby na tomhle webu jsou zdarma a nic za ně nechci. Jestli ti pomohly a chceš poděkovat, pošli pár korun Nadačnímu fondu P3tule.",
      fond:
        "Fond ze Sezimova Ústí podporuje děti a mladé lidi s onkologickým onemocněním. Pomáhá s penězi a vybavením pro léčbu, pořádá ozdravné pobyty a plní dětem přání.",
      tlacitko: "Podpořit Nadační fond P3tule",
      obrazekAlt: "Modrý motýl, logo Nadačního fondu P3tule",
      uvodNadpis: "Všechno je tu zdarma.",
      uvod: "Chceš poděkovat? Podpoř Nadační fond P3tule.",
      paticka: "Materiály jsou zdarma. Chceš poděkovat? Podpoř",
      fondOdkaz: "Nadační fond P3tule",
    },
    footer: {
      role: "Učitel informatiky a angličtiny · SPŠ Tábor",
      // „Všechna práva vyhrazena“ tu stálo proti slibu pod bankou, že se
      // materiály smí volně používat i upravovat. Navíc téma AI vychází
      // z materiálů pod CC BY-NC-SA, jejíž podmínka „zachovej licenci“
      // se s vyhrazenými právy vylučuje.
      rights: "Materiály sdílím pod licencí",
      // Vazba na školu stojí v patičce schválně: z webu se dá jinak vyčíst
      // jen to, KDE autor učí, ne že materiály vznikají v rámci té práce.
      // Pro čtenáře je to jedna věta navíc, pro posuzovatele projektu je to
      // ten rozdíl mezi soukromou stránkou a výstupem školy.
      affiliation:
        "Materiály vznikají a ověřují se ve výuce na Střední průmyslové škole strojní a stavební Tábor.",
      ikonyAI: "Ikony témat a předmětů vznikly s pomocí AI.",
      licenseName: "CC BY-NC-SA 4.0",
      licenseHref: "https://creativecommons.org/licenses/by-nc-sa/4.0/deed.cs",
      analytics: "Návštěvnost měřím anonymně, bez cookies.",
      soukromiOdkaz: "Co web ukládá",
      top: "Nahoru",
      // Kurz je vlastní stránka mimo jednostránkový web – bez tohohle odkazu
      // se k němu dá dojít jen přes dlaždici Databáze v bance.
      sqlCourse: "DBLAB – kurz SQL v prohlížeči",
      windows: "Virtuální Windows 11",
      macos: "Virtuální macOS",
    },
    ui: { theme: "Přepnout světlý/tmavý režim", animaceVypnout: "Vypnout animace", animaceZapnout: "Zapnout animace" },
  },

  en: {
    nav: {
      about: "About",
      lessons: "Lessons",
      contact: "Contact",
      bank: "Materials for CS",
      spp: "Counselling",
      brand: "Teaching materials",
      brandSub: "Karel Hlas · SPŠ Tábor",
    },
    hero: {
      badge: "Teaching materials · free",
      headline: "Ready-made lesson plans and materials, not just for CS",
      role: "Computer Science & English teacher",
      tagline:
        "For secondary schools. My own files are free to download and edit; virtual Windows and macOS run right in the browser. The Office workbook is here in full, solutions included, with its authors credited.",
      byline: "Curated by Karel Hlas · CS teacher at SPŠ Tábor",
      stats: "{files} files · {topics} topics · all secondary years",
      simulators: "Simulators and labs in the browser",
      simWindows: "Virtual Windows 11",
      simMacos: "Virtual macOS",
      simDilna: "NETLAB",
      simDblab: "DBLAB",
      simAlgolab: "ALGOLAB",
      simNoteWindows: "OS basics · {tasks} in Czech",
      simNoteMacos: "vs. Windows · {tasks} in Czech",
      simNoteDilna: "fix a network · {tasks} in Czech",
      simNoteDblab: "SQL course · {tasks} in English",
      simNoteAlgolab: "algorithms · {tasks} in Czech",
      simOpen: "Open",
      zadatTitle: "How to assign a simulator or lab",
      zadatKroky: [
        "Copy the ready-made assignment below and paste it into Teams or Classroom. The link sits on its own line so it does not merge with the text.",
        "Students work on a computer with a mouse (it does not run on phones). They sign in with their full name; no account is created. In Windows and macOS, tasks are under the Úkoly (Tasks) button bottom right; in NETLAB, jobs are in the left panel; in DBLAB, lessons are in the SQL Course panel. They tick themselves off.",
        "At the end of the lesson the student sends you the progress code as a reply. In Windows and macOS it is under Moje výsledky (My results) in the task panel; in NETLAB under the Kód postupu (Progress code) button at the top; in DBLAB under My Results in the SQL Course panel. Work is saved only in the browser. On another computer, students can continue by signing in with their progress code instead of their name.",
        "Paste the codes into Pro učitele: Přehled třídy (class overview). In Windows and macOS it is in the task panel; in NETLAB at the bottom of the left panel; in DBLAB in the Help menu. Whole messages are fine; the codes are found automatically. You can download the overview for Excel.",
        "ALGOLAB works differently: lessons 1–7 are not graded, and the progress code under Moje práce (My work) only lets students continue. Lesson 8 gives the grade. Open it, create an assignment under Pro vyučující (For teachers) and send students the class text. You evaluate their submitted messages in the same place.",
      ],
      zadatText:
        "Task: {nazev}\n\nOpen this address on a computer (not a phone):\n\n{url}\n\n1. Sign in with your full name.\n2. Click Úkoly (Tasks) bottom right and work through the tasks – they tick themselves off.\n3. At the end click Moje výsledky (My results) in the task panel, copy the progress code and send it to me as a reply.\n\n(The simulator is in Czech.)\n",
      zadatTextDilna:
        "Task: {nazev}\n\nOpen this address on a computer (not a phone):\n\n{url}\n\n1. Sign in with your full name.\n2. Pick a job on the left (Zakázky) and work through it – finished jobs tick themselves off.\n3. At the end click Kód postupu (Progress code) at the top, copy the code and send it to me as a reply.\n\n(NETLAB is in Czech.)\n",
      zadatTextDblab:
        "Task: {nazev}\n\nOpen this address on a computer (not a phone):\n\n{url}\n\n1. Sign in with your full name.\n2. Work through the lessons in the SQL Course panel – completed tasks tick themselves off.\n3. At the end click My Results in the SQL Course panel, copy the progress code and send it to me as a reply.\n",
      zadatTextAlgolab:
        "Task: {nazev}\n\nOpen this address on a computer (not a phone):\n\n{url}\n\n1. Sign in with your full name.\n2. On the left, pick the lesson you were given and work through it to the end.\n3. Want to continue on another computer? Click Moje práce (My work) at the top, copy the progress code and paste it instead of your name when you sign in.\n\n(ALGOLAB is in Czech.)\n",
      zadatCopy: "Copy the assignment",
      zadatCopied: "Copied",
      novinkyTitle: "New in simulators and labs",
      novinky: [
        "December 2026: new ALGOLAB, an algorithms workshop for eight lessons (efficiency of algorithms, divide and conquer, dynamic programming, heuristics, graphs, an efficiency lab and a graded final check). It is in Czech only.",
        "November 2026: the SQL course is now called DBLAB. The address /sql, the lessons and the progress codes are unchanged. In Windows, macOS, NETLAB and DBLAB, students can continue their work right at sign-in. First time here, they type their name; continuing from another computer, they paste their progress code instead of the name. Completed tasks are ticked off; files, the desktop and unfinished work do not carry over. In DBLAB the name is now typed right at the start, not later in My Results.",
        "I took the network tasks out of the Windows simulator. They are now in NETLAB in the Digital literacy topic: 20 jobs with a diagram of a home network, a Terminal and a router. With five faults, students guess where the problem is, back it up with commands, fix it and verify the fix. NETLAB is in Czech.",
        "The class overview still reads codes with network tasks (WSIT1- and WIN1-) and shows them in the NETLAB section. Work in progress moves to NETLAB by itself in the same browser.",
        "Unchanged: the 33 Windows tasks, the macOS tasks and the progress code format. The class overview reads codes students have already submitted exactly as before.",
      ],
      reading: "Interesting articles",
      ctaLessons: "Browse the materials",
      ctaContact: "About me",
      scroll: "Materials",
    },
    about: {
      kicker: "About me",
      heading: "A teacher who loves technology",
      paragraphs: [
        "I teach Computer Science and English at the Secondary Technical School of Mechanical and Civil Engineering in Tábor, Czech Republic. I studied at the Technical Lyceum here and went on to a teaching degree at the Faculty of Education, University of South Bohemia.",
        "In my lessons I look for practical, clear ways to make modern technology click for students. Outside school I enjoy web development, programming and bowling.",
      ],
      eduTitle: "Education",
 nyni: "present",
      expTitle: "Experience",
      interestsTitle: "What I enjoy",
      badgesTitle: "Certificates & badges",
      interests: ["Modern technology", "Education", "Web development", "Programming", "Bowling"],
      education: [
        {
          period: "2015–2019",
          od: 2015,
          do: 2019,
          place: "Secondary Technical School of Mechanical and Civil Engineering",
          detail: "Technical Lyceum – programming & robotics",
        },
        {
          period: "2019–2022",
          od: 2019,
          do: 2022,
          place: "Faculty of Education, University of South Bohemia",
          detail: "Bachelor's – teaching Computer Science & English, lower secondary",
        },
        {
          period: "2024–2026",
          od: 2024,
          do: 2026,
          place: "Faculty of Education, University of South Bohemia",
          detail: "Master's – teaching Computer Science & English, lower secondary",
        },
      ],
      experience: [
        {
          period: "2022–2024",
          od: 2022,
          do: 2024,
          place: "Primary & Nursery School Malšice",
          detail: "Teaching assistant, then Computer Science teacher (lower secondary)",
        },
        {
          period: "2024 – present",
          od: 2024,
          do: null,
          place: "Secondary Technical School of Mechanical and Civil Engineering",
          detail: "Computer Science & English teacher",
        },
      ],
    },
    lessons: {
      kicker: "Proven in the classroom",
      heading: "Computer Science lessons",
      intro:
        "This is what my teaching looks like in practice. Pick a year and you get a timeline of the topics I actually cover with my classes.",
      subject: "Computer Science",
      pick: "Click to reveal the timeline",
      goalLabel: "Goal",
      topicsLabel: "What we'll cover",
      materialsLabel: "Materials",
      noMaterials: "Materials will be added gradually.",
      soon: "soon",
      teacherNoteLabel: "For teachers",
      audienceTeacher: "For teachers",
      audienceStudent: "For students",
      audienceBoth: "For teachers & students",
    },
    aihub: {
      kicker: "AI Hub",
      heading: "Using AI to save time around the lesson",
      badge: "New section",
      intro:
        "Tools for preparing, marking and evaluating, plus a few things you can hand straight to students. Each one says how to start and what to use it for. Tested methods will follow as I teach them, with how much time they really saved.",
      labelCil: "What needed doing",
      labelNastroj: "AI tool and method",
      labelOvereni: "What I tried it on",
      labelUspora: "Time saved",
      labelReflexe: "What worked and what did not",
      labelDoporuceni: "When it transfers",
      labelPrilohy: "Attachments",
      vysledekVyplatilo: "Worth it",
      vysledekNevyplatilo: "Not worth it",
      fazePred: "Before the lesson",
      fazePo: "After the lesson",
      licenceNote:
        "The AI Hub is run at Střední průmyslová škola strojní a stavební Tábor as part of my work as the school's ICT coordinator. I publish my own materials here, or other people's with their permission; everything is shared under the same licence as the rest of the site.",
      countOne: "output",
      countFew: "outputs",
      countMany: "outputs",
    },
    poradenstvi: {
      kicker: "Counselling",
      heading: "School counselling services",
      intro:
        "For school counsellors, career advisers, school psychologists and prevention coordinators. Each tool says what it is, how to use it and what to watch out for.",
      labelCo: "What it is",
      labelJak: "How to use it",
      labelPouziti: "Where it helps in counselling",
      labelPozor: "Watch out for",
      items: [
        {
          kategorie: "Career guidance",
          what: "Finding a job after school: reading a job ad, a CV tailored to the role, interview preparation.",
          tools: [
            {
              name: "career-ops",
              url: "https://career-ops.org",
              co: "An open-source AI job search agent (MIT licence, free, no account). It does not run on a website but on your own computer, inside an AI assistant in the terminal (Claude Code, Codex, OpenCode and others). It compares a job ad with a CV and scores it from 1 to 5, with reasons and with what the CV is missing. It prepares a CV tailored to the role (PDF), draft answers for the application form and interview preparation, and keeps track of applications. It never submits anything itself; a person sends the application.",
              kroky: [
                "The computer needs Node.js 22.13 or later, Git and an AI assistant in the terminal (Claude Code, Codex, OpenCode…). It can run for free with OpenCode and a free AI provider.",
                "In a terminal, in the folder where you want it, run `npx @santifer/career-ops init` and then `cd career-ops`.",
                "Start the AI assistant (for example `claude`). Before the first evaluation it spends a few minutes asking about the CV, target roles, pay and location.",
                "Paste a link to the job ad or its text (in Claude Code: `/career-ops auto-pipeline` and the link). In about two minutes you get the score, a report in the `reports` folder and a tailored CV in the `output` folder.",
              ],
              pouziti:
                "Better in the hands of a counsellor than a whole class. With a school leaver looking for work, go through one job ad together: what the role asks for, what their CV is missing and how to prepare for the interview. The report quotes specific lines of the ad and the CV, so there is something concrete to talk about.",
              pozor:
                "It is a tool for adult job seekers, not a ready-made app for students: it needs a terminal and an AI assistant with an account, which has its own terms and age limits (Claude, for example, is 18+). A CV is personal data and goes to the AI provider; it stays on the computer only with a local model, which needs a powerful machine. The website and guides are in English and the job sources it scans are mostly international; any job ad can be pasted as a link or text. The project is free; a site asking money for career-ops is a different product.",
              overeno: "2026-11",
            },
          ],
        },
      ],
    },
    cross: {
      kicker: "For other subjects",
      heading: "Not just for CS lessons",
      badge: "New section",
      intro:
        "Under the revised Czech curriculum, digital skills are taught across all subjects, not only in computer science. Open your subject and you will find tools for the lesson, each with a note on whether it needs an account, whether it is in Czech, and what will catch you out the first time. The Word and Excel workbook lives in the materials bank above.",
      note:
        "Each tool shows when I last checked it – cloud services change their terms, so click through before the lesson. Teach another subject and use something good in class? Email me and I will add it here, credited to you.",
      inviteTitle: "Missing your subject?",
      inviteText: "Tell me what you use in your lessons.",
      // Not „to download": this section only links to the author so far.
      materialsLabel: "Materials for this subject",
      toolsLabel: "Tools for lessons",
      download: "Download",
      back: "Close subject",
      items: [
        {
          subject: "Czech language",
          icon: "cesky-jazyk",
          what: "Reading and working with your own text: e-books to download, hearing the text read aloud and revising it. Plus touch typing.",
          tools: [
            {
              name: "eKnihy zdarma",
              url: "https://eknihyzdarma.cz/",
              why: "Over 3,400 e-books to download (EPUB, PDF, MOBI) – Czech and world classics, with Required Reading and Book Analysis sections.",
              note: "Free, no sign-up, Czech, with ads. The site states no licence for its books and besides public-domain works it also offers Czech translations that may still be under copyright. The most-downloaded list on the home page can include adult titles – give students a link to a specific book.",
              overeno: "2026-10",
            },
            {
              name: "AgileFingers",
              url: "https://agilefingers.com/cs",
              why: "Touch typing – a course from the basics, copy practice, games and a speed test.",
              note: "Free and no sign-in, fully in Czech. The site runs ads. The teacher zone with classes and assignments needs an account; plain practice does not.",
            },
            {
              name: "Immersive Reader in Word",
              url: "https://support.microsoft.com/en-us/accessibility/word/use-immersive-reader-in-word",
              why: "Reads the student's own text aloud, splits words into syllables and shows one line at a time – repetition and clumsy sentences become audible even when the eye skips them.",
              note: "Part of Office 365, nothing to sign up for: View → Immersive Reader, in desktop Word and Word for the web. For Czech it supports read aloud, syllables and translation, not parts of speech.",
              overeno: "2026-10",
            },
          ],
        },
        {
          subject: "English",
          icon: "anglictina",
          what: "Students' own written output in technical English: write a work email or a product description, get feedback and revise it.",
          tools: [
            {
              name: "Write & Improve (Cambridge)",
              url: "https://writeandimprove.com/",
              why: "Students write a short text, such as a work email, get automatic feedback, revise it and submit again – and say why they made each change.",
              note: "Free, no registration; a profile is only needed to save work. The CEFR level estimate is a guide, not a grade. Paid extras are Test Zone and Class View for managing a class.",
              overeno: "2026-10",
            },
            {
              name: "LanguageTool",
              url: "https://languagetool.org/",
              why: "Checks grammar, spelling and style of an English text – a prompt for students' own revision. They explain why they accepted one suggestion and rejected another.",
              note: "Basic check free and without an account, the full version is paid. Text is sent to their service, so do not paste anything personal. It does not support Czech.",
              overeno: "2026-10",
            },
          ],
        },
        {
          subject: "Maths",
          icon: "matematika",
          what: "Tables, formulas and charts on data that actually mean something.",
          tools: [
            {
              name: "GeoGebra",
              url: "https://www.geogebra.org/calculator",
              why: "Function graphs, geometry and dynamic constructions.",
              note: "Free, no account, fully in Czech. The site shows an advertising consent dialog.",
            },
            {
              name: "Desmos",
              url: "https://www.desmos.com/calculator",
              why: "Fast graphing calculator and regression from measured data.",
              note: "Free, no account. Czech localisation is only partial.",
            },
            {
              name: "Realistické učebnice – matematika",
              url: "http://www.realisticky.cz/ucebnice.php?id=2",
              why: "Secondary-school maths written out lesson by lesson: each lesson has an explanation and exercises. The author, Martin Krynický, is a teacher and keeps the books updated.",
              note: "Free, no ads, no account (accounts are only for contributors). Czech only. Lessons are downloadable PDFs. The site runs only over HTTP, so the browser shows “Not secure”; nothing is entered on it.",
              overeno: "2026-10",
            },
            {
              name: "Příklady.eu",
              url: "https://www.priklady.eu/en/index",
              why: "A collection of worked secondary-school exercises sorted by topic – from equations and functions to derivatives and integrals. Good for practice and for finding exercises for a test.",
              note: "Free, no account, in Czech, Slovak, English and German. The site has ads and asks for cookie consent.",
              overeno: "2026-10",
            },
          ],
        },
        {
          subject: "Physics",
          icon: "fyzika",
          what: "Simulations where students change one variable and watch what happens. Plus analysing their own measurements.",
          tools: [
            {
              name: "PhET",
              url: "https://phet.colorado.edu/cs/",
              why: "Mechanics, electricity, optics, thermodynamics – built for measuring and hypotheses.",
              note: "Free, no account, by the University of Colorado. Every simulation is available in Czech.",
            },
            {
              name: "Falstad Circuit Simulator",
              url: "https://www.falstad.com/circuit/",
              why: "Electric circuits with live voltage and current traces.",
              note: "Free, no account. English by default; Czech can be switched on but is incomplete.",
            },
            {
              name: "oPhysics",
              url: "https://ophysics.com/",
              why: "GeoGebra simulations from kinematics through waves and light to electricity and fluids, each with a short description. By Tom Walsh, a retired physics teacher.",
              note: "Free, no account, no ads, in English. The author allows use for non-profit education. Simulations load from geogebra.org, so a school filter must allow it.",
              overeno: "2026-11",
            },
            {
              name: "Physics at School (Vaščák)",
              url: "https://www.vascak.cz/physicsanimations.php?l=en",
              why: "Animations and simulations by chapter, from mechanics to nuclear physics. In Ohm's law, for example, you set voltage and resistance and see the current on the meter and in the graph. By Vladimír Vaščák.",
              note: "Free, no account, in English and Czech. Ads run in the side columns, and the whole class sees them when projected. The site first asks for cookie consent; decline with Manage options → Confirm choices. The author allows videos and screenshots made from the animations.",
              overeno: "2026-11",
            },
            {
              name: "GeoGebra",
              url: "https://www.geogebra.org/calculator",
              why: "Processing measured data, graphs and regression.",
              note: "Free, no account, in Czech. The site shows an advertising consent dialog.",
            },
            {
              name: "Tracker Online",
              url: "https://opensourcephysics.github.io/tracker-online/",
              why: "Motion analysis from video: set the scale, click the object's position frame by frame and get a position–time graph.",
              note: "Free and open source, runs in the browser with no installation and no account. The video must be MP4 (H.264) – convert MOV or AVI from a phone first. No camera permission needed, just open a ready video.",
              overeno: "2026-10",
            },
            {
              name: "CODAP",
              url: "https://codap.concord.org/app/",
              why: "Exploring your own measured data: select rows in the table and see them in the graph at once, and the other way round. It shows which points drive the result and that a relationship between two quantities does not prove cause.",
              note: "Free, no account; save your work as a file, or to Google Drive with a Google account. Interface in English. On a computer; limited on tablets, not on phones.",
              overeno: "2026-10",
            },
            {
              name: "Encyklopedie fyziky",
              url: "http://fyzika.jreichl.com",
              why: "A multimedia physics encyclopedia (Jaroslav Reichl): secondary-school physics by topic, with pictures, sound and video – for revision and self-study.",
              note: "Free, no account, no ads, Czech only. The site has not changed since 2012 and runs only over insecure HTTP (its HTTPS certificate has expired), so the browser shows “Not secure” and a strict school filter may block it. Nothing is entered on it, so reading is safe.",
              overeno: "2026-10",
            },
            {
              name: "Realistické učebnice – fyzika",
              url: "http://www.realisticky.cz/ucebnice.php?id=1",
              why: "Secondary-school physics lesson by lesson from kinematics on: each lesson has an explanation and exercises, some with Excel sheets. By Martin Krynický, kept up to date.",
              note: "Free, no ads, no account. Czech only. Lessons are downloadable PDFs. The site runs only over HTTP, so the browser shows “Not secure”; nothing is entered on it.",
              overeno: "2026-10",
            },
            {
              name: "Příklady.eu",
              url: "https://www.priklady.eu/en/index",
              why: "A collection of worked secondary-school exercises sorted by topic – from kinematics to electricity and magnetism. Good for practice and for finding exercises for a test.",
              note: "Free, no account, in Czech, Slovak, English and German. The site has ads and asks for cookie consent.",
              overeno: "2026-10",
            },
          ],
        },
        {
          subject: "Chemistry",
          icon: "chemie",
          what: "A virtual lab and a real chemical database – preparation before the real experiment.",
          tools: [
            {
              name: "PubChem",
              url: "https://pubchem.ncbi.nlm.nih.gov/",
              why: "Database of substances: formulas, properties, safety data, 3D models.",
              note: "Free, no account, run by the US NCBI. English only.",
            },
            {
              name: "ChemCollective",
              url: "https://chemcollective.org/vlabs",
              why: "Virtual lab: solutions, titration, pH, stoichiometry.",
              note: "Free, no account, runs in the browser (no Java). English; the licence forbids edits and translation.",
            },
            {
              name: "MolView",
              url: "https://app.molview.com/",
              why: "Turns a drawn formula straight into a 3D model of the molecule.",
              note: "Free, no account. Loads Google Analytics.",
            },
            {
              name: "Chemix",
              url: "https://chemix.org/",
              why: "Students build a diagram of lab apparatus from ready-made parts and explain what each part is for – the logic of the setup is marked, not a pretty picture.",
              note: "Basic editor free, the full parts library is paid. Signed in, you can save up to 3 diagrams to the cloud for free; more needs a subscription.",
              overeno: "2026-10",
            },
            {
              name: "Příklady.eu",
              url: "https://www.priklady.eu/en/index",
              why: "A collection of worked secondary-school exercises sorted by topic – balancing equations, chemical calculations, solutions and inorganic nomenclature. Good for practice and for finding exercises for a test.",
              note: "Free, no account, in Czech, Slovak, English and German. The site has ads and asks for cookie consent.",
              overeno: "2026-10",
            },
          ],
        },
        {
          subject: "Descriptive geometry",
          icon: "deskriptivni-geometrie",
          what: "Sections and intersections students can rotate and check against their drawing.",
          tools: [
            {
              name: "GeoGebra 3D",
              url: "https://www.geogebra.org/3d",
              why: "Plane–solid intersections, sections, nets, transformations.",
              note: "Free, no account, in Czech. Saving constructions requires sign-in.",
            },
            {
              name: "SketchUp for Schools",
              url: "https://edu.sketchup.com/",
              why: "Model a solid and check the section against a hand-drawn view.",
              note: "Free for schools, but the domain administrator must enable it.",
            },
            {
              name: "Online 3D Viewer",
              url: "https://3dviewer.net/",
              why: "Opens a ready 3D model from a file (STL, OBJ, STEP, IFC and more) – students rotate it and compare it with what they pictured from the drawing. Constructing stays in GeoGebra.",
              note: "Free, no account. According to its author the model is never uploaded – it is processed right in the browser. Mostly icon controls, help in English. On a computer; it only shows models, it does not draw them.",
              overeno: "2026-10",
            },
          ],
        },
        {
          subject: "Mechanical engineering",
          icon: "strojirenstvi",
          what: "Cloud CAD, reading someone else's model and simulating electronics.",
          tools: [
            {
              name: "Onshape",
              url: "https://www.onshape.com/en/education/",
              why: "Parametric CAD in the browser, assemblies and teamwork on one model.",
              note: "Free for education, but every student needs a personal account. Signing in with a school Microsoft account only works in the paid tier.",
            },
            {
              name: "Autodesk Viewer",
              url: "https://viewer.autodesk.com/",
              why: "Viewing and measuring someone else's CAD model.",
              note: "Uploading needs an account, viewing via link does not. The link expires after 30 days.",
            },
            {
              name: "Wokwi",
              url: "https://wokwi.com/",
              why: "Arduino and ESP32 simulation – wiring and code without hardware.",
              note: "Runs without sign-in. Without an account a project stays on one device and is public.",
            },
            {
              name: "Online 3D Viewer",
              url: "https://3dviewer.net/",
              why: "Opens a STEP or STL part quickly without the cloud or registration – the teacher sends a file, the student inspects and rotates it.",
              note: "Free, no account. According to its author the model is never uploaded – it is processed right in the browser. Mostly icon controls, help in English. On a computer; it only shows models, it does not draw them.",
              overeno: "2026-10",
            },
          ],
        },
        {
          subject: "Civil engineering",
          icon: "stavebnictvi",
          what: "3D building models, checking documentation and quick beam calculations.",
          tools: [
            {
              name: "SketchUp for Schools",
              url: "https://edu.sketchup.com/",
              why: "3D modelling of buildings and construction details in the browser.",
              note: "Free for schools, but the domain administrator must enable it.",
            },
            {
              name: "Autodesk Viewer",
              url: "https://viewer.autodesk.com/",
              why: "Viewing models and drawings including IFC and Revit, measuring and commenting.",
              note: "Uploading needs an account, viewing via link does not. The link expires after 30 days.",
            },
            {
              name: "SkyCiv Beam",
              url: "https://skyciv.com/free-beam-calculator/",
              why: "Checking a hand-calculated beam – reactions, moments, deflection.",
              note: "No registration. The free version gives reactions, shear, bending moments, deflection and stress, but with at most 2 point loads, 2 distributed loads and 2 moments; the material is set by Young's modulus only.",
              overeno: "2026-10",
            },
            {
              name: "Online 3D Viewer",
              url: "https://3dviewer.net/",
              why: "Opens a building model in IFC too – students go through what the model is made of and compare it with the building they imagine. It does not replace full BIM coordination.",
              note: "Free, no account. According to its author the model is never uploaded – it is processed right in the browser. Mostly icon controls, help in English. On a computer; it only shows models, it does not draw them.",
              overeno: "2026-10",
            },
          ],
        },
        {
          subject: "Music",
          icon: "hudebni-vychova",
          what: "An instrument where harmony is visible and felt in the hands before a pupil can name it.",
          tools: [
            {
              name: "Gesture Synth",
              url: "https://gesture-synth-weld.vercel.app/",
              why: "Playing chords with your hands in front of the camera. The left hand sets the scale degree (fingers I–VII) and major or minor by tilt, the right hand the inversion and seventh; hand height is volume. It suits exactly what is hard to explain from the board – that a chord has a degree, a quality and an inversion. A pupil plays I–IV–V–I, hears major turn to minor as a turn of the palm, and discovers through inversions that it is still the same chord. Key and timbre are selectable (strings, horns, three synths), so you can also show the same harmony in a different colour.",
              note: "Free, no account, but it needs camera permission and decent light. The interface is in English. Hand tracking runs in the browser (Google's MediaPipe) – the camera image is never uploaded, only the model is downloaded once. Created by Eric Wei. There is also a one-handed mode.",
            },
            {
              name: "Song Maker (Chrome Music Lab)",
              url: "https://musiclab.chromeexperiments.com/Song-Maker",
              why: "Students put together a short melody and rhythm on a grid, hear it at once, change a few notes and compare the effect.",
              note: "Free, no account. Works on computers, tablets and phones, best in Chrome. No camera or microphone needed.",
              overeno: "2026-10",
            },
            {
              name: "AudioMass",
              url: "https://audiomass.co/",
              why: "Cutting and editing sound in the browser – trim, fade, volume, effects and recording.",
              note: "Free, no account, open source. According to its author it runs only in the browser and sends the audio nowhere. Exports MP3 or WAV. Recording needs a microphone; editing a ready recording does not.",
              overeno: "2026-10",
            },
          ],
        },
        {
          subject: "Biology and geology",
          icon: "biologie-geologie",
          what: "3D models a pupil can turn around – an animal's body, a plant or a cell – to find where each part lies.",
          tools: [
            {
              name: "Živý svět ve 3D (Living World in 3D)",
              url: "https://zivy-svet-ve-3d.karelrejthar.chatgpt.site/",
              why: "An interactive atlas of 3D models: farm animals (cattle, pig, chicken, horse), crops (wheat, maize, potato, sugar beet, sunflower), the human body and plant and animal cells. You can rotate and zoom a model, click to pick one part or switch on a whole system (digestive, circulatory, respiratory…) and show it on its own. In a lesson it suits body structure and organ systems – pupils see where things sit in the body and how they connect, which a textbook picture cannot show.",
              note: "Free, no account. The site is in Czech. Models load straight from the site, nothing is sent elsewhere. Created by Karel Rejthar. The models come from open sources, with the licence stated for each atlas. The site calls itself a working catalogue without expert review, so check the Czech part names before the lesson.",
            },
          ],
        },
      ],
    },
    nastroje: {
      heading: "What helps with prep, marking and reflection",
      zavrit: "Close",
      labelNavod: "How to start",
      labelPouziti: "What you use it for",
      credit: "The categories follow the AI tool database at aidetem.cz.",
      creditUrl: "https://aidetem.cz/databaze-ai-nastroju-a-aplikaci-s-navody/",
      hned: {
        kategorie: "Try it right now",
        what: "In English, free and with no account. Open the page and you know within a minute whether it helps.",
        nazvy: ["ChatGPT", "Superhuman AI Prompts", "Teachable Machine"],
      },
      items: [
        {
          kategorie: "Where to learn it",
          what: "For when you would rather not try it blind and want to see how a specific thing is done, step by step.",
          icon: "kniha",
          tools: [
            {
              name: "133 Tips – How to Use AI",
              stitky: "in Czech · no account",
              url: "https://klatovsky.cz/ai/",
              why: "An online handbook by Karel Klatovský, author of Office textbooks. Find tips by topic or tool, all within Microsoft tools.",
              navod:
                "Do not read it from the start. Type what you need into the search or pick a topic, such as Příprava výuky (lesson preparation). Tips in the Tools and apps and Copilot parts mostly need nothing more than school Office 365 and Copilot Chat. Skip the Microsoft 365 Copilot part unless you know your school pays for it.",
              pouziti:
                "When you want to know how to do a specific thing step by step: a test or a gap-fill from a PDF, flashcards, a lesson plan, a word cloud, but also live captions with translation or having text read aloud to slower readers.",
              note: "Full title: 133 Tips – How to Use AI (Not Only) in Schools. The author is a long-time trainer for schools. Free, no account, on the author's website. It opens straight away; the whole book is also there to download as a PDF (about 40 MB, 144 pages), which takes longer to open. Czech only. The whole Microsoft 365 Copilot chapter (about 40 tips) needs the paid add-on; Copilot Chat on a school Office 365 account is free. Screenshots are from June 2026 – names and screens may change, and the author himself notes it is not official documentation.",
              overeno: "2026-10",
            },
            {
              name: "Superhuman AI Prompts",
              stitky: "in English · no account",
              url: "https://gpt-prompts-directory.netlify.app",
              why: "Over a thousand ready-made AI prompts, 48 of them for education: lesson plan, rubric, quiz. You fill in subject and year.",
              navod:
                "Under Categories, click Education. Copy a prompt and replace the places in square brackets, such as [subject] and [grade level], with your subject and year. Paste it into Copilot with your school account.",
              pouziti:
                "When you want a quick first draft to rework: a lesson plan with timings, exit tickets, assessment criteria, a set of comments on written work or a classroom activity.",
              note: "Free, no account. The page offers a newsletter you do not need for the prompts. The prompts do not assume any particular national curriculum, so add yours to the context. The library talks about ChatGPT, but they are plain text you can paste into Copilot too. Some prompts ask for student responses: paste them without names. It is run by the Superhuman AI newsletter.",
              overeno: "2026-11",
            },
          ],
        },
        {
          kategorie: "For writing",
          what: "The general-purpose helper for text. What mostly separates them is which account your school lets you use.",
          icon: "chat",
          tools: [
            {
              name: "Microsoft Copilot",
              stitky: "many languages · school account",
              url: "https://copilot.microsoft.com",
              why: "Closest to what your school probably has: with a school Microsoft 365 account it is Copilot Chat, inside Microsoft.",
              navod:
                "Sign in with the school account, not a personal one – the data protection only applies to the school one. Always give your first prompt three things: who you are, who it is for, and how long you have. Without them you get generic filler you will rewrite anyway.",
              pouziti:
                "For the prep that repeats: turn a topic outline into five check questions for the end of the lesson, an extra task for the fast finishers, or a summary for the board. Do not put pupils' work into it – even with a school account there is no reason to.",
              note: "Free. Whether your school account has Copilot Chat switched on, with data protection, and for whom (teachers, students) is up to your school's Microsoft 365 administrator – check how your school has it set. Personal Copilot and other paid features are a different thing.",
            },
            {
              name: "Google Gemini",
              stitky: "many languages · Google account",
              url: "https://gemini.google.com",
              why: "For schools on Google Workspace: same account as Drive and Classroom, and it can work with your Drive files.",
              navod:
                "Sign in with the school Google account. The real advantage is that you can grant it access to your Drive – then you paste nothing and simply ask it to turn an existing handout into an outline, questions or a summary.",
              pouziti:
                "You have last year's deck on Drive and need a worksheet from it? Let it reach the file directly and turn it into tasks. It saves the retyping, not the thinking – check the content anyway.",
              note: "Needs a Google account. For pupil accounts the school's settings and age limits decide – a pupil cannot unlock it alone.",
            },
            {
              name: "ChatGPT",
              stitky: "many languages · account optional",
              url: "https://chatgpt.com",
              why: "The most widely used one, so your pupils likely know it already. Handles both text and images; try it without an account.",
              navod:
                "You can try it without an account; you just lose your history. The fastest win is not writing from scratch but editing: paste your own finished assignment and ask for a variant B, an answer key, or three harder questions.",
              pouziti:
                "It serves best for variants: turn a finished test into a group B, one task into three difficulty levels, a long text into a version for a pupil who reads more slowly.",
              note: "Limited without an account; full features need signing up. The terms require age 13+ and a parent's consent for minors.",
            },
            {
              name: "Prompts for Education",
              stitky: "in English · no account",
              url: "https://github.com/microsoft/prompts-for-edu",
              why: "Not a chatbot but ready-made prompts for one, from Microsoft, in folders for teachers, pupils and school leadership.",
              navod:
                "Open the Educators folder and pick by situation, not by subject. The prompts are templates with square brackets where you fill in your subject, year group and lesson length – leave those out and you get generic filler. Then paste the finished prompt into Copilot or ChatGPT above.",
              pouziti:
                "For when you do not know how to ask. Faster than writing your own, you will find ready prompts for a marking rubric, for splitting a task into three difficulty levels, or for feedback on a pupil's work.",
              note: "Free, no account, MIT licence. English only – you will need to translate a prompt yourself, or have the chat tool translate it. The text refers to Bing Chat, which is today's Copilot.",
            },
            {
              name: "AI assistant database",
              stitky: "in Czech · no account",
              url: "https://chatveskole.cz/databaze-ai-asistentu/",
              why: "22 ready-made Czech assistants from the nonprofit AI dětem: marking criteria, written feedback, lesson plans, a chemistry quiz.",
              navod:
                "Pick a group, such as the assessment assistants, and open one. Half of them include a system prompt: copy it and paste it as the first message into any AI, ideally Copilot with your school account. The rest open as GPTs in ChatGPT, some also as Gems in Gemini.",
              pouziti:
                "Turning a learning goal into marking criteria and a self-assessment scale for pupils, drafting written feedback or planning a lesson. The subject assistants (a geography quiz, chemical elements) are for pupils.",
              note: "Free, all in Czech. The site needs no account. The GPTs need a ChatGPT account (the free one is enough), the Gems a Google account, and a system prompt works anywhere. ChatGPT's terms require age 13+ and parental consent for minors. Do not paste pupils' names, not even for written feedback. The same nonprofit runs Tiny and keeps adding to the database.",
              overeno: "2026-11",
            },
          ],
        },
        {
          kategorie: "For showing it",
          what: "For when a handout needs a visual and you would rather not hunt through a stock library or sort out someone's licence.",
          icon: "obraz",
          tools: [
            {
              name: "Zoner AI",
              stitky: "in Czech · no account",
              url: "https://zonerai.com/cs/image-creator/",
              why: "An image generator from a Czech company. You type the description and generate straight away – the lowest barrier here.",
              navod:
                "Nothing to set up – type the description straight into the field on the page and hit generate. Describe the scene, the style and what belongs in the foreground; a single word gives you a picture you will not use.",
              pouziti:
                "When a worksheet needs a picture no stock library has – a specific machine in a specific situation, an illustration matching your exact task, a cover image.",
              note: "Free, no sign-up, entirely in Czech. A cookie consent bar appears when you open it.",
            },
            {
              name: "Napkin AI",
              stitky: "in English · account",
              url: "https://www.napkin.ai/",
              why: "You paste finished text and it turns it into a diagram. No prompting, which is faster when preparing.",
              navod:
                "Paste in a finished paragraph and it offers several diagrams to choose from. It works best on text that already has a shape – steps of a procedure, a comparison, cause and effect. On flowing prose it falls short.",
              pouziti:
                "You have a paragraph of theory and want a diagram from it for a slide. Paste the text from your own prep and pick a diagram – faster than assembling shapes in PowerPoint.",
              note: "Needs an account; the interface is in English.",
            },
            {
              name: "Ideogram",
              stitky: "in English · account",
              url: "https://ideogram.ai",
              why: "An image generator that can put short, legible lettering inside the picture – handy for a poster or a heading.",
              navod:
                "Put the text you want inside the image in quotation marks – otherwise the model rewrites it its own way. Reach for it only when the lettering is part of the picture; for an ordinary illustration Zoner is enough.",
              pouziti:
                "A poster for the classroom door, a title slide, a sign for a project day. Anywhere the lettering belongs to the picture and should not look glued on.",
              note: "Needs an account, free with a daily limit. In English.",
            },
            {
              name: "Adobe Firefly",
              stitky: "in English · Adobe account",
              url: "https://firefly.adobe.com",
              why: "Adobe states the model is trained on licensed content (Adobe Stock) and on works whose copyright has expired.",
              navod:
                "Sign in with an Adobe account and watch your credits – once the monthly allowance runs out, generating slows down. Use it for images that leave the school, where it helps to know what the model is built on according to its maker.",
              pouziti:
                "Images that leave the school: the school website, a yearbook, an open-day poster. There the origin of the training data matters more than speed.",
              note: "Needs an Adobe account, free with a monthly credit allowance. In English.",
            },
            {
              name: "Gamma",
              stitky: "in English · account",
              url: "https://gamma.app",
              why: "Turns a bulleted outline into a whole deck including the content, not just a template. Check the facts afterwards.",
              navod:
                "Give it a bulleted outline rather than a single topic – from bullets it builds your structure, from a bare topic it invents its own. Treat the result as a first draft and check the facts.",
              pouziti:
                "A first draft of a deck for a topic you are teaching for the first time. It gives you the structure and the slide layout; you rewrite the content yourself, but not from a blank page.",
              note: "Needs an account, free with limited credits. In English.",
            },
          ],
        },
        {
          kategorie: "For building your own tool",
          what: "Describe what you need and the AI builds a website, a quiz or a small app for your class. This is called vibe coding.",
          icon: "stavba",
          tools: [
            {
              name: "Macaly",
              stitky: "in English · account, 18+",
              url: "https://www.macaly.com",
              why: "Describe what you want and the AI builds and publishes a website or a simple app, such as a revision quiz or a topic page.",
              navod:
                "Click Get started and create an account; the free plan needs no card. Describe what the page should do, who it is for and what goes on it. Look at the result, fix it with another message and only then publish it.",
              pouziti:
                "When you want a simple page or tool for your class: a revision quiz, a hub for a topic or a project page. It also shows pupils how websites get built with AI today.",
              note: "Run by Langtail, a Czech company in Prague; the interface is in English. Accounts are 18+ only, so it is a tool for you, not for pupils. The free plan gives you one published app on a Macaly address and limited credits; your own domain starts at $10 a month. If the app collects data through a form or sign-in, you are responsible for it, so pupils should not enter anything personal.",
              overeno: "2026-11",
            },
          ],
        },
        {
          kategorie: "For putting in front of a class",
          what: "A chatbot pupils learn with while you watch, and two things that show them how AI learns.",
          icon: "trida",
          tools: [
            {
              name: "Tiny",
              stitky: "in English too · school account",
              url: "https://www.tiny.school/",
              why: "Each pupil chats with a bot that asks questions instead of giving answers. You watch every chat live and get a summary.",
              navod:
                "Register your school at teacher.tiny.school; the head teacher confirms it (you can use Tiny unverified for three months). Then pick one of the eleven Tinybots, such as the revision buddy, describe the topic in one sentence and give pupils the lesson code.",
              pouziti:
                "Revision before a test, with every pupil practising at their own pace, or a conversation with a historical figure. The summary shows where the class got stuck. The same nonprofit also makes a map of informatics concepts linked to the Czech curriculum (tiny.school/mapa), handy when you want to give the bot a precise topic.",
              note: "Free, run by AI dětem, a Czech nonprofit. Site in Czech, Slovak and English. Pupils need an account through a school Office 365, Google or school email. For pupils aged 11 and up, under 13 only with parental consent. Data stays in the EU and the operator says it is not used to train AI; it runs on OpenAI and Google models. Pupils should not type names or sensitive details into the chat.",
              overeno: "2026-11",
            },
            {
              name: "Teachable Machine",
              stitky: "in English · no account",
              url: "https://teachablemachine.withgoogle.com",
              why: "A pupil trains a model from the webcam in minutes. Shows what a training set is and what one-sidedness does to it.",
              navod:
                "Get Started → Image Project → Standard. Collect two classes of about thirty webcam shots each, train, and test right away. The strongest moment comes when you deliberately train it on one pupil only and then show that it fails to recognise anyone else.",
              pouziti:
                "Fifteen minutes of a lesson on machine learning: pairs train a model that tells apart two objects on the desk, then try to find what breaks it.",
              note: "Free, runs in the browser and needs no account to train; saving the model to the cloud does need a Google account. Interface in English.",
            },
            {
              name: "Experiments with Google",
              stitky: "in English · no account",
              url: "https://experiments.withgoogle.com",
              why: "A collection of playful experiments to pick a five-minute opener from. Quality varies, so try yours in advance.",
              navod:
                "Do not browse it in front of the class – go through it beforehand and pick one. For a lesson on machine learning, Quick, Draw! fits: pupils draw, the model guesses, and you can see what it learned from.",
              pouziti:
                "A five-minute warm-up at the start of a lesson, or something to fill the time left after a test.",
              note: "Free, no account, in English. Quality varies from one to the next – pick and try yours in advance.",
            },
          ],
        },
      ],
    },
    soukromi: {
      title: "What this site stores",
      intro:
        "Briefly and without legalese: nothing that could identify you. Below is what that means for each part of the site, who runs it and where it technically runs.",
      updated: "Last updated 1 January 2027.",
      zpet: "Back to the site",
      sekce: [
        {
          nadpis: "Who runs this site",
          odstavce: [
            "The site is run by Karel Hlas as a private individual. It is not a school website, although the materials are created and tested in lessons at the Secondary Technical School of Mechanical Engineering and Construction in Tábor.",
            "Contact: hlas@sps-tabor.cz",
          ],
        },
        {
          nadpis: "Materials",
          odstavce: [
            "You can browse and download them without signing in. Nothing is sent and nothing about you is stored.",
          ],
        },
        {
          nadpis: "Virtual Windows and macOS",
          odstavce: [
            "You sign in to the environment with your name. The name is not an account: it stays in this browser only and is never sent to a server. It only leaves inside the progress code that you copy yourself and send to your teacher – in Teams, for example. DBLAB (the SQL course) works the same way.",
            "What you do inside – which windows you open, what you draw in Paint, how far you get in the tasks – stays in this browser and is never sent to a server. Clear your browser data and it is gone for you too.",
            "Pupils used to be able to create an account here, with progress stored on a server. That was removed on 1 September 2026, and on 4 September 2026 the storage itself was deleted, including the accounts created until then.",
          ],
        },
        {
          nadpis: "SQL playground",
          odstavce: ["Queries you are writing stay in this browser. They are not sent to a server."],
        },
        {
          nadpis: "Cookies and what stays in your browser",
          odstavce: [
            "This site sets no cookies at all – neither its own nor anyone else's. That is why there is no consent bar to click away. Measured across every page, including the virtual Windows and the SQL playground.",
            "Three things are stored in your browser, and all of them only once you ask for them: the light or dark theme you picked, animations turned off, and the state of the simulators and labs (Windows, macOS, DBLAB, NETLAB) – your unfinished work, including the name you signed in with. None of it is sent to a server. But whoever sits down at the same computer and browser after you will see it too – including tables you uploaded to the SQL course. On a shared computer, don't upload real grades or names, and when you finish in the SQL course use Help → New Pupil, or clear the site's data in the browser.",
            "No consent is required for this, because without that storage the feature would not work – the theme and turned-off animations would be forgotten on every load and your work in the environment would vanish. You can clear it in your browser settings (history → site data).",
          ],
        },
        {
          nadpis: "Analytics",
          odstavce: [
            "The site measures traffic through Vercel Analytics. It uses no cookies and the data is aggregated – how many people opened which page, where they came from, on what device. Individual visitors cannot be identified from it and it is not linked to anything else.",
          ],
        },
        {
          nadpis: "Where the site technically runs",
          odstavce: [
            "The site runs on Vercel. A request is first handled by the nearest edge – from the Czech Republic that is Frankfurt – but the server part runs in the United States (region iad1, Washington). Vercel is an American company.",
            "This means the technical data produced by any request to any website (IP address, time, browser type) is also processed outside the European Union. Vercel has standard contractual clauses in place for this.",
            "No data is sold or passed on to anyone.",
          ],
        },
        {
          nadpis: "For how long",
          odstavce: [
            "Nothing about visitors is kept on the server. Aggregated traffic is retained by Vercel under its own terms.",
            "Whatever is stored in your browser stays there until you delete it.",
          ],
        },
        {
          nadpis: "What you can do about it",
          odstavce: [
            "Since nothing about you is stored, there is nothing to erase or correct. If something still bothers you, write to hlas@sps-tabor.cz.",
            "Data the environment saved on your device can be cleared in your browser settings (history → site data) or from inside the environment.",
          ],
        },
        {
          nadpis: "Minors",
          odstavce: [
            "The environment is used by secondary school pupils. That is why it asks for as little as possible: no account, no password, no e-mail. A pupil types their name only so that the teacher knows whose progress code they received – it stays in the browser and is never sent anywhere on its own.",
          ],
        },
      ],
    },
    materials: {
      kicker: "Materials for CS",
      heading: "Pick a topic",
      sub: "Ready-made materials to download and edit – click a topic to browse.",
    },
    contact: {
      kicker: "Contact",
      heading: "Get in touch",
      intro:
        "I prefer to arrange things in person or by e-mail. Book a consultation via EduPage.",
      school: "Secondary Technical School of Mechanical and Civil Engineering, Tábor",
      addressLabel: "Address",
      emailLabel: "School e-mail",
      emailPersonalLabel: "Personal e-mail",
      phoneLabel: "Phone",
      cabinetLabel: "Office",
      consultLabel: "Consultations",
      consultValue: "Book via EduPage",
      mapLink: "View on map",
      socialsTitle: "Follow me",
    },
    podpora: {
      nadpis: "Everything here is free",
      text:
        "The materials, simulators and labs on this site are free and I don't want anything for them. If they helped you and you'd like to say thanks, make a small donation to the P3tule Foundation Fund.",
      fond:
        "Based in Sezimovo Ústí near Tábor, the fund supports children and young people with cancer. It helps pay for treatment and equipment, runs recovery stays and makes children's wishes come true. Its website is in Czech only.",
      tlacitko: "Support the P3tule fund",
      obrazekAlt: "Blue butterfly, logo of the P3tule Foundation Fund",
      uvodNadpis: "Everything here is free.",
      uvod: "Want to say thanks? Support the P3tule fund.",
      paticka: "The materials are free. Want to say thanks? Support the",
      fondOdkaz: "P3tule Foundation Fund",
    },
    footer: {
      role: "Computer Science & English teacher · SPŠ Tábor",
      rights: "Materials shared under",
      affiliation:
        "The materials are created and classroom-tested at Střední průmyslová škola strojní a stavební Tábor (Secondary Technical School, Tábor, Czechia).",
      ikonyAI: "The topic and subject icons were made with the help of AI.",
      licenseName: "CC BY-NC-SA 4.0",
      licenseHref: "https://creativecommons.org/licenses/by-nc-sa/4.0/deed.en",
      analytics: "Traffic is measured anonymously, without cookies.",
      soukromiOdkaz: "What this site stores",
      top: "Top",
      // Program i lekce kurzu jsou s ?z=en anglicky, data zůstávají česká (se slovníčkem).
      sqlCourse: "DBLAB – SQL course in the browser",
      windows: "Virtual Windows 11 (in Czech)",
      macos: "Virtual macOS (in Czech)",
    },
    ui: { theme: "Toggle light/dark mode", animaceVypnout: "Turn animations off", animaceZapnout: "Turn animations on" },
  },
};
