import fs from "fs";
import path from "path";
import { COURSES } from "@/lib/content";
import { TOOL_ORDER } from "@/lib/bankLabels";
import type { Material, Audience, Lang } from "@/lib/content";

/**
 * Načte materiály ze složek public/materialy/<kurz>/<čísloTématu>/…
 *  - soubor přímo ve složce tématu  → jednotlivý odkaz
 *  - PODSLOŽKA ve složce tématu      → rozbalovací skupina (název = název složky)
 * Běží při buildu na serveru (po pushnutí nových souborů Vercel přebuilduje).
 */

const ROOT = path.join(process.cwd(), "public", "materialy");

function kindFromExt(ext: string): Material["kind"] {
  const e = ext.toLowerCase();
  if ([".ppt", ".pptx", ".odp", ".key"].includes(e)) return "slides";
  if ([".mp4", ".mov", ".webm", ".m4v", ".avi"].includes(e)) return "video";
  if (
    [".py", ".js", ".ts", ".tsx", ".ipynb", ".html", ".css", ".json", ".java", ".c", ".cpp", ".sql"].includes(e)
  )
    return "code";
  if (
    [".pdf", ".doc", ".docx", ".odt", ".txt", ".rtf", ".xls", ".xlsx", ".xlsm", ".csv", ".accdb", ".pbix"].includes(e)
  )
    return "doc";
  return "link";
}

function isHidden(name: string): boolean {
  return name.startsWith(".") || /^_tema|^_autor|^_zdroje|^_stejne|^_popis|^_canva|^readme/i.test(name);
}

/** Učitelská podsložka – její obsah se ukáže jen v učitelském pohledu. Konvence: „_ucitel". */
function isTeacherDir(name: string): boolean {
  return /^_?(u[čc]itel|pro[ _]u[čc]itel)/i.test(name);
}

/**
 * Složka s ukázkami do výkladu – `hloubka_1bit.png` vedle `hloubka_24bit.png`,
 * `foto_jpeg_q15.jpg` vedle `foto_jpeg_q95.jpg`. Jsou to obrázky v učebnici,
 * ne přílohy ke stažení, a v seznamu z nich byl jen randál (samotná komprese
 * měla osmnáct řádků). Banka takovou složku přeskočí celou.
 *
 * Pozná se podle souboru `_zdroje.txt` uvnitř, NE podle jména složky: do
 * „Obrázky/" posílají žáka pracovní listy („Pracuj se souborem
 * Obrázky/foto_original.png"), takže přejmenovat ji na `_zdroje/` by ta
 * zadání rozbilo a poslalo žáky do složky s podtržítkem.
 */
function isSourceDir(absDir: string): boolean {
  return fs.existsSync(path.join(absDir, "_zdroje.txt"));
}

/** Žákovská podsložka – odznak „žáci". Konvence: „_zaci" nebo „Pro žáky". */
function isStudentDir(name: string): boolean {
  return /^_(zaci|zaky|žáci|žáky|zak|student)|^pro[ _](žák|zak|student)/i.test(name);
}

/**
 * Rozcestník balíčku („Začni zde", „Jak toto téma učit") leží v kořeni tématu,
 * takže by po složkách vyšel jako materiál pro oba. Fakticky je ale psaný
 * vyučujícímu – „Ucelený výukový balíček", „DOPORUČENÝ START: otevři
 * Pro učitele/Plány hodin a metodika". Odznak to má říkat; neschovává se tím
 * nic, banka publikum stejně nefiltruje.
 */
function isRozcestnik(name: string): boolean {
  return /^(za[čc]ni zde|jak toto t[ée]ma u[čc]it)\./i.test(name);
}

/**
 * Zobrazovaný název. Řadicí prefix „1. " / „2) " na začátku se NEzobrazí
 * (slouží jen k pořadí). Podtržítka → mezery. Vnitřní čísla úloh („01_…",
 * „PracL01…") zůstávají, protože nemají tečku/závorku za číslem.
 */
function displayName(name: string): string {
  return name
    .replace(/^\d+[.)]\s+/, "")
    .replace(/_/g, " ")
    .replace(/ - /g, " – ") // spojovník jako oddělovač → česká pomlčka (jen zobrazení, cesta zůstává)
    .trim();
}

function cleanLabel(file: string): string {
  const ext = path.extname(file);
  return displayName(file.slice(0, file.length - ext.length)) || file;
}

/**
 * Anglické názvy viditelných materiálů/složek (klíč = český zobrazovaný název).
 * Soubory zůstávají pojmenované česky; když název v tabulce není, použije se čeština.
 * Nový materiál → sem doplnit anglický název (jinak se v EN zobrazí česky).
 */
const NAME_EN: Record<string, string> = {
  // Cvičebnice „100 příkladů pro Office": tyhle popisky se opakují u každé
  // ze 73 úloh, takže se vyplatí je přeložit. Názvy jednotlivých úloh
  // („01. Formát písma") přeložené nejsou a spadnou na češtinu – je to
  // dokumentované chování a u 73 položek to nestojí za údržbu.
  "Úlohy": "Exercises",
  // „Zadání" je list z cvičebnice, „Pracovní soubor" ten, ve kterém se podle
  // něj pracuje. Dřív se obojí jmenovalo Zadání a pletlo se to.
  "Zadání": "The exercise",
  "Pracovní soubor": "Working file",
  "Řešení": "Solution",
  "Řešení (PDF)": "Solution (PDF)",
  "Zadání úloh – cvičebnice": "Exercises – the workbook",
  "Zdrojová data": "Source data",
  "Podklad k tisku": "Printing handout",
  "Obrázek k vložení": "Image to insert",
  "Obrázek – olympijská medaile": "Image – Olympic medal",
  "Obrázek – slavnostní zahájení": "Image – opening ceremony",
  "Řešení – porovnaný dokument": "Solution – merged document",
  "Řešení – hotový tisk (PDF)": "Solution – finished print (PDF)",
  "Úlohy v Excelu": "Excel exercises",
  "Úlohy ve Wordu": "Word exercises",
  "Excel – materiály k úlohám": "Excel – exercise materials",
  "Word – materiály k úlohám": "Word – exercise materials",
  PowerBI: "Power BI",
  "Pracovní listy": "Worksheets",
  "Plány hodin": "Lesson plans",
  "Python – pracovní a metodické listy": "Python worksheets & teaching notes",
  "Python – testy z minulých let": "Python past tests",
  "Řešení 1 – věk": "Solution 1 – age",
  "Řešení 2A – vlajka Lotyšska": "Solution 2A – flag of Latvia",
  "Řešení 2B – vlajka Finska": "Solution 2B – flag of Finland",
  // Téma 8 (Databáze) je od 24. 9. 2026 jen kurz v DB Browseru – úvod
  // bez počítače Karel z tématu smazal.
  "Kurz SQL v prohlížeči": "SQL course in the browser",
  "Jak toto téma učit": "How to teach this topic",
  "Plán hodin – Kurz SQL": "Lesson plans – SQL course",
  "Pracovní list – SQL": "SQL worksheet",
  "Řešení – pracovní list": "Worksheet solutions",
  "Řešení a postup – DB Browser": "Solutions and walkthrough – DB Browser",
  "Návod pro učitele – DB Browser": "Teacher's guide – DB Browser",
  "Vlastní databáze z Excelu": "Your own database from Excel",
  "Návod – vlastní databáze z Excelu": "Guide – your own database from Excel",
  "Návod pro učitele – vlastní databáze z Excelu": "Teacher's guide – your own database from Excel",
  Metodika: "Teaching notes",
  // Digitální gramotnost – jednotlivé hodiny a jejich plány
  "Kybernetická bezpečnost": "Cybersecurity",
  "Kybernetická bezpečnost – plán hodiny": "Cybersecurity – lesson plan",
  "Operační systém": "Operating system",
  "Operační systém – plán hodiny": "Operating system – lesson plan",
  "Počítačové sítě": "Computer networks",
  "Počítačové sítě – plán hodiny": "Computer networks – lesson plan",
  "Příkazový řádek": "Command line",
  "Příkazový řádek – plán hodiny": "Command line – lesson plan",
  "Řešení – Digitální gramotnost": "Solutions – Digital literacy",
  // Internet, bezpečnost a práce s informacemi (10 hodin)
  "Prezentace k hodinám": "Lesson presentations",
  "Pro žáky": "For students",
  "Začni zde": "Start here",
  "Podklady k aktivitám": "Activity materials",
  "Digitální pracovní sešit": "Digital workbook",
  "Plány hodin a metodika": "Lesson plans & teaching notes",
  "Testy A a B": "Tests A and B",
  "Klíč k testům A a B": "Answer key for tests A and B",
  "Bezpečné chování na internetu": "Safe behaviour online",
  "Hesla a dvoufaktorové ověření": "Passwords and two-factor authentication",
  "Kybernetické hrozby a phishing": "Cyber threats and phishing",
  "Šifrování, HTTPS, hash a zálohy": "Encryption, HTTPS, hashing and backups",
  "Efektivní vyhledávání": "Effective searching",
  "Ověřování zdrojů metodou 5P": "Verifying sources with the 5P method",
  "Fake news a obsah od AI": "Fake news and AI-generated content",
  "Sociální sítě a digitální stopa": "Social networks and digital footprint",
  "Soukromí, GDPR a autorská práva": "Privacy, GDPR and copyright",
  "Závěrečná bezpečnostní výzva": "Final security challenge",
  "Rizikové situace": "Risky situations",
  "Účty a faktory ověření": "Accounts and authentication factors",
  "Podezřelá schránka": "Suspicious inbox",
  "Zdroje k metodě 5P": "Sources for the 5P method",
  "Neověřený příspěvek": "Unverified post",
  "Profil Alex": "Alex's profile",
  "Incident mediálního klubu": "Media club incident",
  "Kontrola integrity – projekt A": "Integrity check – project A",
  "Kontrola integrity – projekt B": "Integrity check – project B",
  "Vyhledávací výzva": "Search challenge",
  "Díla a licence": "Works and licences",
  // Počítačová grafika a práce s multimédii (8 hodin)
  "Kontrola úplnosti": "Package completeness check",
  // Digitální gramotnost – dvě lekce ze šesti překlad neměly, takže v EN
  // verzi měly český nadpis celé karty lekce (bere se z popisku souboru).
  "Soubory a cloud": "Files and the cloud",
  "Soubory a cloud – plán hodiny": "Files and the cloud – lesson plan",
  "Software a licence": "Software and licences",
  "Software a licence – plán hodiny": "Software and licences – lesson plan",
  // Ročník je složka, ne součást názvu – viz `Python - testy z minulých let`.
  "2025-26": "2025/26",
  "Zadání test Python A": "Python test A – assignment",
  "Zadání test Python B": "Python test B – assignment",
  "Začni tady": "Start here",
  // Laboratoř byla dřív jedna s pěti moduly. Po rozdělení balíčku do hodin má
  // každá hodina svou – žák tak nevidí moduly, které do jeho hodiny nepatří.
  "Laboratoř – rastr a vektor": "Lab – raster and vector",
  "Laboratoř – barevná hloubka": "Lab – colour depth",
  "Laboratoř – komprese a formáty": "Lab – compression and formats",
  "Laboratoř – vzorkování zvuku": "Lab – audio sampling",
  "Laboratoř – cesta dat sítí": "Lab – how data travels through a network",
  "Síť naostro v příkazovém řádku": "The real network in the command line",
  "Formáty a komprese": "Formats and compression",
  "Rastr a vektor": "Raster and vector",
  "Parametry médií": "Media parameters",
  "Úprava obrázku v GIMPu": "Editing an image in GIMP",
  "Vektor v Inkscapu": "Vectors in Inkscape",
  "Zvuk a video": "Audio and video",
  "Infografika v Canvě": "Infographics in Canva",
  "Závěrečný výstup": "Final piece",
  "Bonus – co se do osmi hodin nevešlo": "Bonus – what did not fit into eight lessons",
  Bonus: "Bonus",
  "Rastrová a vektorová grafika": "Raster and vector graphics",
  "Rozlišení, barvy a barevná hloubka": "Resolution, colour and colour depth",
  "Formáty obrázků a komprese": "Image formats and compression",
  "Úprava fotografie v GIMPu": "Editing a photo in GIMP",
  "Vektorová značka v Inkscapu": "A vector mark in Inkscape",
  "Infografika a prezentace": "Infographics and presentations",
  "Závěrečný výstup a obhajoba": "Final piece and defence",
  // Umělá inteligence: hostované materiály nahrazene odkazem na kurz Elements of AI
  "Kurz Elements of AI": "The Elements of AI course",
  "Online nástroje": "Online tools",
  // Grafika a multimédia: kurz Canva na 6 hodin (30. 11. 2026)
  "Canva na 6 hodin": "Canva in 6 lessons",
  "První návrh v Canvě": "First design in Canva",
  "Písmo a hierarchie": "Type and hierarchy",
  "Barvy a obrázky": "Colour and images",
  "Prezentace s daty": "Presenting data",
  "Krátké video": "A short video",
  "Závěrečný projekt a obhajoba": "Final project and defence",
  "Zadání – pozvánka": "Assignment – invitation",
  "Zadání – oprav plakát": "Assignment – fix the poster",
  "Zadání – příspěvek": "Assignment – social media post",
  "Zadání – prezentace s daty": "Assignment – presenting data",
  "Zadání – upoutávka": "Assignment – teaser video",
  "Zadání – závěrečný projekt": "Assignment – final project",
  "Pozvánka A": "Invitation A",
  "Pozvánka B": "Invitation B",
  "Pozvánka C": "Invitation C",
  "Rozbitý plakát": "Broken poster",
  "Příspěvek A": "Post A",
  "Příspěvek B": "Post B",
  "Data – průzkum na dni otevřených dveří": "Data – open day survey",
  "Scénář – tabulka": "Storyboard – table",
  "Hodnocení, test a řešení": "Assessment, test and solutions",
  "HTML a CSS základy": "HTML and CSS basics",
  "Vibecoding": "Vibe coding",
  // Excel: sbírka úloh z Katedry informatiky PF JU (vedle cvičebnice)
  "Sbírka úloh": "Exercise collection",
  "1 – Formát a obsah buněk, listy": "1 – Cell formatting and content, sheets",
  "2 – Funkce a výrazy": "2 – Functions and expressions",
  "3 – Logické funkce": "3 – Logical functions",
  "4 – Kombinace podmínek (pokročilé)": "4 – Combining conditions (advanced)",
  "5 – Řazení, funkce DSUMA a souhrny (pokročilé)": "5 – Sorting, DSUM and subtotals (advanced)",
  "6 – Kontingenční tabulky (pokročilé)": "6 – PivotTables (advanced)",
  "7 – Kontingenční tabulky s datovým modelem (pokročilé)": "7 – PivotTables with the Data Model (advanced)",
  "8 – Grafy (pokročilé)": "8 – Charts (advanced)",
  "Hodnocení, testy a řešení": "Assessment, tests and solutions",
  "Výstupy k posouzení": "Outputs to assess",
  Obrázky: "Images",
  Média: "Media",
};

/** Anglický popisek z tabulky (NFC kvůli macOS NFD názvům); fallback = čeština. */
function enLabel(cs: string): string {
  return NAME_EN[cs.normalize("NFC")] ?? cs;
}

const byName = (a: string, b: string) => a.localeCompare(b, "cs", { numeric: true });

/* ─────────────────────────── BANKA MATERIÁLŮ ───────────────────────────
 * Plochý seznam VŠECH souborů napříč kurzy/tématy + metadata (kurz, téma,
 * typ, velikost, publikum). Slouží stránce /pro-ucitele (vyhledávání + filtry).
 * Běží při buildu na serveru (čte filesystem). */

// TOOL_ORDER bydlí v `bankLabels.ts`, protože ho potřebuje i klientská
// komponenta galerie – a ta si `materials.ts` importovat nesmí, ten sahá na
// `fs`. Re-export tu zůstává, ať se nemusí přepisovat volající.
export { TOOL_ORDER };

export type BankItem = {
  href: string;
  label: { cs: string; en: string };
  /** Přípona bez tečky, malými písmeny (např. "docx"). */
  ext: string;
  kind: Material["kind"];
  sizeBytes: number;
  /** Nástroj/dovednost = dlaždice galerie (Excel, Word, Python, Power BI…). */
  tool: string;
  /** Číslo lekce z názvu (PracL01→1, MetodL07→7); pro párování do balíčků lekcí. */
  lessonNo?: number;
  /** Pořadové číslo tématu (1-based) reprezentativního výskytu. */
  topicNo: number;
  /** Název tématu z plánu (COURSES); fallback „Téma N". */
  topicLabel: { cs: string; en: string };
  /**
   * „teacher" = metodika/plány (složka „Pro učitele"), „student" = složka
   * „Pro žáky", „both" = neurčeno (většina materiálů). Odznak v bance se
   * ukazuje jen u prvních dvou – označuje výjimku, ne výchozí stav.
   */
  audience: Audience;
  /** Název podsložky, pokud soubor leží ve skupině. */
  group?: { cs: string; en: string };
  /**
   * Název složky tak, jak je na disku – včetně číselné předpony („3. Práce…“).
   * Popisek ji zahazuje (v UI by rušila), ale řazení ji potřebuje: bez ní by
   * složky jedné lekce vyšly abecedně, ne v pořadí, ve kterém se učí.
   */
  groupSort?: string;
  /** Autor celé skupiny ze souboru `_autor.txt` (např. převzatá cvičebnice). */
  groupAuthor?: string;
  /**
   * Vlastní věta o souboru z `_popis.json` – co to je a k čemu to je.
   *
   * SCHVÁLNĚ NAPSANÁ, NE ODVOZENÁ. Dřív tu byl štítek, který typ materiálu
   * hádal z názvu, a protože hádal z textu, který je vidět hned nad ním,
   * uměl ho jen zopakovat („Řešení" a pod tím „Řešení"). Kde popis dává
   * smysl, napíše se – jinde nic nesvítí.
   */
  popis?: { cs: string; en: string };
  /** Popis celé složky z `_popis.json` (klíč `složka`). Nedědí se do podsložek. */
  groupPopis?: { cs: string; en: string };
  /**
   * Popisy nadřazených složek, které samy žádný soubor nemají (`Sbírka úloh`
   * jen sdružuje podsložky). Klíč = `groupSort` té složky. Jinak by jejich
   * `_popis.json` neměl kde vyjít – karta bere popis jen z přímých souborů.
   */
  popisySlozek?: Record<string, { cs: string; en: string }>;
  /**
   * Vlastní vysvětlivka u převzatého odkazu (z `note` v `_zdroj.json`).
   * Nahradí obecné „Převzatý materiál – otevři u zdroje“ tam, kde je potřeba
   * říct něco konkrétnějšího – třeba že učebnice bez cvičných souborů nefunguje.
   */
  sourceNote?: { cs: string; en: string };
  /**
   * Stejná prezentace jako návrh v Canvě (z `_canva.json` ve složce). Učitel si
   * ji otevře v Canvě a odtud může i stáhnout do PowerPointu. Soubor .pptx
   * v bance zůstává (Karel 1. 12. 2026: „Dáme tam pak obojí“).
   */
  canva?: string;
  /** Pořadí odkazu uvnitř `_zdroj.json` – učebnice má stát před cvičnými soubory. */
  sourceOrder?: number;
  /** Obory 1. ročníku, kde se materiál vyskytuje (po sloučení duplicit). */
  courseIds: string[];
  /** Lidsky čitelný rozsah oborů, např. „1. ročník · všechny obory". */
  coursesLabel: { cs: string; en: string };
  /**
   * Externí zdroj: převzatý materiál se NEhostuje, jen se odkazuje na originál
   * (autorská práva). `href` je pak externí URL, `ext="link"`. Vzniká z
   * `_zdroj.json` ve složce skupiny místo souborů.
   */
  external?: boolean;
  /**
   * Rozcestník tématu („Začni zde"). Leží v kořeni tématu a patří na začátek
   * výpisu, ne mezi ostatní soubory – je to první, co má člověk otevřít.
   * Odznak „učitelé" si přitom nechává, viz `isRozcestnik`.
   */
  rozcestnik?: boolean;
  /**
   * Nástroj, který běží tady na webu (virtuální Windows, kurz SQL). Není to
   * soubor ani cizí odkaz – `href` je naše vnitřní cesta. Vzniká
   * z `_nastroj.json`.
   *
   * Vlastní příznak potřebuje ze dvou důvodů: bez něj by se u položky ukázalo
   * „Převzatý materiál – otevři u původního zdroje" (to platí pro `external`),
   * a hero by ho započítal mezi soubory ke stažení, což není.
   */
  interactive?: boolean;
  /**
   * Otevřít do nové karty místo do stejné. Nesou to laboratoře a podobné
   * stránky z `public/` – je to samostatná stránka, ne část banky, a učitel
   * o rozescrollovaný seznam materiálů přijít nemá.
   */
  novaKarta?: boolean;
  /**
   * ZIP s ukázkami do výkladu a počet souborů v něm (`Obrázky.zip` vedle
   * složky `Obrázky/`, kterou banka nevypisuje). Bez tohohle by řádek říkal
   * jen „ZIP · Obrázky · 1,5 MB" a učitel by netušil, jestli si stahuje
   * materiál k hodině, nebo přílohu k výkladu.
   */
  ukazky?: number;
};

// Obsah je napříč obory sdílený, ale jednotlivé obory mají v plánu různě
// úplné názvy témat. Pro banku bereme názvy z NEJÚPLNĚJŠÍHO plánu (1L), ať je
// kategorizace i popisek konzistentní u všech oborů (jinak se duplicity neslučí).
const TOPIC_SOURCE = [...COURSES].sort((a, b) => b.items.length - a.items.length)[0];

/**
 * Názvy témat, která nejsou v žádném plánu ročníku (`COURSES`). Slouží pro
 * ucelené balíčky, které se do plánu nevejdou nebo se učí napříč obory –
 * bez nich by se v bance zobrazilo jen „Téma 10". Klíč = číslo složky.
 */
/**
 * Ruční názvy témat. Mají PŘEDNOST před plánem: číslo složky je jen pořadí
 * v plánu 1L, takže téma 9 (Power BI) by se jinak jmenovalo „Časová rezerva
 * a opakování" – což je název devátého bodu plánu, ne toho, co ve složce je.
 */
const TOPIC_EXTRA: Record<number, { cs: string; en: string }> = {
  9: {
    cs: "Data a jejich vizualizace",
    en: "Data and its visualisation",
  },
  10: {
    cs: "Umělá inteligence a odpovědné používání",
    en: "Artificial intelligence and responsible use",
  },
  // V plánu 1L (ze kterého se berou názvy) tohle téma není – nejblíž je „Úvod
  // do informatiky". V plánech 1S a 1P ale samostatné je, a virtuální Windows
  // na něj vydají na celou hodinu.
  11: {
    cs: "Operační systémy a práce se soubory",
    en: "Operating systems and working with files",
  },
  // Dlaždice Webovky (Karel 9. 11. 2026). Název musí sedět na pravidlo
  // „tvorba webových“ v `toolOf`.
  12: {
    cs: "Tvorba webových stránek",
    en: "Building web pages",
  },
};

function topicLabelOf(topicIndex: number): { cs: string; en: string } {
  const rucni = TOPIC_EXTRA[topicIndex + 1];
  if (rucni) return rucni;
  const item = TOPIC_SOURCE?.items[topicIndex] ?? COURSES.map((c) => c.items[topicIndex]).find(Boolean);
  if (item) return { cs: item.title.cs, en: item.title.en };
  return { cs: `Téma ${topicIndex + 1}`, en: `Topic ${topicIndex + 1}` };
}

/**
 * Dlaždice galerie podle OBSAHU (ne podle přípony): klíčová slova ve skupině,
 * tématu a názvu souboru. Pořadí pravidel je důležité (Databáze před Excelem
 * kvůli PowerQuery/Accessu).
 */
/**
 * Složky, jejichž název sám o sobě určuje dlaždici. Klíč = název složky
 * malými písmeny, hodnota = dlaždice.
 */
const SLOZKA_NASTROJE: Record<string, string> = {
  word: "Word",
  excel: "Excel",
  powerbi: "Power BI",
  "power bi": "Power BI",
};

/**
 * Do které dlaždice materiál patří.
 *
 * `groupCs` je název složky, ve které leží (u vnořených „Word › Tabulky").
 * Když se PRVNÍ část jmenuje přesně podle nástroje, rozhoduje ona a přípona
 * se neřeší. Bez toho spadl `.xlsx` se zdrojem dat pro hromadnou
 * korespondenci z Wordu do Excelu – u úlohy, která ho potřebuje, by chyběl,
 * a to je táž chyba jako ten rozbitý odkaz, kvůli kterému se cvičebnice na
 * web nahrávala. Složek pojmenovaných přesně „Word"/„Excel"/„PowerBI" je
 * v bance hrstka, takže se tím nic jiného nehne (ověřeno na počtech
 * v `materials.test.ts`).
 */
function toolOf(hay: string, ext: string, groupCs?: string): string {
  const prvni = (groupCs ?? "").split(" › ")[0].trim().toLowerCase();
  const podleSlozky = SLOZKA_NASTROJE[prvni];
  if (podleSlozky) return podleSlozky;

  const h = hay.toLowerCase();
  // Úplně nahoře: názvy webů o HTML a CSS by jinak mohly chytit jiné pravidlo.
  if (/tvorba webov/.test(h)) return "Webovky";
  if (/internet, bezpečnost|internet a bezpe/.test(h)) return "Internet a bezpečnost";
  if (/umělá inteligence|ai fluency|práce s ai/.test(h)) return "Umělá inteligence";
  if (/power\s?bi/.test(h) || ext === "pbix") return "Power BI";
  if (/databáz|databaz|powerquery|access/.test(h) || ext === "accdb") return "Databáze";
  // Nad Excelem schválně: obě tabulky grafiky jsou .csv, takže by je jinak
  // pohltilo pravidlo pro Excel (ověřeno – přesně to se dělo).
  if (/grafik|multimédi|multimedi|rastr|vektor/.test(h)) return "Grafika a multimédia";
  if (/excel|tabulkov/.test(h) || ["xlsx", "xlsm", "xls", "csv"].includes(ext)) return "Excel";
  if (/word|textov[ýy] procesor/.test(h)) return "Word";
  if (/python|programován|algoritm/.test(h) || ["py", "ipynb"].includes(ext)) return "Python";
  // Nad digitální gramotností: ta má v plánu 1L v cíli „práci s operačním
  // systémem", takže by si operační systémy vzala k sobě.
  //
  // Schválně se hledá CELÝ název tématu, ne jen „operační systém": `hay`
  // obsahuje i název souboru, takže kratší vzorek si přitáhl i pracovní list
  // „1. Operační systém" a jeho plán hodiny z digitální gramotnosti. Lekci 01
  // to z jejího tématu vytrhlo a číslování tam začínalo dvojkou.
  // Název musí sedět na `TOPIC_EXTRA[11]` – když se přejmenuje tam, patří to
  // přepsat i sem.
  if (/opera[čc]n[íi] syst[ée]my a pr[áa]ce se soubory|virtu[áa]ln[íi] windows/.test(h))
    return "Operační systémy";
  if (/digit[áa]ln[íi] gramotnost|[úu]vod do informatiky/.test(h)) return "Digitální gramotnost";
  return "Ostatní";
}

/** Číslo lekce z názvu souboru: „PracL01…"→1, „MetodL00…"→0, „1. …"→1. */
function lessonNoOf(file: string): number | undefined {
  const m = file.match(/(?:^|[a-zA-Z])0*(\d+)/);
  return m ? parseInt(m[1], 10) : undefined;
}

function coursesLabelOf(courseIds: string[], total: number): { cs: string; en: string } {
  if (total > 0 && courseIds.length >= total) {
    return { cs: "1. ročník · všechny obory", en: "Year 1 · all fields" };
  }
  const cs = courseIds.map((id) => COURSES.find((c) => c.id === id)?.field.cs ?? id).join(", ");
  const en = courseIds.map((id) => COURSES.find((c) => c.id === id)?.field.en ?? id).join(", ");
  return { cs: `1. ročník · ${cs}`, en: `Year 1 · ${en}` };
}

/**
 * Zakóduje jednu část cesty do adresy souboru.
 *
 * PROČ NE ROVNOU `encodeURIComponent`. Ten escapuje i ČÁRKU na `%2C` – a tu
 * Next u statických souborů zpátky nedekóduje, takže adresa vede na 404.
 * Tiše to lámalo stahování u každého materiálu s čárkou v názvu, například
 * „Hodnocení, testy a řešení.docx“ nebo „4. Šifrování, HTTPS, hash a zálohy.pptx“.
 * Čárka je přitom podle RFC 3986 v cestě povolená, takže se vrací zpátky.
 *
 * Diakritika a mezery se escapovat MUSÍ – ty Next dekóduje správně a bez
 * escapování by adresa nebyla platná.
 */
function encodeSegment(s: string): string {
  return encodeURIComponent(s).replace(/%2C/g, ",");
}

/**
 * Pořadí materiálu uvnitř jedné úlohy, v tom sledu, v jakém se otevírají:
 * zadání → pracovní soubor → podklady → řešení.
 *
 * Bez tohohle o něm rozhodovala abeceda – a česky se Ř řadí PŘED Z, takže
 * se v každé úloze cvičebnice nabídlo nejdřív řešení a teprve pod ním zadání.
 * Přesně naopak, než se úloha dělá.
 *
 * Pracovní soubor stojí hned za zadáním, protože v něm žák začne. Podklady
 * (obrázky, zdrojová data, CSV) jsou až za ním – sáhne po nich, až když je
 * v úloze potřebuje.
 */
function rolePoradi(label: string): number {
  if (/^zadání/i.test(label)) return 0;
  if (/^pracovní soubor/i.test(label)) return 1;
  if (/^řešení/i.test(label)) return 3;
  return 2;
}

/** Dvojjazyčná věta v `_popis.json`. */
type Popis = { cs: string; en: string };

/**
 * Pracovní soubor úlohy z cvičebnice (Word, Excel).
 *
 * Na disku se jmenuje přesně tak, jak ho uvádí zadání – `01_tabulka.xlsx`,
 * `olympiada1.docx` –, aby ho žák po stažení našel pod stejným jménem, jaké
 * čte v zadání. Dřív se všechny jmenovaly „Pracovní soubor“ a se zadáním se
 * nepotkaly (Karel 25. 9. 2026). V bance ale dál vystupuje jako pracovní
 * soubor: tím se řadí hned za zadání (`rolePoradi`) a dá se přeložit.
 */
const PRACOVNI_SOUBOR = /^(\d{2}_\S+|olympiada1)\.(docx|docm|xlsx|xlsm)$/i;

/**
 * Podklady, které zadání taky jmenuje (CSV k importu, zdroj dat hromadné
 * korespondence…). Jméno mají ve stejném tvaru jako pracovní soubor, takže
 * je vzor nerozliší – vyjmenované jsou tady. Ostatní podklady (obrázky,
 * „Zdrojová data“) zadání nejmenuje a nesou popisné jméno.
 */
const PODKLADY_ULOH = new Set([
  "25_preklady_dokumentu_anotace.docx",
  "28_hromadna_korespondence_vysledkyOH.xlsx",
  "32_prehled_prodeje.csv",
  "32_kniha_jizd.csv",
  "32_pocasi.txt",
  "33_prace.accdb",
  "33_prehled_prodeje.xml",
  // Databáze: ukázková tabulka k návodu „Vlastní databáze z Excelu“ (leží
  // v lekci, ne v Úlohách – proto se podklady hledají dřív než Úlohy).
  "filmy.csv",
]);

function pracovniSoubor(file: string, segs: string[]): Popis | null {
  const jmeno = file.normalize("NFC");
  if (PODKLADY_ULOH.has(jmeno)) return { cs: `Podklad (${file})`, en: `Handout (${file})` };
  const vUloze = segs.some((s) => s.normalize("NFC") === "Úlohy");
  if (!vUloze) return null;
  if (!PRACOVNI_SOUBOR.test(jmeno)) return null;
  return { cs: `Pracovní soubor (${file})`, en: `Working file (${file})` };
}

/**
 * Banka pro jednu jazykovou verzi stránky: do prohlížeče jde jen její jazyk,
 * druhá verze přijde s přechodem na její adresu.
 *
 * Výjimka je /en: české `label` a `group` tam zůstávají, protože BankBrowser
 * podle nich skládá lekce a složky a měření stahování posílá český název.
 */
export function polozkyProJazyk(items: BankItem[], lang: Lang): BankItem[] {
  type Pole = { cs: string; en: string };
  const jen = (pole: Pole) => ({ [lang]: pole[lang] }) as Pole;
  const zakladni = lang === "cs" ? jen : (pole: Pole) => pole;
  return items.map((it) => ({
    ...it,
    label: zakladni(it.label),
    topicLabel: jen(it.topicLabel),
    coursesLabel: jen(it.coursesLabel),
    ...(it.group && { group: zakladni(it.group) }),
    ...(it.popis && { popis: jen(it.popis) }),
    ...(it.groupPopis && { groupPopis: jen(it.groupPopis) }),
    ...(it.sourceNote && { sourceNote: jen(it.sourceNote) }),
    ...(it.popisySlozek && {
      popisySlozek: Object.fromEntries(
        Object.entries(it.popisySlozek).map(([k, v]) => [k, jen(v)]),
      ),
    }),
  }));
}

export function getBankItems(): BankItem[] {
  // Sloučení duplicit napříč obory (1L/1S/1P): klíč = nástroj+skupina+název+typ,
  // NE číslo tématu (Excel je v 1L téma 4, v 1S/1P téma 3). Soubory jsou
  // ve sdílených složkách byte-shodné, takže reprezentant = první výskyt.
  const seen = new Map<string, BankItem>();

  /**
   * Odkazy `_stejne.txt`: složka jiného oboru, která říká „tohle učíme taky",
   * aniž by tytéž soubory ležely na disku podruhé.
   *
   * PROČ TO EXISTUJE. Obor se do `courseIds` dostane jen tím, že materiál
   * fyzicky leží i v jeho složce – a u cvičebnice k Office je to 48 MB, které
   * by se musely uložit třikrát. Bez toho by ale u Wordu a Excelu svítilo
   * „1. ročník · technické lyceum", takže by kolega ze strojírenství nabyl
   * dojmu, že to na něj neplatí. Jeden řádek v textovém souboru je levnější
   * než 96 MB binárek v historii repozitáře navždy.
   *
   * Obsah souboru = značka oboru, ze kterého se materiály berou (např. `1L`).
   */
  const odkazy: { courseId: string; groupCs: string }[] = [];

  let courseDirs: string[];
  try {
    courseDirs = fs
      .readdirSync(ROOT, { withFileTypes: true })
      .filter((d) => d.isDirectory())
      .map((d) => d.name)
      .sort(); // 1L první = reprezentant po sloučení (má kompletní plán)
  } catch (err) {
    // Chybějící složka je legitimní stav (zatím nejsou materiály); cokoli jiného
    // (práva, poškozený FS) je ale chyba, kterou chceme vidět v build logu.
    if ((err as NodeJS.ErrnoException).code !== "ENOENT") {
      console.warn(`[materials] Nepodařilo se přečíst složku materiálů (${ROOT}):`, err);
    }
    return [];
  }
  const totalCourses = courseDirs.length;

  for (const courseId of courseDirs) {
    const courseDir = path.join(ROOT, courseId);
    let topicDirs: string[];
    try {
      topicDirs = fs
        .readdirSync(courseDir, { withFileTypes: true })
        .filter((d) => d.isDirectory())
        .map((d) => d.name);
    } catch (err) {
      console.warn(`[materials] Nepodařilo se přečíst složku kurzu ${courseDir}:`, err);
      continue;
    }

    for (const topicDir of topicDirs) {
      const m = topicDir.match(/^(\d+)/);
      if (!m) continue;
      const topicIndex = parseInt(m[1], 10) - 1;
      if (topicIndex < 0) continue;

      const topicLabel = topicLabelOf(topicIndex);

      // Rekurzivně projde téma; sleduje publikum (_ucitel → teacher) a skupinu.
      const walk = (
        absDir: string,
        segs: string[],
        audience: Audience,
        group?: { cs: string; en: string },
        groupAuthor?: string,
        groupSort?: string,
        popisyPredku?: Record<string, Popis>,
      ) => {
        /**
         * `_popis.json` téhle složky. SCHVÁLNĚ SE NEDĚDÍ do podsložek:
         * popis Wordu nemá co dělat u každé z 32 úloh. Každá složka, která
         * chce něco říct, si to napíše sama.
         *
         * Tvar:
         *   { "složka": {cs,en}, "soubory": { "Zadání.pdf": {cs,en} } }
         */
        let popisSlozky: Popis | undefined;
        let popisySouboru: Record<string, Popis> = {};
        try {
          const raw = fs.readFileSync(path.join(absDir, "_popis.json"), "utf8");
          const parsed = JSON.parse(raw) as { složka?: Popis; soubory?: Record<string, Popis> };
          popisSlozky = parsed.složka;
          popisySouboru = parsed.soubory ?? {};
        } catch (err) {
          // Chybějící soubor je běžný stav; poškozený ale ne – bez hlášky by
          // Karel psal popis a divil se, že se nikde neukáže.
          if ((err as NodeJS.ErrnoException).code !== "ENOENT") {
            console.warn(`[materials] Neplatný _popis.json v ${absDir}:`, err);
          }
        }

        // `_canva.json`: { "1. Název.pptx": "https://canva.link/…" } (odkaz na šablonu).
        // Klíče v NFC – macOS vrací názvy souborů rozložené (NFD).
        let canvaOdkazy: Record<string, string> = {};
        try {
          const raw = fs.readFileSync(path.join(absDir, "_canva.json"), "utf8");
          const parsed = JSON.parse(raw) as Record<string, unknown>;
          canvaOdkazy = Object.fromEntries(
            Object.entries(parsed)
              .filter(([, v]) => typeof v === "string" && /^https:\/\/(www\.canva\.com|canva\.link)\//.test(v))
              .map(([k, v]) => [k.normalize("NFC"), v as string]),
          );
        } catch (err) {
          if ((err as NodeJS.ErrnoException).code !== "ENOENT") {
            console.warn(`[materials] Neplatný _canva.json v ${absDir}:`, err);
          }
        }

        let ents: fs.Dirent[] = [];
        try {
          ents = fs.readdirSync(absDir, { withFileTypes: true }).filter((x) => !isHidden(x.name));
        } catch (err) {
          console.warn(`[materials] Nepodařilo se přečíst složku ${absDir}:`, err);
          return;
        }
        ents.sort((a, b) => byName(a.name, b.name));
        // Složka bez vlastních souborů (jen podsložky): svůj popis předá
        // dětem, aby se ukázal na její kartě. Viz `popisySlozek`.
        const maSoubory = ents.some((x) => x.isFile());
        const popisyDetem =
          popisSlozky && !maSoubory && groupSort
            ? { ...(popisyPredku ?? {}), [groupSort]: popisSlozky }
            : popisyPredku;
        for (const e of ents) {
          if (e.isDirectory()) {
            if (isSourceDir(path.join(absDir, e.name))) continue;
            let aud = audience;
            let grp = group;
            let grpSort = groupSort;
            if (isTeacherDir(e.name)) aud = "teacher";
            else if (isStudentDir(e.name)) aud = "student";
            else {
              // Vnořená složka si nese i rodiče. Bez toho se „Obrázky" uvnitř
              // hodiny zobrazily jako samostatná složka vedle hodin – a protože
              // se stejnojmenné složky z různých hodin slily, nebylo poznat,
              // ke které hodině obrázek patří. Na disku hodina všechno má,
              // v bance to musí být vidět taky.
              const gl = displayName(e.name);
              grp = group
                ? { cs: `${group.cs} › ${gl}`, en: `${group.en} › ${enLabel(gl)}` }
                : { cs: gl, en: enLabel(gl) };
              grpSort = groupSort ? `${groupSort}/${e.name}` : e.name;
            }
            // `_autor.txt` ve složce = autor celé skupiny (dědí se dovnitř)
            let author = groupAuthor;
            try {
              const a = fs.readFileSync(path.join(absDir, e.name, "_autor.txt"), "utf8").trim();
              if (a) author = a;
            } catch {
              /* složka autora nemá – dědíme z nadřazené */
            }
            // Složka jen odkazuje na materiály jiného oboru – nesestupuje se
            // do ní (stejně je prázdná), jen se poznamená, komu je přiznat.
            let jeOdkaz = false;
            try {
              const cil = fs
                .readFileSync(path.join(absDir, e.name, "_stejne.txt"), "utf8")
                .trim();
              if (cil && grp) {
                odkazy.push({ courseId, groupCs: grp.cs });
                jeOdkaz = true;
              }
            } catch {
              /* běžná složka – jede se dál */
            }
            if (jeOdkaz) continue;
            walk(path.join(absDir, e.name), [...segs, e.name], aud, grp, author, grpSort, popisyDetem);
          } else if (e.isFile() && e.name === "_nastroj.json") {
            // Nástroj, který běží tady na webu – ve složce tématu není soubor
            // ke stažení, ale odkaz dovnitř webu (např. /windows).
            //
            // Schválně vedle `_zdroj.json`, ne uvnitř něj: `_zdroj.json` je pro
            // CIZÍ materiál, který nehostujeme, a nese s sebou atribuci
            // původnímu autorovi. Tohle je naše a žádnou atribuci nechce.
            // `kod` = veřejný vstupní kód pro učitele z jiných škol; musí sedět
            // s `VEREJNE_KODY` v src/lib/win/pristup.ts.
            type Nastroj = { cs?: string; en?: string; url?: string; note?: { cs: string; en: string } };
            let nastroje: Nastroj[];
            try {
              const parsed = JSON.parse(fs.readFileSync(path.join(absDir, e.name), "utf8"));
              nastroje = Array.isArray(parsed) ? parsed : [parsed];
            } catch (err) {
              console.warn(`[materials] Neplatný _nastroj.json v ${absDir}:`, err);
              continue;
            }
            // Pořadí v souboru rozhoduje, stejně jako u `_zdroj.json`. Bez toho
            // řadila abeceda a „Virtuální macOS" předbíhal „Virtuální Windows 11"
            // – přitom Windows jsou základ a macOS na ně navazuje.
            let poradiNastroje = 0;
            for (const n of nastroje) {
              if (!n.cs || !n.url) continue;
              const poradi = poradiNastroje;
              poradiNastroje += 1;
              const tool = toolOf(`${group?.cs ?? ""} ${topicLabel.cs} ${n.cs}`, "", group?.cs);
              const key = [tool, audience, group?.cs ?? "", "__nastroj__", n.cs, "link"]
                .join("|")
                .normalize("NFC")
                .toLowerCase();
              const existing = seen.get(key);
              if (existing) {
                if (!existing.courseIds.includes(courseId)) existing.courseIds.push(courseId);
                continue;
              }
              seen.set(key, {
                href: n.url,
                label: { cs: n.cs, en: n.en ?? n.cs },
                ext: "link",
                kind: "link",
                sizeBytes: 0,
                tool,
                topicNo: topicIndex + 1,
                topicLabel,
                audience,
                group,
                groupAuthor,
                groupSort,
                interactive: true,
                sourceNote: n.note,
                sourceOrder: poradi,
                courseIds: [courseId],
                coursesLabel: { cs: "", en: "" },
              });
            }
          } else if (e.isFile() && e.name === "_zdroj.json") {
            // Převzatá skupina: místo souborů jen odkaz na originál (autorská práva).
            // Smí být jeden odkaz, nebo pole – učebnice a cvičné soubory k ní
            // patří k sobě a mají být vidět jako dvě položky v jedné složce.
            type Zdroj = { cs?: string; en?: string; url?: string; note?: { cs: string; en: string } };
            let parsed: Zdroj | Zdroj[];
            try {
              parsed = JSON.parse(fs.readFileSync(path.join(absDir, e.name), "utf8"));
            } catch (err) {
              // Poškozený _zdroj.json by jinak tiše zahodil odkaz na materiál.
              console.warn(`[materials] Neplatný _zdroj.json v ${absDir}:`, err);
              continue;
            }
            const zdroje = Array.isArray(parsed) ? parsed : [parsed];
            for (const [poradi, src] of zdroje.entries()) {
              // URL je volitelná: bez ní je to jen informační atribuce (materiál
              // třetí strany, který tu nehostujeme ani neodkazujeme).
              if (!src.cs) continue;
              const tool = toolOf(`${group?.cs ?? ""} ${topicLabel.cs} ${src.cs}`, "", group?.cs);
              const key = [tool, audience, group?.cs ?? "", "__zdroj__", src.cs, "link"]
                .join("|")
                .normalize("NFC")
                .toLowerCase();
              const existing = seen.get(key);
              if (existing) {
                if (!existing.courseIds.includes(courseId)) existing.courseIds.push(courseId);
                continue;
              }
              // „4. Síťová stavebnice“ v Podkladech k aktivitám: číslo před
              // tečkou zařadí cizí odkaz do karty své hodiny jako soubory
              // („4. Laboratoř…“) a v názvu se, stejně jako u nich, nezobrazí.
              const cisloLekce = /^\d+[.)]\s/.test(src.cs) ? parseInt(src.cs, 10) : undefined;
              seen.set(key, {
                href: src.url ?? "",
                label: { cs: displayName(src.cs), en: displayName(src.en ?? src.cs) },
                ext: "link",
                kind: "link",
                sizeBytes: 0,
                tool,
                lessonNo: cisloLekce,
                topicNo: topicIndex + 1,
                topicLabel,
                audience,
                group,
                groupAuthor,
                groupSort,
                external: true,
                sourceNote: src.note,
                sourceOrder: poradi,
                // Složka jen s odkazy (Minecraft Education Edition) potřebuje
                // úvodní text – jak hru rozchodit a jakou licenci škola potřebuje.
                groupPopis: popisSlozky,
                courseIds: [courseId],
                coursesLabel: { cs: "", en: "" },
              });
            }
          } else if (e.isFile()) {
            const file = e.name;
            const ext = path.extname(file).slice(1).toLowerCase();
            const pracovni = pracovniSoubor(file, segs);
            const label = pracovni?.cs ?? cleanLabel(file);
            const tool = toolOf(`${group?.cs ?? ""} ${topicLabel.cs} ${label}`, ext, group?.cs);
            const key = [tool, audience, group?.cs ?? "", label, ext]
              .join("|")
              .normalize("NFC")
              .toLowerCase();

            const existing = seen.get(key);
            if (existing) {
              if (!existing.courseIds.includes(courseId)) existing.courseIds.push(courseId);
              continue;
            }

            // HTML v bance není dokument ke stažení, ale hotová stránka:
            // laboratoře ke grafice, „Podezřelá schránka", „Laboratoř
            // fungování AI". Stažené z prohlížeče jsou k ničemu, kdežto
            // otevřené fungují rovnou – leží v `public/`, takže je Vercel
            // servíruje tak, jak jsou.
            const jeStranka = ext === "html";

            // `Obrázky.zip` vedle složky `Obrázky/` se `_zdroje.txt`: přesně
            // ten balík, kterým se skrytá složka nahrazuje. Počet souborů
            // bereme ze složky, ne ze ZIPu – je to totéž a je to levnější.
            let ukazky: number | undefined;
            if (ext === "zip") {
              const zdrojova = path.join(absDir, file.slice(0, -4));
              if (isSourceDir(zdrojova)) {
                try {
                  ukazky = fs
                    .readdirSync(zdrojova, { withFileTypes: true })
                    .filter((z) => z.isFile() && z.name !== "_zdroje.txt").length;
                } catch (err) {
                  console.warn(`[materials] Nepodařilo se spočítat ukázky v ${zdrojova}:`, err);
                }
              }
            }

            const parts = [courseId, ...segs, file].map(encodeSegment);
            let sizeBytes = 0;
            try {
              sizeBytes = fs.statSync(path.join(absDir, file)).size;
            } catch (err) {
              console.warn(`[materials] Nepodařilo se zjistit velikost souboru ${file}:`, err);
            }
            seen.set(key, {
              href: "/materialy/" + parts.join("/"),
              label: pracovni ?? { cs: label, en: enLabel(label) },
              ext,
              kind: kindFromExt(path.extname(file)),
              sizeBytes,
              tool,
              lessonNo: lessonNoOf(file),
              topicNo: topicIndex + 1,
              topicLabel,
              audience: isRozcestnik(file) ? "teacher" : audience,
              rozcestnik: isRozcestnik(file) || undefined,
              interactive: jeStranka || undefined,
              novaKarta: jeStranka || undefined,
              ukazky,
              group,
              groupAuthor,
              groupSort,
              popis: popisySouboru[file],
              canva: canvaOdkazy[file.normalize("NFC")],
              groupPopis: popisSlozky,
              popisySlozek: popisyPredku,
              courseIds: [courseId],
              coursesLabel: { cs: "", en: "" },
            });
          }
        }
      };

      walk(path.join(courseDir, topicDir), [topicDir], "both");
    }
  }

  const items = [...seen.values()];

  // Teprve tady, ne během procházení: `_stejne.txt` může ukazovat na obor,
  // který se projde až po něm, a pořadí složek se nemá řešit.
  for (const o of odkazy) {
    for (const it of items) {
      const g = it.group?.cs;
      // Odkaz na `Word` platí i pro `Word › 01. Formát písma` – jinak by se
      // přiznaly jen soubory ležící přímo v kořeni skupiny.
      if (!g || (g !== o.groupCs && !g.startsWith(`${o.groupCs} › `))) continue;
      if (!it.courseIds.includes(o.courseId)) it.courseIds.push(o.courseId);
    }
  }

  for (const it of items) it.coursesLabel = coursesLabelOf(it.courseIds, totalCourses);

  const order = (t: string) => {
    const i = TOOL_ORDER.indexOf(t);
    return i < 0 ? 99 : i;
  };
  items.sort(
    (a, b) =>
      order(a.tool) - order(b.tool) ||
      a.audience.localeCompare(b.audience) ||
      a.topicNo - b.topicNo ||
      // soubory ze stejné složky (skupiny) drží u sebe, až pak podle názvu
      byName(a.groupSort ?? a.group?.cs ?? "", b.groupSort ?? b.group?.cs ?? "") ||
      // Ve složce se soubory i odkazy (Canva na 6 hodin › Pro učitele) jdou
      // nejdřív vlastní dokumenty k hodinám, odkazy ven až pod ně, pohromadě
      // (Karel 30. 11. 2026). Jinak by je promíchala abeceda.
      Number(a.kind === "link") - Number(b.kind === "link") ||
      (a.sourceOrder ?? 0) - (b.sourceOrder ?? 0) ||
      // Laboratoř stojí v lekci první. Bez tohohle o jejím místě rozhodovala
      // abeceda: v „Rastrová a vektorová grafika" vyšla první, ve „Formáty
      // obrázků a komprese" třetí – a v tématu to vypadalo jako nepořádek.
      Number(Boolean(b.novaKarta)) - Number(Boolean(a.novaKarta)) ||
      // Balík ukázek je naopak příloha k výkladu – patří pod materiály lekce,
      // ne mezi ně. Taky ho jinak rozhazovala abeceda (v jedné lekci druhý,
      // ve druhé poslední).
      Number(Boolean(a.ukazky)) - Number(Boolean(b.ukazky)) ||
      // Zadání → podklady → řešení. Musí být NAD abecedou, jinak si ji Ř a Z
      // prohodí (viz `rolePoradi`).
      rolePoradi(a.label.cs) - rolePoradi(b.label.cs) ||
      byName(a.label.cs, b.label.cs),
  );
  return items;
}

/** Počty materiálů na obor (dlaždice) + zda obor má i učitelskou část (metodika). */
export function getBankToolCounts(): { tool: string; count: number; hasTeacher: boolean }[] {
  const counts = new Map<string, number>();
  const teacher = new Map<string, boolean>();
  for (const it of getBankItems()) {
    counts.set(it.tool, (counts.get(it.tool) ?? 0) + 1);
    // „učitelská část" = metodika / plán / řešení (i když je řešení viditelné všem)
    const g = (it.group?.cs ?? "").normalize("NFC").toLowerCase();
    if (it.audience === "teacher" || /řešen|metod|pl[áa]n/.test(g)) teacher.set(it.tool, true);
  }
  return TOOL_ORDER.filter((t) => counts.has(t)).map((t) => ({
    tool: t,
    count: counts.get(t)!,
    hasTeacher: teacher.get(t) ?? false,
  }));
}
