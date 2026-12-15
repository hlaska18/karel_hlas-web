/**
 * Související pojmy pro hledání v bance (Karel 15. 12. 2026: „člověk hledá
 * databáze a bylo by fajn, kdyby mu vyhledávač našel SQL – takhle by to
 * mělo být u všeho“).
 *
 * Každý řádek je jedna oblast. Když slovo dotazu sedí na některý pojem
 * z řádku, hledání najde i materiály s ostatními pojmy z téhož řádku.
 * Přímé shody jsou vždy výš než shody přes související pojem.
 *
 * Do řádku patří jen jména téže oblasti a jejích nástrojů, ne podtémata:
 * „databáze“ ~ SQL ~ DBLAB ano, „phishing“ ani „kontingenční“ ne – to by
 * z hledání phishingu udělalo celou bezpečnost a z kontingenčních tabulek
 * celý Excel.
 *
 * Jak doplňovat:
 * - Psát normálně s diakritikou, velikost písmen nevadí.
 * - Jen slova, která jednoznačně patří k oblasti. Obecná slova (síť mimo
 *   sítě, program, soubor, ověření, model, data…) sem nepatří, jinak by
 *   třeba „neuronová síť“ táhla hledání „síť“ k umělé inteligenci.
 * - Víceslovný pojem musí být v materiálu celý, ale spouští ho každé jeho
 *   slovo – proto ani ve víceslovných pojmech nesmí být obecné slovo.
 *   Slova pojmu se hledají kdekoli v textu položky: „textový procesor“
 *   by sedělo na Textové funkce z tématu Tabulkové procesory.
 * - Žádné nástroje, které tvoří celé téma (GIMP, Canva, Minecraft), ani
 *   název tématu jako pojem u nástroje: „gimp“ by pak našel celou grafiku.
 *   Ani přípony souborů (HTML) – laboratoře jsou HTML soubory.
 * - Po změně pusť testy (hledaniBanky.test.ts) a zkus pár dotazů na webu.
 */
export const SOUVISEJICI_POJMY: string[][] = [
  ["databáze", "database", "SQL", "DBLAB", "SQLite", "Access", "DB Browser"],
  ["kyberbezpečnost", "kybernetická bezpečnost", "kybernetické hrozby", "cybersecurity"],
  ["umělá inteligence", "artificial intelligence", "AI", "ChatGPT", "Copilot", "Gemini", "chatbot", "strojové učení", "neuronová"],
  ["síť", "sítě", "síťová", "networks", "NETLAB", "router", "Wi-Fi"],
  ["Excel", "tabulkový procesor", "tabulkové procesory", "spreadsheet"],
  ["Word", "textový editor"],
  ["prezentace", "presentation", "PowerPoint"],
  ["grafika", "graphics"],
  ["programování", "programming", "Python", "kódování", "coding", "algoritmus", "algoritmy", "ALGOLAB"],
  ["operační systém", "operační systémy", "operating system", "Windows", "macOS", "Linux"],
  ["příkazový řádek", "command line", "terminál", "cmd", "PowerShell"],
  ["web", "webovky", "webové stránky", "website"],
  ["Power BI", "PowerBI"],
  ["cloud", "OneDrive", "záloha", "zálohy", "zálohování", "backup"],
  ["licence", "autorská práva", "autorské právo", "copyright", "Creative Commons", "GDPR", "soukromí"],
  ["dezinformace", "fake news", "hoax", "hoaxy"],
  ["video", "zvuk", "audio"],
];
