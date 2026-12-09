"""
Obsah kurzu Canva na 6 hodin. Z tohohle souboru vyrob.py skládá prezentace,
plán hodin, pracovní sešit, hodnocení a zadání. Text měň TADY, ne v souborech.

Fakta o Canvě ověřená 30. 11. 2026 na canva.com (nápověda a stránky vzdělávání):
  - Canva pro vzdělávání je zdarma pro učitele a žáky základních a středních
    škol na celém světě; učitel se ověřuje (školní doména hned, jinak doklady,
    posouzení do 48 hodin). Žák se dostane dovnitř jen pozvánkou od učitele.
  - Pozvánka: Nastavení → Lidé → Pozvat lidi → Zkopírovat odkaz na pozvánku;
    pro žáky bez e-mailu kód pozvánky (Pozvat lidi → Přes kód), který se sám
    obnovuje každé 4 hodiny.
  - AI pro žáky ve výchozím stavu jen Magic Media, Dream Lab a Magic Insights,
    ostatní zapíná správce školního účtu (každou funkci zvlášť).
  - Sdílet → Stáhnout: typ souboru PNG, JPG, PDF s předvolbou Digitální (96 dpi)
    nebo Tisk (300 dpi; nápověda je jmenuje Standardní a Tiskové PDF), MP4,
    PPTX (jen prezentace; v PowerPointu může vypadat jinak, animace a vložená
    videa nejsou podporované).
  - Licence: obsah zdarma smí do školních projektů i příspěvků na sociální sítě;
    obsah Pro v Canvě pro vzdělávání jen pro výuku a nekomerčně; hudba zdarma
    jen pro osobní použití, ne komerčně ani propagačně. Prvek se nesmí
    přeprodávat ani použít jako součást loga (kromě písem).
  - Sadu pro značku v Canvě pro vzdělávání zakládají jen správci, proto si žáci
    styl zapisují na kartu stylu.
  - Změnu velikosti mají v Canvě pro vzdělávání i žáci: tlačítko „Změň vel.“
    nahoře v editoru, v nabídce „Kopíruj a změň vel.“ (původní návrh zůstane)
    a „Změnit velikost tohoto návrhu“.
Názvy tlačítek ověřené 9. 12. 2026 v Karlově Canvě pro vzdělávání (česky):
Sdílet → Stáhnout, typ souboru PDF/PNG/PPTX/MP4 Video, předvolby Digitální a
Tisk, Průhledné pozadí, Nastavení → Lidé → Pozvat lidi, Zkopírovat odkaz na
pozvánku, Přes kód, Změň vel. Ostatní se popisují polohou na obrazovce.
"""

NAZEV_KURZU = "Canva na 6 hodin"
PATA = "GRAFIKA A MULTIMÉDIA · CANVA"

TEST_PETI_SEKUND = (
    "Ukaž návrh spolužákovi na pět sekund a pak ho zakryj. Spolužák řekne jen tyhle tři věty:\n"
    "  „Nejdřív jsem se podíval/a na …“\n"
    "  „Hlavní je podle mě …“\n"
    "  „Nejasné mi bylo …“\n"
    "Nehodnotí, jestli je to hezké. Porovnej jeho „hlavní“ se svou větou „Čtenář má pochopit“. "
    "Když se liší, oprav jednu věc."
)

HODINY = [
    # ------------------------------------------------------------------ 1
    {
        "no": 1,
        "nazev": "První návrh v Canvě",
        "cil": "Žák se připojí do třídy v Canvě, zorientuje se v editoru a vytvoří pozvánku, kterou uloží jako PNG a PDF.",
        "vystup": "Pozvánka v PNG a PDF a jedna věta, proč žák zvolil šablonu, nebo prázdné plátno.",
        "rozvrzeni": "5 min porovnání pozvánek · 7 min výklad · 26 min práce · 5 min rozbor · 2 min exit ticket.",
        "pojmy": ["Návrh a rozměr", "Prvek a vrstva", "Šablona", "PNG a PDF"],
        "podklady": ["1. Zadání – pozvánka.txt", "1. Pozvánka A.png", "1. Pozvánka B.png", "1. Pozvánka C.png"],
        "pred": [
            "Třídu v Canvě založ a odkaz na pozvánku si zkopíruj předem (Nastavení → Lidé → Pozvat lidi). Žákům bez e-mailu dej kód pozvánky – ten vygeneruj až v hodině, sám se obnovuje každé 4 hodiny.",
            "Ověř na jednom žákovském počítači, že se Canva otevře a že prohlížeč smí stahovat soubory.",
            "Měj pozvánky A, B a C připravené na projekci vedle sebe.",
        ],
        "bez_pc": "Pozvánka se navrhne na papír A5 podle stejných pravidel: co, kdy, kde, pro koho a jedna věc, která vynikne. Porovnání pozvánek A, B a C proběhne beze změny, je to jen prohlížení obrázků.",
        "uvod": {
            "cas": "0–5 MIN · ÚVOD",
            "nadpis": "Tři pozvánky na stejnou akci",
            "otazka": "Kterou pozvánku bys vzal/a do ruky – a dozvíš se z ní, kdy máš přijít?",
            "sloupce": [
                ("PODÍVEJ SE", "Otevři pozvánky A, B a C vedle sebe."),
                ("VYBER", "Kterou bys vzal/a z nástěnky? Jen podle prvního dojmu."),
                ("OVĚŘ", "Najdi v každé: co, kdy, kde, pro koho. Kde něco chybí?"),
            ],
            "pata": "Nejdřív první dojem, potom kontrola údajů.",
            "notes": (
                "CO ŘEKNEŠ\n"
                "„Tři pozvánky na stejnou akci. Za pět sekund mi řekněte, kterou byste vzali z nástěnky.“ Nech hlasovat zvednutím ruky.\n"
                "Pak: „Teď u každé najděte čtyři věci: co se koná, kdy, kde a pro koho.“\n\n"
                "CO DĚLÁŠ\n"
                "Většina třídy napoprvé vybere barevnou C. Nekomentuj to. Při kontrole údajů zjistí, že C nemá čas ani místo a B je úplná, ale nikdo ji nečte. A je jediná, která má obojí.\n\n"
                "POZOR\n"
                "Nehodnoť C jako ošklivou. Jde o to, že pozvánka, která nepředá údaje, nesplnila úkol, i když se líbí."
            ),
        },
        "minimum": {
            "cas": "5–12 MIN · MINIMUM",
            "nadpis": "Tři věci, než začneš",
            "body": [
                ("Rozměr první", "Návrh je plátno s pevnou velikostí. Rozměr vyber dřív, než začneš skládat obsah."),
                ("Prvky jsou vrstvy", "Co je výš, překrývá to, co je pod ním. Zarovnávej podle vodítek, ne od oka."),
                ("Šablona je začátek", "Šablona ušetří čas, ale nerozhoduje za tebe. Uprav ji tak, aby říkala tvoje údaje."),
            ],
            "zaver": "Nejdřív rozměr, pak obsah, nakonec kontrola údajů.",
            "notes": (
                "CO ŘEKNEŠ\n"
                "K bodu 01: „Plakát na nástěnku má jiný rozměr než příspěvek na Instagram. Když začnete špatně, budete pak všechno přeskládávat.“ Ukaž na projekci, kde se při zakládání návrhu vybírá rozměr.\n"
                "K bodu 02: Polož přes nadpis obdélník. „Kam zmizel nadpis? Je pod obdélníkem. Každý prvek je vrstva.“ Ukaž, jak se prvek posune dopředu a dozadu (pravým tlačítkem na prvek) a jak se při posouvání objeví vodítka.\n"
                "K bodu 03: „Šablonu klidně použijte. Ale pozvánka A, B i C mohly vzniknout ze šablony – to, jestli fungují, záleží na vás.“\n\n"
                "POZOR\n"
                "Názvy tlačítek se v Canvě občas mění. Ukazuj polohu na obrazovce, ne přesný název."
            ),
        },
        "prace": {
            "cas": "12–38 MIN · PRÁCE",
            "otevri": "odkaz na pozvánku do třídy, 1. Zadání – pozvánka.txt",
            "kroky": [
                ("Připoj se", "Otevři odkaz na pozvánku (nebo zadej kód) a založ návrh A4 na výšku."),
                ("Pozvánka", "Den otevřených dveří: co, kdy, kde, pro koho a jeden obrázek nebo tvar."),
                ("Ulož", "Sdílet → Stáhnout → PNG, pak PDF (předvolba Digitální). Název Prijmeni_Jmeno_pozvanka."),
            ],
            "odevzdej": "Pozvánku v PNG a PDF a jednu větu: proč šablona, nebo prázdné plátno.",
            "notes": (
                "CO ŘEKNEŠ\n"
                "„Připojte se do třídy. Kdo nemá e-mail, napíše kód z tabule. Pak nový návrh A4 na výšku.“\n\n"
                "12–18 MIN · PŘIPOJENÍ\n"
                "Tady se hodina nejčastěji zasekne. Obcházej. Kdo je uvnitř dřív, ať si projde levý panel a najde, kde jsou šablony, text a nahrané soubory.\n\n"
                "18–34 MIN · POZVÁNKA\n"
                "Údaje jsou v zadání. Kontroluj hlavně, jestli tam jsou všechny čtyři: co, kdy, kde, pro koho. Kdo vybere šablonu, musí z ní smazat cizí texty (anglické nadpisy, smyšlená jména).\n\n"
                "34–38 MIN · STAŽENÍ\n"
                "Sdílet → Stáhnout, vybrat PNG; pak znovu, vybrat PDF s předvolbou Digitální. Soubory pojmenovat podle pravidla.\n\n"
                "KDYŽ NENÍ ČAS\n"
                "Stažení PDF ať dodělají doma. Připojení do třídy nekrať – bez něj nejde další hodina."
            ),
        },
        "kontrola": {
            "body": [
                "Je tam co, kdy, kde a pro koho?",
                "Přečteš nadpis z druhého konce lavice?",
                "Nic nepřesahuje přes okraj, pokud to tak nechceš.",
                "Soubory mají název Prijmeni_Jmeno_pozvanka.",
            ],
            "notes": "Průběžná kontrola, zhruba 36. minuta.\n\nCO ŘEKNEŠ\n„Než stáhnete, projeďte čtyři věci. Odškrtejte je v pracovním sešitu.“",
        },
        "rozbor": {
            "cas": "38–43 MIN · ROZBOR",
            "nadpis": "Co si z hodiny odnést",
            "body": [
                ("Údaje dřív než ozdoby", "Pozvánka, která neřekne kdy a kde, nesplnila úkol."),
                ("PNG na obrazovku", "Obrázek do e-mailu, na web, na sociální síť."),
                ("PDF na tisk", "PDF Tisk: 300 dpi, Digitální: 96 dpi."),
            ],
            "notes": (
                "CO ŘEKNEŠ\n"
                "Ukaž dvě tři pozvánky ze třídy (se souhlasem autora). „Co se tu povedlo? Najdete hned, kdy máte přijít?“\n"
                "Pak formáty: „PNG je obrázek – na obrazovku. PDF drží stránku přesně, jak je – na tisk. Do tiskárny dejte PDF s předvolbou Tisk, má vyšší rozlišení.“\n\n"
                "POZOR\n"
                "Canva podle nápovědy dává PDF s předvolbou Digitální v 96 dpi a s předvolbou Tisk v 300 dpi. Víc čísel netřeba."
            ),
        },
        "exit": {
            "otazka": "Kdy stáhneš pozvánku jako PNG a kdy jako PDF? Proč?",
            "ocekavane": "PNG na obrazovku (e-mail, web, sociální síť), PDF na tisk; do tiskárny PDF s předvolbou Tisk, protože má vyšší rozlišení.",
            "notes": "Exit ticket, poslední dvě minuty.\n\nOČEKÁVANÁ ODPOVĚĎ\nPNG na obrazovku, PDF na tisk, s důvodem. Odpověď „PDF je lepší“ bez důvodu vrať.",
        },
        "scenar": [
            ("0–5", "Porovnání pozvánek A, B, C: první dojem, pak kontrola údajů."),
            ("5–12", "Rozměr, vrstvy, šablona (předvedení na projekci)."),
            ("12–18", "Připojení do třídy v Canvě, nový návrh A4."),
            ("18–34", "Pozvánka podle zadání."),
            ("34–38", "Kontrola čtyř bodů, stažení PNG a PDF."),
            ("38–43", "Rozbor: údaje dřív než ozdoby, PNG a PDF."),
            ("43–45", "Exit ticket."),
        ],
        "zavery": [
            ("Pozvánka C", "Líbí se nejvíc, ale chybí čas i místo. Čtyři písma a ozdoby přehlušily údaje."),
            ("Pozvánka B", "Má všechno, ale nic nevynikne. Všechno je stejně velké a šedé."),
            ("Pozvánka A", "Údaje úplné a nadpis s datem vidět na první pohled."),
        ],
        "chyby": [
            "Šablona s cizími texty, které žák zapomněl smazat.",
            "Chybí čas nebo místo, protože se nevešly do šablony.",
            "Stažený soubor s názvem „Návrh bez názvu“.",
        ],
        "rychlici": "Udělej druhou variantu pozvánky bez šablony a porovnej, která je čitelnější na pět sekund.",
        "body": 4,
        "kriteria": [
            ("Pozvánka má co, kdy, kde a pro koho", 2),
            ("Nadpis a datum jsou vidět na první pohled", 1),
            ("Odevzdáno PNG i PDF se správným názvem", 1),
        ],
        "sesit": [
            ("Porovnání pozvánek", "Kterou pozvánku bys vzal/a z nástěnky? Co v každé chybí (co, kdy, kde, pro koho)?", ["Pozvánka A", "Pozvánka B", "Pozvánka C"]),
            ("Šablona, nebo prázdné plátno?", "Jednou větou: proč jsi zvolil/a šablonu, nebo prázdné plátno.", None),
            ("Kontrola před stažením", "Odškrtni: co, kdy, kde, pro koho · nadpis čitelný z dálky · nic nepřesahuje · správný název souboru.", None),
            ("Exit ticket", "Kdy stáhneš pozvánku jako PNG a kdy jako PDF? Proč?", None),
        ],
        "zadani": (
            "POZVÁNKA NA DEN OTEVŘENÝCH DVEŘÍ — ZADÁNÍ\n\n"
            "PŘIPOJ SE DO TŘÍDY\n"
            "Otevři odkaz na pozvánku od vyučujícího. Kdo nemá e-mail, připojí se\n"
            "kódem pozvánky z tabule. Kód se sám mění každé 4 hodiny, opiš ho hned.\n\n"
            "ÚDAJE (smyšlená akce)\n"
            "  Co:        Den otevřených dveří\n"
            "  Kdy:       sobota 4. prosince 2027, 9.00–13.00\n"
            "  Kde:       hlavní budova školy, vchod z nádvoří\n"
            "  Pro koho:  žáci 8. a 9. tříd a jejich rodiče\n"
            "  Navíc:     prohlídka dílen a laboratoří, ukázky práce žáků,\n"
            "             otázky k přijímačkám; bez přihlášení, vstup zdarma\n\n"
            "ÚKOL\n"
            "1. Založ nový návrh A4 na výšku.\n"
            "2. Vyber šablonu, nebo začni s prázdným plátnem. Ze šablony smaž\n"
            "   všechny cizí texty.\n"
            "3. Dej na pozvánku všechny čtyři údaje: co, kdy, kde, pro koho.\n"
            "4. Přidej jeden obrázek nebo tvar. Obrázky jen z Canvy nebo vlastní.\n\n"
            "PRAVIDLA\n"
            "  Nadpis a datum musí být vidět na první pohled.\n"
            "  Nejvýše dvě písma.\n"
            "  Nic nesmí nechtěně přesahovat přes okraj.\n\n"
            "ULOŽ\n"
            "Sdílet → Stáhnout → PNG. Pak ještě jednou Stáhnout → PDF (předvolba Digitální).\n"
            "Oba soubory pojmenuj Prijmeni_Jmeno_pozvanka.\n\n"
            "DO PRACOVNÍHO SEŠITU\n"
            "Jedna věta: proč jsi zvolil/a šablonu, nebo prázdné plátno.\n"
        ),
    },
    # ------------------------------------------------------------------ 2
    {
        "no": 2,
        "nazev": "Písmo a hierarchie",
        "cil": "Žák rozpozná chyby v přeplácaném plakátu, postaví ho znovu s jasnou hierarchií a nejvýše dvěma písmy a ověří ho testem pěti sekund.",
        "vystup": "Opravený plakát v PNG, seznam čtyř chyb původního plakátu a zápis z testu pěti sekund.",
        "rozvrzeni": "5 min test pěti sekund na rozbitém plakátu · 7 min výklad · 26 min práce · 5 min rozbor · 2 min exit ticket.",
        "pojmy": ["Hierarchie", "Písmo a řez", "Blízkost", "Zarovnání"],
        "podklady": ["2. Zadání – oprav plakát.txt", "2. Rozbitý plakát.png"],
        "pred": [
            "Měj rozbitý plakát připravený na projekci přes celou obrazovku. Hodina začíná testem pěti sekund.",
            "Připrav lístečky na odpověď z úvodu.",
        ],
        "bez_pc": "Plakát se překreslí na papír A4. Hierarchie, dvě písma (tiskací a psací) a jedna osa zarovnání fungují na papíře stejně. Test pěti sekund taky.",
        "uvod": {
            "cas": "0–5 MIN · ÚVOD",
            "nadpis": "Pět sekund na plakát",
            "otazka": "Co se koná, kdy a kde? Napiš to po pěti sekundách.",
            "sloupce": [
                ("PĚT SEKUND", "Učitel ukáže plakát na pět sekund. Napiš co, kdy, kde."),
                ("POROVNEJ", "Otevři plakát. Trefil/a ses?"),
                ("POJMENUJ", "Co ti v hledání překáželo?"),
            ],
            "pata": "Plakát, na kterém nenajdeš datum, je k ničemu.",
            "notes": (
                "CO ŘEKNEŠ\n"
                "„Teď uvidíte plakát. Pět sekund. Pak napíšete, co se koná, kdy a kde.“ Promítni, odpočítej, vypni.\n\n"
                "CO DĚLÁŠ\n"
                "Lístečky vyber. Co se koná napíše skoro každý (sportovní den), datum skoro nikdo – je drobně červeně v rohu. To je celá hodina v jedné větě.\n"
                "Nech je pojmenovat, co překáželo, vlastními slovy: „všechno křičí“, „nevím, kam se dívat“. Odborné názvy přijdou za chvíli."
            ),
        },
        "minimum": {
            "cas": "5–12 MIN · MINIMUM",
            "nadpis": "Tři pravidla pro text",
            "body": [
                ("Hierarchie", "Jedna věc největší: co se koná. Pak kdy a kde. Drobnosti nakonec."),
                ("Nejvýš dvě písma", "Jedno na nadpis, jedno na text. Rozdíl dělej velikostí a tučností, ne dalším písmem."),
                ("Blízkost a zarovnání", "Co k sobě patří, je u sebe. Všechno zarovnej k jedné ose."),
            ],
            "zaver": "Když je zvýrazněné všechno, není zvýrazněné nic.",
            "notes": (
                "CO ŘEKNEŠ\n"
                "K bodu 01: „Na rozbitém plakátu je největší SPORTOVNÍ a druhé největší VOLEJBAL. Datum je nejmenší. Pořadí velikosti má odpovídat pořadí důležitosti – tomu se říká hierarchie.“\n"
                "K bodu 02: „Kolik písem tam je?“ (pět) „Tučné písmo není nové písmo – je to řez téhož písma. Dvě písma stačí na všechno.“\n"
                "K bodu 03: „Kde je čas a kde místo? Jedno vpravo dole, druhé jinde. Údaje, které čteš spolu, musí být u sebe. A každý řádek začíná jinde – zarovnej k jedné ose.“\n\n"
                "POZOR\n"
                "Neříkej, která písma jsou „hezká“ a která „ošklivá“. Comic Sans není chyba sám o sobě; chyba je pět písem najednou a datum drobně."
            ),
        },
        "prace": {
            "cas": "12–38 MIN · PRÁCE",
            "otevri": "Canva, 2. Rozbitý plakát.png, 2. Zadání – oprav plakát.txt",
            "kroky": [
                ("Najdi chyby", "Zapiš aspoň čtyři konkrétní chyby: co je špatně a kde."),
                ("Postav znovu", "Nový návrh A4. Stejné údaje, nejvýš dvě písma, jedna osa."),
                ("Test pěti sekund", "Spolužák řekne tři věty. Oprav jednu věc."),
            ],
            "odevzdej": "Plakát v PNG, čtyři chyby původního plakátu, zápis z testu a co jsi opravil/a.",
            "notes": (
                "CO ŘEKNEŠ\n"
                "„Nejdřív čtyři chyby, konkrétně: co a kde. Pak teprve Canva.“\n\n"
                "12–18 MIN · CHYBY\n"
                "Chyby, které v plakátu jsou: pět písem · datum, čas a místo drobně v rohu · červená na zelené · tři různé osy zarovnání · opakované „PŘIJĎTE VŠICHNI“ · tři vykřičníky · sporty každý jinak velký bez důvodu.\n\n"
                "18–34 MIN · NOVÝ PLAKÁT\n"
                "Údaje přepíšou ze zadání. Kdo chce, smí text zkrátit (opakované „přijďte“), ale datum, čas, místo a přihlášky musí zůstat.\n"
                "Nejčastější prohřešek: žák vybere šablonu s pěti písmy a problém se vrátí. Obcházej a počítej písma.\n\n"
                "34–38 MIN · TEST PĚTI SEKUND\n"
                "Dvojice si vymění obrazovky. Tři pevné věty. Kdo řekne „dobrý“, vrať ho k větám.\n\n"
                "KDYŽ NENÍ ČAS\n"
                "Test pěti sekund nevynechávej, raději ať je plakát méně vyladěný."
            ),
        },
        "kontrola": {
            "body": [
                "Nejvýš dvě písma (tučné se nepočítá zvlášť).",
                "Datum, čas a místo najdeš do pěti sekund.",
                "Všechno je zarovnané k jedné ose.",
                "Žádný povinný údaj nezmizel.",
            ],
            "notes": "Průběžná kontrola, zhruba 34. minuta, ještě před testem pěti sekund.",
        },
        "rozbor": {
            "cas": "38–43 MIN · ROZBOR",
            "nadpis": "Co si z hodiny odnést",
            "body": [
                ("Pořadí velikostí", "Odpovídá pořadí důležitosti."),
                ("Dvě písma stačí", "Rozdíl dělá velikost a tučnost."),
                ("Test odhalí víc než autor", "Spolužák uvidí, co ty už nevidíš."),
            ],
            "notes": (
                "CO ŘEKNEŠ\n"
                "„Kdo po testu pěti sekund něco měnil? Co?“ Nech dva tři říct. Typicky zvětšení data nebo přesun času k místu.\n"
                "„Kdo plakát zkrátil? Co šlo vypustit, aniž by něco chybělo?“"
            ),
        },
        "exit": {
            "otazka": "Na plakátu jsou čtyři různá písma. Co uděláš a proč?",
            "ocekavane": "Nechám nejvýš dvě: jedno na nadpis, jedno na text. Rozdíl udělám velikostí a tučností, aby bylo jasné, co je nejdůležitější.",
            "notes": "Exit ticket, poslední dvě minuty.\n\nOČEKÁVANÁ ODPOVĚĎ\nSnížit na dvě písma a důvod (čitelnost, jasná hierarchie). Bez důvodu vrať.",
        },
        "scenar": [
            ("0–5", "Test pěti sekund na rozbitém plakátu, lístečky."),
            ("5–12", "Hierarchie, dvě písma, blízkost a zarovnání."),
            ("12–18", "Čtyři konkrétní chyby do sešitu."),
            ("18–34", "Nový plakát v Canvě."),
            ("34–38", "Test pěti sekund ve dvojicích, oprava jedné věci."),
            ("38–43", "Rozbor."),
            ("43–45", "Exit ticket."),
        ],
        "zavery": [
            ("Hierarchie", "Největší je, co se koná; hned potom kdy a kde."),
            ("Písma", "Pět písem nahradí dvě; tučné je řez, ne nové písmo."),
            ("Blízkost", "Datum, čas a místo patří k sobě, ne do různých rohů."),
        ],
        "chyby": [
            "Šablona s mnoha písmy vrátí problém zpátky.",
            "Žák zvětší všechno, včetně drobností.",
            "Při zkracování zmizí datum přihlášek.",
        ],
        "rychlici": "Udělej druhou verzi plakátu na šířku (Změň vel. → Kopíruj a změň vel.) a oprav, co se rozpadlo.",
        "body": 6,
        "kriteria": [
            ("Čtyři konkrétní chyby původního plakátu", 2),
            ("Nejvýš dvě písma a jedna osa zarovnání", 2),
            ("Zápis z testu pěti sekund a provedená oprava", 2),
        ],
        "sesit": [
            ("Pět sekund", "Co se koná, kdy a kde? Napiš po pěti sekundách. Pak porovnej s plakátem.", None),
            ("Čtyři chyby rozbitého plakátu", "U každé napiš, co je špatně a kde to je.", ["Chyba 1", "Chyba 2", "Chyba 3", "Chyba 4"]),
            ("Test pěti sekund", "Zapiš, co řekl spolužák, a co jsi opravil/a.", ["Nejdřív jsem se podíval/a na …", "Hlavní je podle mě …", "Nejasné mi bylo …", "Opravil/a jsem …"]),
            ("Exit ticket", "Na plakátu jsou čtyři různá písma. Co uděláš a proč?", None),
        ],
        "zadani": (
            "OPRAV PLAKÁT — ZADÁNÍ\n\n"
            "ÚDAJE Z ROZBITÉHO PLAKÁTU (smyšlená akce)\n"
            "  Sportovní den\n"
            "  čtvrtek 3. června 2027, 8.00–13.00\n"
            "  hřiště za školou\n"
            "  florbal · volejbal · štafeta · přetahovaná\n"
            "  S sebou: sportovní obuv a pití\n"
            "  Přihlášky u třídních učitelů do 27. května\n"
            "  Pořádá žákovská rada\n\n"
            "1. NAJDI CHYBY\n"
            "Otevři 2. Rozbitý plakát.png. Do sešitu zapiš aspoň čtyři konkrétní\n"
            "chyby: co je špatně a kde. „Je to ošklivé“ není chyba.\n\n"
            "2. POSTAV PLAKÁT ZNOVU\n"
            "Nový návrh A4 na výšku. Stejné údaje. Text smíš zkrátit, ale datum,\n"
            "čas, místo a přihlášky musí zůstat.\n"
            "  Největší je, co se koná. Hned potom kdy a kde.\n"
            "  Nejvýše dvě písma. Rozdíl dělej velikostí a tučností.\n"
            "  Co k sobě patří, dej k sobě (datum, čas, místo).\n"
            "  Všechno zarovnej k jedné ose (vlevo, nebo na střed).\n\n"
            "3. TEST PĚTI SEKUND\n"
            + TEST_PETI_SEKUND
            + "\n\nULOŽ\n"
            "Stáhnout → PNG, název Prijmeni_Jmeno_plakat.\n"
        ),
    },
    # ------------------------------------------------------------------ 3
    {
        "no": 3,
        "nazev": "Barvy a obrázky",
        "cil": "Žák vytvoří příspěvek pro sociální síť s paletou nejvýše čtyř barev, ověří čitelnost textu (kontrast, barvoslepost) a u obrázku ví, odkud je a smí-li ho použít.",
        "vystup": "Příspěvek v PNG, paleta (čtyři kódy barev), zápis z kontroly v Coblisu a původ obrázku.",
        "rozvrzeni": "5 min porovnání příspěvků · 7 min výklad · 26 min práce · 5 min rozbor · 2 min exit ticket.",
        "pojmy": ["Paleta", "Kontrast", "Barvoslepost", "Licence obrázku"],
        "podklady": ["3. Zadání – příspěvek.txt", "3. Příspěvek A.png", "3. Příspěvek B.png"],
        "pred": [
            "Vyzkoušej, že se ze školní sítě otevře coolors.co a Coblis (odkazy jsou v bance u tématu v Online nástrojích).",
            "Měj příspěvky A a B připravené na projekci. Promítni je i ze zadní lavice – rozdíl ve čitelnosti je nejvíc vidět z dálky.",
        ],
        "bez_pc": "Příspěvek se navrhne pastelkami na čtverec papíru. Kontrast se ověří tak, že se kresba okopíruje černobíle: co splyne, nemá dost kontrastu. Licence se probere na příkladech z tabule.",
        "uvod": {
            "cas": "0–5 MIN · ÚVOD",
            "nadpis": "Dva příspěvky, stejné údaje",
            "otazka": "Který přečteš ze zadní lavice? A co z druhého vyčte spolužák, který nerozliší červenou a zelenou?",
            "sloupce": [
                ("PŘEČTI", "Který příspěvek přečteš z dálky?"),
                ("PŘEDSTAV SI", "Co z B vyčte člověk, který nerozliší červenou a zelenou?"),
                ("ROZHODNI", "Co bys v B změnil/a jako první?"),
            ],
            "pata": "Barva má pomáhat číst, ne zdobit.",
            "notes": (
                "CO ŘEKNEŠ\n"
                "„Dva příspěvky se stejnou akcí. Který přečtete ze zadní lavice?“\n"
                "Pak: „V B rozlišuje zelená a červená, kdy se dá přijít. Asi jeden kluk z dvanácti barvy červenou a zelenou špatně rozlišuje. Co z B vyčte on?“\n\n"
                "POZOR\n"
                "Číslo „asi jeden z dvanácti“ říkej jako přibližné a jen u mužů; u žen je to výrazně méně. Nevyvolávej žáky, ať řeknou, jestli barvy rozlišují."
            ),
        },
        "minimum": {
            "cas": "5–12 MIN · MINIMUM",
            "nadpis": "Barvy a obrázky",
            "body": [
                ("Paleta", "Nejvýš čtyři barvy: pozadí, text, zvýraznění, jedna doplňková."),
                ("Kontrast", "Text se od pozadí musí lišit světlostí, ne jen odstínem. Informace nesmí nést jen barva."),
                ("Odkud je obrázek", "Z Canvy, vlastní, nebo z AI s přiznáním. Cizí obrázek z vyhledávače ne."),
            ],
            "zaver": "Barva má pomáhat číst, ne zdobit.",
            "notes": (
                "CO ŘEKNEŠ\n"
                "K bodu 01: „Na příspěvku A jsou tři barvy. Nic víc nepotřebuje.“\n"
                "K bodu 02: „Žlutá na bílé: obě jsou světlé, proto text splývá. Kdyby se A vytisklo černobíle, přečtete ho. B ne.“ A ke kolečkům: „V A má každý bod číslo, v B jen barvu. Když barvu nerozlišíš, informace zmizí.“\n"
                "K bodu 03: „Obrázky a grafiky zdarma z Canvy smíte podle licence Canvy použít ve školním projektu i v příspěvku na sociální síť. Prvky Pro máte v Canvě pro vzdělávání taky, ale jen pro výuku a nekomerčně. Obrázek stažený z vyhledávače patří někomu jinému. Fotka spolužáka jen s jeho souhlasem. Obrázek z AI přiznej.“\n\n"
                "POZOR\n"
                "Barvy neprodávej jako psychologická pravidla („červená znamená nebezpečí“). Drž se čitelnosti.\n"
                "AI generátor obrázků mají žáci v Canvě pro vzdělávání ve výchozím stavu zapnutý (Magic Media, Dream Lab); co škola vypnula, nejde."
            ),
        },
        "prace": {
            "cas": "12–38 MIN · PRÁCE",
            "otevri": "Canva, coolors.co, Coblis, 3. Zadání – příspěvek.txt",
            "kroky": [
                ("Pro koho a paleta", "Napiš „Určeno pro…“ a vyber čtyři barvy. Zapiš jejich kódy."),
                ("Příspěvek", "Čtverec 1080 × 1080 px, nejvýš 20 slov, jeden obrázek se známým původem."),
                ("Ověř", "Kontrast v Coolors, PNG nahraj do Coblisu. Zapiš, co jsi zjistil/a."),
            ],
            "odevzdej": "Příspěvek v PNG, čtyři kódy barev, zápis z Coblisu a odkud je obrázek.",
            "notes": (
                "CO ŘEKNEŠ\n"
                "„Příspěvek na školní Instagram k dni otevřených dveří. Nejdřív věta Určeno pro, pak čtyři barvy, pak Canva.“\n\n"
                "12–18 MIN · PALETA\n"
                "V Coolors mezerník dává další paletu, zámek barvu podrží. Kód barvy (např. #0C8A83) se přepíše do Canvy. Kdo chce, smí paletu vybrat v Canvě – ale zapíše čtyři kódy.\n\n"
                "18–32 MIN · PŘÍSPĚVEK\n"
                "Hlídej 20 slov. Nejčastější prohřešek je celý text pozvánky z hodiny 1 natlačený do čtverce.\n"
                "U obrázku se ptej: „Odkud je?“ Odpověď „z Googlu“ znamená vyměnit.\n\n"
                "32–38 MIN · KONTROLA\n"
                "Kontrast: v Coolors je nástroj na kontrolu kontrastu, zadá se barva textu a pozadí. Coblis: nahraje se PNG a přepíná se mezi typy poruch barvocitu. Podle autorů se obrázek zpracuje jen v prohlížeči.\n\n"
                "KDYŽ NENÍ ČAS\n"
                "Coblis nech na začátek příští hodiny, kontrast v Coolors ne."
            ),
        },
        "kontrola": {
            "body": [
                "Nejvýš čtyři barvy.",
                "Text přečteš i po zmenšení na velikost telefonu.",
                "Informace nenese jen barva.",
                "U obrázku víš, odkud je, a smíš ho použít.",
            ],
            "notes": "Průběžná kontrola, zhruba 32. minuta.\n\nCO DĚLÁŠ\nAť si každý zmenší náhled na velikost telefonu (oddálí plátno). Co nepřečte, je malé.",
        },
        "rozbor": {
            "cas": "38–43 MIN · ROZBOR",
            "nadpis": "Co si z hodiny odnést",
            "body": [
                ("Světlost rozhoduje", "Žlutá na bílé nefunguje, tmavá na světlé ano."),
                ("Ne jen barva", "Číslo, ikona nebo slovo vedle barvy."),
                ("Licence", "Canva zdarma: smíš. Z vyhledávače: ne."),
            ],
            "notes": (
                "CO ŘEKNEŠ\n"
                "„Co vám ukázal Coblis? Kdo musel něco měnit?“\n"
                "Pak licence: „Kdo měl obrázek z AI? Jak to na příspěvku přiznáte?“ (popiskem, v textu příspěvku)."
            ),
        },
        "exit": {
            "otazka": "Proč bílý text na žlutém pozadí nefunguje? Jak to opravíš?",
            "ocekavane": "Bílá i žlutá jsou světlé, liší se jen odstínem, ne světlostí. Opravím tmavým textem na žluté, nebo tmavým pozadím; ověřím kontrast.",
            "notes": "Exit ticket, poslední dvě minuty.\n\nOČEKÁVANÁ ODPOVĚĎ\nMalý rozdíl světlosti a konkrétní oprava. „Vyberu jinou barvu“ bez toho, jakou a proč, vrať.",
        },
        "scenar": [
            ("0–5", "Příspěvky A a B: čitelnost z dálky a barvoslepost."),
            ("5–12", "Paleta, kontrast, původ obrázku a licence."),
            ("12–18", "Věta Určeno pro a paleta čtyř barev."),
            ("18–32", "Příspěvek 1080 × 1080 px."),
            ("32–38", "Kontrast v Coolors, kontrola v Coblisu."),
            ("38–43", "Rozbor."),
            ("43–45", "Exit ticket."),
        ],
        "zavery": [
            ("Příspěvek B", "Žlutý text na bílé splývá; časy rozlišuje jen červená a zelená."),
            ("Příspěvek A", "Tmavý text na světlém, každý bod má číslo; funguje i černobíle."),
            ("Obrázky", "Canva zdarma smí do školního projektu; obsah Pro jen pro výuku; cizí z vyhledávače ne; AI přiznat."),
        ],
        "chyby": [
            "Celý text pozvánky natlačený do čtverce.",
            "Obrázek z vyhledávače „protože tam byl“.",
            "Barevný text na barevné fotce bez podkladu.",
        ],
        "rychlici": "Udělej z příspěvku příběh na výšku (Změň vel. → Kopíruj a změň vel.) a ověř ho znovu v Coblisu.",
        "body": 6,
        "kriteria": [
            ("Věta Určeno pro a paleta nejvýše čtyř barev s kódy", 2),
            ("Čitelný text (kontrast, ne jen barva), nejvýš 20 slov", 2),
            ("Zápis z Coblisu a známý původ obrázku", 2),
        ],
        "sesit": [
            ("Příspěvky A a B", "Který přečteš z dálky? Co z B vyčte člověk, který nerozliší červenou a zelenou?", None),
            ("Pro koho a paleta", "Určeno pro … · Čtyři barvy (kódy):", ["Určeno pro", "Pozadí", "Text", "Zvýraznění", "Doplňková"]),
            ("Kontrola čitelnosti", "Co ukázal kontrast v Coolors a co Coblis? Co jsi změnil/a?", None),
            ("Odkud je obrázek", "Z Canvy (zdarma, nebo Pro), vlastní, nebo z AI? Smíš ho použít a proč?", None),
            ("Exit ticket", "Proč bílý text na žlutém pozadí nefunguje? Jak to opravíš?", None),
        ],
        "zadani": (
            "PŘÍSPĚVEK NA SOCIÁLNÍ SÍŤ — ZADÁNÍ\n\n"
            "AKCE: stejná jako v hodině 1 (Den otevřených dveří,\n"
            "sobota 4. prosince 2027, 9.00–13.00, hlavní budova školy).\n\n"
            "1. PRO KOHO A PALETA\n"
            "Napiš do sešitu:\n"
            "  Určeno pro: …   (kdo to uvidí a kde)\n"
            "Vyber paletu čtyř barev: pozadí, text, zvýraznění, doplňková.\n"
            "Pomůže coolors.co (mezerník = další paleta, zámek = podrž barvu).\n"
            "Zapiš kódy barev, např. #0C8A83.\n\n"
            "2. PŘÍSPĚVEK\n"
            "Nový návrh 1080 × 1080 px.\n"
            "  Nejvýše 20 slov.\n"
            "  Jeden obrázek, u kterého víš, odkud je.\n"
            "  Informace nesmí nést jen barva (přidej číslo, ikonu nebo slovo).\n\n"
            "3. OVĚŘ\n"
            "  Kontrast: v Coolors zadej barvu textu a pozadí.\n"
            "  Barvoslepost: stáhni PNG a nahraj ho do Coblisu. Přepínej typy\n"
            "  poruch barvocitu. Přečteš pořád všechno?\n"
            "Zapiš, co jsi zjistil/a a co jsi změnil/a.\n\n"
            "ODKUD SMÍ BÝT OBRÁZEK\n"
            "  Obrázky a grafiky zdarma z Canvy: ano, i do příspěvku.\n"
            "  Prvky Pro z Canvy: v Canvě pro vzdělávání jen pro výuku, ne na prodej.\n"
            "  Vlastní fotka: ano. Fotka spolužáka jen s jeho souhlasem.\n"
            "  Obrázek z AI: ano, ale přiznej to (popisek nebo text příspěvku).\n"
            "  Obrázek z vyhledávače: ne, patří někomu jinému.\n\n"
            "ULOŽ\n"
            "Stáhnout → PNG, název Prijmeni_Jmeno_prispevek.\n"
        ),
    },
    # ------------------------------------------------------------------ 4
    {
        "no": 4,
        "nazev": "Prezentace s daty",
        "cil": "Žák vytvoří tři snímky, kde každý říká jednu myšlenku a data ukazuje graf, a zjistí, co se změní při exportu do PowerPointu.",
        "vystup": "Prezentace v PPTX (tři snímky) a zápis, co se při otevření v PowerPointu změnilo.",
        "rozvrzeni": "5 min porovnání dvou snímků · 7 min výklad · 26 min práce · 5 min rozbor · 2 min exit ticket.",
        "pojmy": ["Titulek se zjištěním", "Sloupcový graf", "Zdroj a vzorek", "Export do PPTX"],
        "podklady": ["4. Zadání – prezentace s daty.txt", "4. Data – průzkum na dni otevřených dveří.csv"],
        "pred": [
            "Ověř, že se žáci přihlásí školním účtem do Office 365 a mají PowerPoint (export z Canvy se v něm otevírá).",
            "Vyzkoušej si sám stažení prezentace z Canvy jako PPTX a otevři ji v PowerPointu. Ať víš, co se u vás změní (písma, graf).",
        ],
        "bez_pc": "Tři snímky se nakreslí na tři listy A4 na šířku, graf ručně na čtverečkovaný papír s osou od nuly. Export odpadne; místo něj se probere, proč se soubor může v jiném programu změnit.",
        "uvod": {
            "cas": "0–5 MIN · ÚVOD",
            "nadpis": "Dva snímky, stejná data",
            "otazka": "Co si zapamatuješ z každého snímku po pěti sekundách?",
            "sloupce": [
                ("PĚT SEKUND", "Podívej se na snímek vlevo a pak vpravo."),
                ("ZAPAMATUJ SI", "Co sis z každého zapamatoval/a?"),
                ("ROZHODNI", "Který bys chtěl/a vidět na prezentaci?"),
            ],
            "pata": "Titulek snímku je věta, kterou si má publikum odnést.",
            "ukazka_dat": True,
            "notes": (
                "CO ŘEKNEŠ\n"
                "„Oba snímky mají stejná data. Pět sekund. Co jste si zapamatovali?“\n\n"
                "CO DĚLÁŠ\n"
                "Z levého si většina nezapamatuje nic konkrétního. Z pravého větu „Nejvíc uchazečů přivedou kamarádi“ a jeden výrazně delší sloupec."
            ),
        },
        "minimum": {
            "cas": "5–12 MIN · MINIMUM",
            "nadpis": "Snímek, který se čte sám",
            "body": [
                ("Jedna myšlenka", "Titulek je věta se zjištěním, ne jen téma."),
                ("Graf místo tabulky", "Sloupcový graf na porovnání, osa od nuly, popisky u sloupců."),
                ("Zdroj a omezení", "Odkud data jsou, kolik lidí odpovídalo a co z nich nevíme."),
            ],
            "zaver": "Řeč mluví, snímek ukazuje.",
            "notes": (
                "CO ŘEKNEŠ\n"
                "K bodu 01: „Titulek ‚Průzkum‘ neřekne nic. Titulek ‚Nejvíc uchazečů přivedou kamarádi‘ řekne všechno.“\n"
                "K bodu 02: „Tabulku čtete, graf vidíte. Sloupcový graf porovnává výšky – proto osa od nuly.“ (Tohle znají z hodiny 7 kurzu na 8 hodin, pokud ji měli.)\n"
                "K bodu 03: „86 odpovědí z jednoho dne otevřených dveří jedné školy. Na celé Česko z toho nic neplatí – a patří to na snímek.“\n\n"
                "POZOR\n"
                "Data v podkladu jsou smyšlená a je to v nich napsané. Ať to žáci uvedou i na snímku."
            ),
        },
        "prace": {
            "cas": "12–38 MIN · PRÁCE",
            "otevri": "Canva, 4. Data – průzkum na dni otevřených dveří.csv, 4. Zadání.txt",
            "kroky": [
                ("Najdi zjištění", "V datech najdi dvě zjištění a napiš je jako věty."),
                ("Tři snímky", "Titulní a dva s grafem. Titulek = zjištění. Zdroj a vzorek dole."),
                ("Do PowerPointu", "Stáhnout → PPTX, otevři v PowerPointu a zapiš, co se změnilo."),
            ],
            "odevzdej": "Prezentaci v PPTX a zápis, co se v PowerPointu změnilo.",
            "notes": (
                "CO ŘEKNEŠ\n"
                "„Nejdřív dvě věty se zjištěním, pak Canva. Graf vložíte z nabídky prvků – hledejte slovo graf – a čísla do něj přepíšete z CSV.“\n\n"
                "12–18 MIN · ZJIŠTĚNÍ\n"
                "Očekávané: nejvíc se o škole dozvěděli od kamarádů (31 z 86) · sociální sítě přivedly méně než web školy (14 proti 19) · o strojírenství je největší zájem (34 z 86) · 12 z 86 ještě neví, jaký obor.\n\n"
                "18–33 MIN · SNÍMKY\n"
                "Hlídej titulky jako věty a osu od nuly. Popisek se zdrojem: „Smyšlený průzkum, den otevřených dveří, 86 odpovědí.“\n\n"
                "33–38 MIN · EXPORT\n"
                "Stáhnout, vybrat PPTX. Otevřít v PowerPointu (Office 365). Co se změní, záleží na návrhu – typicky písmo, které PowerPoint nemá, a animace. Podle nápovědy Canvy se export do PPTX týká jen prezentací, výsledek může vypadat jinak a animace ani vložená videa PowerPoint nepřevezme.\n\n"
                "KDYŽ NENÍ ČAS\n"
                "Export dodělat doma. Zjištění jako věty nekrať – na nich hodina stojí."
            ),
        },
        "kontrola": {
            "body": [
                "Každý titulek je věta se zjištěním.",
                "Osa grafu začíná na nule.",
                "Na snímku je zdroj a počet odpovědí.",
                "Mimo graf nejvýš patnáct slov na snímek.",
            ],
            "notes": "Průběžná kontrola, zhruba 32. minuta, před exportem.",
        },
        "rozbor": {
            "cas": "38–43 MIN · ROZBOR",
            "nadpis": "Co si z hodiny odnést",
            "body": [
                ("Titulek = zjištění", "Publikum si odnese tuhle větu."),
                ("Poctivý graf", "Osa od nuly, zdroj, vzorek."),
                ("Export není kopie", "V jiném programu zkontroluj písma a graf."),
            ],
            "notes": (
                "CO ŘEKNEŠ\n"
                "„Co se vám v PowerPointu změnilo?“ Sbírej na tabuli. Pak: „Když prezentujete na cizím počítači, otevřete ji tam předem. Nebo vezměte PDF – to vypadá všude stejně, jen nemá animace.“"
            ),
        },
        "exit": {
            "otazka": "Napiš titulek snímku k jednomu zjištění z dat – jako celou větu.",
            "ocekavane": "Např. „Nejvíc uchazečů se o škole dozvědělo od kamarádů (31 z 86).“",
            "notes": "Exit ticket, poslední dvě minuty.\n\nOČEKÁVANÁ ODPOVĚĎ\nVěta se zjištěním a ideálně s číslem. Titulek „Jak ses o škole dozvěděl“ je téma, ne zjištění – vrať.",
        },
        "scenar": [
            ("0–5", "Dva snímky se stejnými daty, test pěti sekund."),
            ("5–12", "Titulek se zjištěním, graf, zdroj a omezení."),
            ("12–18", "Dvě zjištění z dat jako věty."),
            ("18–33", "Tři snímky v Canvě."),
            ("33–38", "Export do PPTX a kontrola v PowerPointu."),
            ("38–43", "Rozbor."),
            ("43–45", "Exit ticket."),
        ],
        "zavery": [
            ("Zjištění", "Kamarádi 31 z 86; web školy 19, sociální sítě 14; strojírenství 34 z 86; 12 neví."),
            ("Graf", "Sloupcový, osa od nuly, popisky přímo u sloupců."),
            ("Export", "PPTX jen pro prezentace; písma a vzhled se mohou změnit; animace a vložená videa PowerPoint nepřevezme."),
        ],
        "chyby": [
            "Titulek „Průzkum“ místo věty se zjištěním.",
            "Celá tabulka z CSV na snímku místo grafu.",
            "Chybí zdroj a upozornění, že data jsou smyšlená.",
        ],
        "rychlici": "Přidej čtvrtý snímek s doporučením pro školu, které z dat plyne, a obhaj ho jednou větou.",
        "body": 6,
        "kriteria": [
            ("Dvě zjištění jako věty v titulcích", 2),
            ("Graf s osou od nuly, zdroj a vzorek na snímku", 2),
            ("PPTX a zápis, co se v PowerPointu změnilo", 2),
        ],
        "sesit": [
            ("Dva snímky", "Co sis zapamatoval/a z každého snímku po pěti sekundách?", None),
            ("Dvě zjištění", "Napiš je jako věty, s čísly.", ["Zjištění 1", "Zjištění 2"]),
            ("Co se změnilo v PowerPointu", "Písmo, graf, barvy, rozložení, animace – co bylo jinak než v Canvě?", None),
            ("Exit ticket", "Titulek snímku k jednomu zjištění jako celá věta.", None),
        ],
        "zadani": (
            "PREZENTACE S DATY — ZADÁNÍ\n\n"
            "DATA: 4. Data – průzkum na dni otevřených dveří.csv\n"
            "Smyšlený průzkum, 86 odpovědí návštěvníků jednoho dne otevřených dveří.\n\n"
            "1. NAJDI ZJIŠTĚNÍ\n"
            "Do sešitu napiš dvě zjištění jako věty s čísly.\n"
            "  Ne: „Jak se o nás dozvěděli“ (to je téma).\n"
            "  Ano: „Nejvíc lidí se o škole dozvědělo od …“ (to je zjištění).\n\n"
            "2. TŘI SNÍMKY\n"
            "Nová prezentace v Canvě.\n"
            "  Snímek 1: název a tvoje jméno.\n"
            "  Snímky 2 a 3: titulek = zjištění, pod ním sloupcový graf.\n"
            "Graf najdeš v nabídce prvků (hledej slovo graf), čísla do něj\n"
            "přepiš z CSV.\n"
            "  Osa od nuly.\n"
            "  Popisky přímo u sloupců.\n"
            "  Dole: zdroj, počet odpovědí, že jsou data smyšlená.\n"
            "  Mimo graf nejvýše 15 slov na snímek.\n\n"
            "3. DO POWERPOINTU\n"
            "Stáhnout → PPTX. Otevři soubor v PowerPointu (školní Office 365).\n"
            "Zapiš do sešitu, co se změnilo: písmo, graf, barvy, rozložení.\n\n"
            "ODEVZDEJ\n"
            "Prijmeni_Jmeno_prezentace.pptx a zápis ze sešitu.\n"
        ),
        "data_csv": (
            "otazka;odpoved;pocet\n"
            "Jak ses o škole dozvěděl/a?;od kamarádů;31\n"
            "Jak ses o škole dozvěděl/a?;web školy;19\n"
            "Jak ses o škole dozvěděl/a?;sociální sítě;14\n"
            "Jak ses o škole dozvěděl/a?;veletrh středních škol;12\n"
            "Jak ses o škole dozvěděl/a?;od rodičů;10\n"
            "O který obor máš zájem?;strojírenství;34\n"
            "O který obor máš zájem?;stavebnictví;22\n"
            "O který obor máš zájem?;technické lyceum;18\n"
            "O který obor máš zájem?;ještě nevím;12\n"
            "Zdroj: smyšlený průzkum pro výuku, den otevřených dveří, 86 odpovědí;;\n"
        ),
    },
    # ------------------------------------------------------------------ 5
    {
        "no": 5,
        "nazev": "Krátké video",
        "cil": "Žák podle scénáře sestaví upoutávku do 30 sekund, která dává smysl i bez zvuku, a uloží ji jako MP4.",
        "vystup": "Scénář (tabulka záběrů), video v MP4 a zápis ze zhlédnutí bez zvuku.",
        "rozvrzeni": "5 min úvod · 7 min výklad · 26 min práce · 5 min rozbor · 2 min exit ticket.",
        "pojmy": ["Scénář", "Záběr", "Titulky", "MP4"],
        "podklady": ["5. Zadání – upoutávka.txt", "5. Scénář – tabulka.txt"],
        "pred": [
            "Domluv, jestli smí žáci natáčet telefonem po škole. Natáčet se smí místa a věci, lidé jen se souhlasem.",
            "Kdo nemá vlastní záběry, použije videa a fotky zdarma z Canvy.",
            "Sluchátka nejsou nutná – video musí fungovat i bez zvuku.",
        ],
        "bez_pc": "Scénář se nakreslí jako komiks o šesti políčkách (obraz + titulek pod ním). Test bez zvuku se udělá tak, že spolužák komiks „přečte“ bez komentáře autora.",
        "uvod": {
            "cas": "0–5 MIN · ÚVOD",
            "nadpis": "Poslední krátké video",
            "otazka": "Vzpomeň si na poslední krátké video, které sis zapamatoval/a. Co bylo v prvních sekundách?",
            "sloupce": [
                ("VZPOMEŇ SI", "Které krátké video sis naposledy zapamatoval/a?"),
                ("ZAČÁTEK", "Co bylo v prvních třech sekundách?"),
                ("BEZ ZVUKU", "Pochopil/a bys ho bez zvuku?"),
            ],
            "pata": "Video musí fungovat i bez zvuku.",
            "notes": (
                "CO ŘEKNEŠ\n"
                "„Kdo se dívá na krátká videa v autobuse nebo o přestávce se zvukem?“ Nech zvednout ruce. „A bez zvuku?“\n"
                "„Když video bez zvuku nedává smysl, polovina lidí ho přeskočí. Proto titulky.“\n\n"
                "POZOR\n"
                "Neuváděj procenta, kolik lidí se dívá bez zvuku – čísla se v různých zdrojích liší. Stačí zkušenost třídy."
            ),
        },
        "minimum": {
            "cas": "5–12 MIN · MINIMUM",
            "nadpis": "Než začneš stříhat",
            "body": [
                ("Scénář první", "Záběr, text, délka. Bez scénáře se video stříhá donekonečna."),
                ("První sekundy", "Hned řekni, o co jde. Co se koná a kdy."),
                ("Titulky a hudba", "Titulky nesou informaci, hudba náladu. Hudba zdarma z Canvy jen do třídy, ne na propagaci."),
            ],
            "zaver": "Video musí fungovat i bez zvuku.",
            "notes": (
                "CO ŘEKNEŠ\n"
                "K bodu 01: „Šest řádků: co je vidět, jaký je tam text, kolik sekund. Pak teprve Canva.“\n"
                "K bodu 02: „Kdo začne logem školy na pět sekund, ztratí diváka.“\n"
                "K bodu 03: „Hudbu zdarma z Canvy dovoluje licence jen pro osobní použití, ne na propagaci. Upoutávka zůstane ve třídě. Kdyby ji škola chtěla zveřejnit, hudba se musí vyměnit nebo ověřit.“\n\n"
                "POZOR\n"
                "Ta věta o hudbě je z licenční smlouvy Canvy (hudba zdarma: jen osobní použití, ne komerčně ani propagačně). Nezjednodušuj ji na „hudba z Canvy je zdarma“."
            ),
        },
        "prace": {
            "cas": "12–38 MIN · PRÁCE",
            "otevri": "Canva, 5. Scénář – tabulka.txt, 5. Zadání – upoutávka.txt",
            "kroky": [
                ("Scénář", "4 až 6 záběrů do tabulky: čas, co je vidět, text na obrazovce."),
                ("Sestav", "Návrh typu video, záběry, titulky, hudba. Nejvýš 30 sekund."),
                ("Bez zvuku", "Pusť video spolužákovi bez zvuku. Ví po pěti sekundách, o co jde?"),
            ],
            "odevzdej": "Scénář, video MP4 a zápis ze zhlédnutí bez zvuku.",
            "notes": (
                "CO ŘEKNEŠ\n"
                "„Upoutávka na sportovní den z hodiny 2. Nejdřív scénář. Kdo ho nemá hotový, neotvírá Canvu.“\n\n"
                "12–20 MIN · SCÉNÁŘ\n"
                "Kontroluj, jestli první řádek říká, o co jde, a jestli je ve scénáři datum.\n\n"
                "20–34 MIN · STŘIH\n"
                "Záběry: vlastní (místa, věci), nebo videa a fotky zdarma z Canvy. Lidé ve vlastních záběrech jen se souhlasem. Titulky dost velké a dost dlouho – nahlas přečíst dvakrát.\n\n"
                "34–38 MIN · BEZ ZVUKU A STAŽENÍ\n"
                "Spolužák se dívá bez zvuku a po pěti sekundách řekne, o co jde. Pak Stáhnout, vybrat MP4.\n\n"
                "KDYŽ NENÍ ČAS\n"
                "Stahování MP4 trvá; ať ho dokončí doma. Scénář nekrať."
            ),
        },
        "kontrola": {
            "body": [
                "Video má nejvýš 30 sekund.",
                "Z prvních pěti sekund je jasné, o co jde.",
                "Titulek přečteš nahlas dvakrát, než zmizí.",
                "Víš, odkud je každý záběr a hudba.",
            ],
            "notes": "Průběžná kontrola, zhruba 33. minuta, před testem bez zvuku.",
        },
        "rozbor": {
            "cas": "38–43 MIN · ROZBOR",
            "nadpis": "Co si z hodiny odnést",
            "body": [
                ("Scénář šetří čas", "Střih podle scénáře je rychlejší."),
                ("Titulky nesou obsah", "Bez zvuku musí video říct totéž."),
                ("Licence hudby", "Hudba zdarma: osobně ano, propagace ne."),
            ],
            "notes": "CO ŘEKNEŠ\n„Komu spolužák bez zvuku řekl, o co jde? Komu ne – a proč?“ Pusť jedno video bez zvuku pro celou třídu.",
        },
        "exit": {
            "otazka": "Proč má upoutávka titulky, i když má hudbu?",
            "ocekavane": "Videa se často pouštějí bez zvuku; informaci (co, kdy, kde) nesou titulky, hudba dává jen náladu.",
            "notes": "Exit ticket, poslední dvě minuty.\n\nOČEKÁVANÁ ODPOVĚĎ\nRozlišení: titulky = informace, hudba = nálada, a že se video často pouští bez zvuku.",
        },
        "scenar": [
            ("0–5", "Krátká videa: co bylo na začátku, šlo by to bez zvuku?"),
            ("5–12", "Scénář, první sekundy, titulky a licence hudby."),
            ("12–20", "Scénář do tabulky."),
            ("20–34", "Střih v Canvě."),
            ("34–38", "Test bez zvuku, stažení MP4."),
            ("38–43", "Rozbor, jedno video bez zvuku pro třídu."),
            ("43–45", "Exit ticket."),
        ],
        "zavery": [
            ("Začátek", "Co se koná a kdy musí být jasné v prvních sekundách."),
            ("Titulky", "Nesou informaci; video musí dávat smysl bez zvuku."),
            ("Hudba", "Hudba zdarma z Canvy jen pro osobní použití, ne komerčně ani propagačně."),
        ],
        "chyby": [
            "Úvod s logem školy na pět sekund.",
            "Titulky malé nebo příliš krátce.",
            "Záběry spolužáků bez jejich souhlasu.",
        ],
        "rychlici": "Udělej verzi na šířku pro projekci na chodbě (Změň vel. → Kopíruj a změň vel.) a oprav titulky, které se posunuly.",
        "body": 6,
        "kriteria": [
            ("Scénář se 4–6 záběry, časem a textem", 2),
            ("Video do 30 s, které dává smysl bez zvuku", 2),
            ("MP4, zápis z testu bez zvuku a původ záběrů a hudby", 2),
        ],
        "sesit": [
            ("Krátké video", "Které krátké video sis naposledy zapamatoval/a? Co bylo v prvních třech sekundách?", None),
            ("Scénář", "4 až 6 záběrů. Vyplň tabulku v souboru 5. Scénář – tabulka.txt nebo sem.", ["Záběr 1", "Záběr 2", "Záběr 3", "Záběr 4", "Záběr 5", "Záběr 6"]),
            ("Bez zvuku", "Co řekl spolužák po pěti sekundách bez zvuku? Co jsi upravil/a?", None),
            ("Původ záběrů a hudby", "Odkud je každý záběr a hudba?", None),
            ("Exit ticket", "Proč má upoutávka titulky, i když má hudbu?", None),
        ],
        "zadani": (
            "UPOUTÁVKA NA SPORTOVNÍ DEN — ZADÁNÍ\n\n"
            "AKCE: sportovní den z hodiny 2 (čtvrtek 3. června 2027, 8.00–13.00,\n"
            "hřiště za školou).\n\n"
            "1. SCÉNÁŘ\n"
            "Vyplň 5. Scénář – tabulka.txt: 4 až 6 záběrů, u každého čas, co je\n"
            "vidět a text na obrazovce. Dohromady nejvýše 30 sekund.\n"
            "První záběr musí říct, o co jde.\n\n"
            "2. SESTAV VIDEO\n"
            "Nový návrh typu video.\n"
            "  Záběry: vlastní (místa a věci; lidé jen s jejich souhlasem),\n"
            "  nebo videa a fotky zdarma z Canvy.\n"
            "  Titulky: dost velké a dost dlouho – přečti je nahlas dvakrát.\n"
            "  Hudba: smíš z Canvy. Hudba zdarma je podle licence Canvy jen pro\n"
            "  osobní použití, ne na propagaci. Upoutávka proto zůstane ve třídě.\n\n"
            "3. BEZ ZVUKU\n"
            "Pusť video spolužákovi bez zvuku. Po pěti sekundách řekne, o co jde.\n"
            "Zapiš, co řekl a co jsi upravil/a.\n\n"
            "ULOŽ\n"
            "Stáhnout → MP4, název Prijmeni_Jmeno_upoutavka.\n"
        ),
        "scenar_txt": (
            "SCÉNÁŘ UPOUTÁVKY — TABULKA\n"
            "Jméno: ____________________   Délka celkem (nejvýše 30 s): ____ s\n\n"
            "ZÁBĚR | ČAS (s) | CO JE VIDĚT               | TEXT NA OBRAZOVCE\n"
            "------+---------+---------------------------+--------------------------\n"
            "  1   |  0–4    |                           |\n"
            "  2   |         |                           |\n"
            "  3   |         |                           |\n"
            "  4   |         |                           |\n"
            "  5   |         |                           |\n"
            "  6   |         |                           |\n\n"
            "KONTROLA\n"
            "  [ ] První záběr říká, o co jde.\n"
            "  [ ] Je tam datum, čas a místo.\n"
            "  [ ] Každý titulek přečtu nahlas dvakrát, než zmizí.\n"
            "  [ ] Vím, odkud je každý záběr a hudba.\n"
        ),
    },
    # ------------------------------------------------------------------ 6
    {
        "no": 6,
        "nazev": "Závěrečný projekt a obhajoba",
        "cil": "Dvojice navrhne jednotný styl školní akce (plakát, příspěvek, snímek), ověří ho testem pěti sekund a obhájí svá rozhodnutí.",
        "vystup": "Karta stylu, plakát, příspěvek a snímek (PDF nebo PNG) a technický list.",
        "rozvrzeni": "3 min úvod · 5 min výklad · 25 min práce · 10 min obhajoby ve skupinách · 2 min exit ticket.",
        "pojmy": ["Jednotný styl", "Karta stylu", "Změna velikosti", "Technický list"],
        "podklady": ["6. Zadání – závěrečný projekt.txt"],
        "pred": [
            "Projekt je ve dvojicích. Rozděl je předem, ať se v hodině neztrácí čas.",
            "Rozhodni, jestli se smí dokončit doma. 25 minut na tři výstupy je málo; obhajoby pak mohou být na začátku další hodiny.",
            "Zjisti, které AI funkce mají žáci ve vašem školním účtu zapnuté (výchozí: Magic Media, Dream Lab, Magic Insights).",
        ],
        "bez_pc": "Karta stylu a tři výstupy na papíře (A4, čtverec, A4 na šířku). Obhajoba proběhne stejně.",
        "uvod": {
            "cas": "0–3 MIN · ÚVOD",
            "nadpis": "Stejná akce, tři místa",
            "otazka": "Jak poznáš, že plakát a příspěvek jsou od stejné akce, i když nevidíš text?",
            "sloupce": [
                ("BARVY", "Stejná paleta na všem."),
                ("PÍSMO", "Stejná dvě písma, stejná role."),
                ("MOTIV", "Jeden tvar nebo obrázek, který se opakuje."),
            ],
            "pata": "Styl se pozná i bez textu.",
            "notes": (
                "CO ŘEKNEŠ\n"
                "„Akce, kterou si vyberete, bude na nástěnce, na Instagramu a na snímku v hale. Člověk má poznat, že je to totéž, dřív než přečte nadpis.“"
            ),
        },
        "minimum": {
            "cas": "3–8 MIN · MINIMUM",
            "nadpis": "Pravidla projektu",
            "body": [
                ("Karta stylu", "První stránka návrhu: pro koho, dvě písma, čtyři barvy, jeden motiv."),
                ("Změnit velikost nestačí", "Po převedení na jiný rozměr zkontroluj hierarchii a čitelnost znovu."),
                ("Pravidlo pro AI", "AI nástroje povolené ve vaší třídě smíš. Do technického listu napiš co a kde."),
            ],
            "zaver": "Styl se pozná i bez textu.",
            "notes": (
                "CO ŘEKNEŠ\n"
                "K bodu 01: „Sadu pro značku si v Canvě pro vzdělávání založit nemůžete, to umí jen správce. Proto si styl napíšete sami na první stránku.“\n"
                "K bodu 02: „Změnit velikost převede plakát na příspěvek jedním klikem. Ale čtverec není A4 – co bylo dole, může být mimo. Zkontrolujte to.“\n"
                "K bodu 03: „AI smíte. Ale přiznáte ji v technickém listu: který nástroj, na co. Obrázek z AI není fotka akce.“\n\n"
                "POZOR\n"
                "Žáci mají ve výchozím stavu z AI jen generátory obrázků (Magic Media, Dream Lab) a Magic Insights; další funkce zapíná správce."
            ),
        },
        "prace": {
            "cas": "8–33 MIN · PRÁCE",
            "otevri": "Canva, 6. Zadání – závěrečný projekt.txt",
            "kroky": [
                ("Karta stylu", "Vyberte akci a napište: pro koho, dvě písma, čtyři barvy, motiv."),
                ("Tři výstupy", "Plakát A4, příspěvek 1080 × 1080, snímek 16 : 9. Sdílejte návrh ve dvojici."),
                ("Test a technický list", "Test pěti sekund od jiné dvojice, oprava, technický list."),
            ],
            "odevzdej": "Kartu stylu, plakát, příspěvek, snímek a technický list. V názvu obě jména.",
            "notes": (
                "CO ŘEKNEŠ\n"
                "„Vyberte si akci ze seznamu v zadání, nebo vlastní školní akci. Jeden z vás založí návrh a pozve druhého přes sdílení vpravo nahoře.“\n\n"
                "8–13 MIN · KARTA STYLU\n"
                "Nepouštěj dvojici dál bez karty stylu. Bez ní se tři výstupy rozjedou.\n\n"
                "13–28 MIN · VÝSTUPY\n"
                "Hlídej, jestli si po Změnit velikost zkontrolovali hierarchii. Typicky zmizí datum pod okraj.\n\n"
                "28–33 MIN · TEST\n"
                "Dvojice si vymění obrazovky s jinou dvojicí. Tři pevné věty u každého výstupu.\n\n"
                "KDYŽ NENÍ ČAS\n"
                "Dokončení doma, obhajoby na začátku další hodiny."
            ),
        },
        "kontrola": {
            "body": [
                "Všechny tři výstupy dodržují kartu stylu.",
                "Každý prošel testem pěti sekund.",
                "Datum, čas a místo jsou na všech třech.",
                "Technický list: kdo co dělal, zdroje, AI.",
            ],
            "notes": "Průběžná kontrola, zhruba 30. minuta.",
        },
        "rozbor": {
            "cas": "33–43 MIN · OBHAJOBA",
            "nadpis": "Obhajoba: tři otázky",
            "body": [
                ("Pro koho to je?", "A kde to uvidí?"),
                ("Co je hlavní?", "Jak jste zařídili, že to vynikne?"),
                ("Co jste opravili?", "Po testu pěti sekund a proč."),
            ],
            "notes": (
                "CO DĚLÁŠ\n"
                "Obhajoby ve skupinách po třech dvojicích, ne před celou třídou – jinak se nestihnou. Každá dvojice dvě minuty, ostatní se ptají. Ty obcházíš a posloucháš.\n"
                "Hodnotí se podle rubriky v souboru Hodnocení."
            ),
        },
        "exit": {
            "otazka": "Co jste po testu pěti sekund změnili a proč?",
            "ocekavane": "Konkrétní změna (např. zvětšené datum na příspěvku) a důvod (spolužák ho nenašel).",
            "notes": "Exit ticket, poslední dvě minuty. Každý sám, i když pracoval ve dvojici.",
        },
        "scenar": [
            ("0–3", "Jak poznat stejnou akci bez textu."),
            ("3–8", "Karta stylu, změna velikosti, pravidlo pro AI."),
            ("8–13", "Výběr akce a karta stylu."),
            ("13–28", "Plakát, příspěvek, snímek."),
            ("28–33", "Test pěti sekund od jiné dvojice, oprava."),
            ("33–43", "Obhajoby ve skupinách po třech dvojicích."),
            ("43–45", "Exit ticket."),
        ],
        "zavery": [
            ("Jednotný styl", "Stejná paleta, písma a motiv na všech třech výstupech."),
            ("Změna velikosti", "Tlačítko Změň vel. převede rozměr, ale hierarchii je potřeba zkontrolovat znovu."),
            ("Poctivost", "Zdroje, licence a AI uvedené v technickém listu."),
        ],
        "chyby": [
            "Tři výstupy ve třech stylech, protože chyběla karta stylu.",
            "Po změně velikosti je datum mimo plátno.",
            "AI obrázek vydávaný za fotku akce.",
        ],
        "rychlici": "Přidejte čtvrtý výstup: 15sekundové video ve stejném stylu.",
        "body": 20,
        "kriteria": [],
        "sesit": [
            ("Karta stylu", "Vyplňte ve dvojici.", ["Akce", "Určeno pro", "Písmo nadpisů", "Písmo textu", "Barvy (4 kódy)", "Motiv"]),
            ("Test pěti sekund", "Co řekla druhá dvojice u každého výstupu a co jste opravili?", ["Plakát", "Příspěvek", "Snímek"]),
            ("Technický list", "Kdo co dělal, odkud jsou obrázky a hudba, který AI nástroj jste použili a na co.", ["Kdo co dělal", "Zdroje obrázků", "AI: nástroj a na co"]),
            ("Exit ticket", "Co jste po testu pěti sekund změnili a proč? (každý sám)", None),
        ],
        "zadani": (
            "ZÁVĚREČNÝ PROJEKT — ZADÁNÍ\n\n"
            "PRACUJETE VE DVOJICI\n"
            "Jeden založí návrh a pozve druhého přes sdílení (vpravo nahoře).\n"
            "Ke konkrétním prvkům si pište komentáře.\n\n"
            "VYBERTE AKCI (smyšlenou, nebo skutečnou školní)\n"
            "  výstava prací žáků · charitativní sbírka · turnaj v e-sportu\n"
            "  den bez aut · sbírka elektroodpadu · vlastní školní akce\n\n"
            "1. KARTA STYLU (první stránka návrhu)\n"
            "  Akce a Určeno pro: …\n"
            "  Dvě písma: jedno na nadpisy, jedno na text.\n"
            "  Čtyři barvy s kódy.\n"
            "  Jeden motiv (tvar, ilustrace), který se opakuje.\n"
            "Sadu pro značku v Canvě pro vzdělávání zakládá jen správce,\n"
            "proto karta stylu.\n\n"
            "2. TŘI VÝSTUPY\n"
            "  Plakát A4 na výšku.\n"
            "  Příspěvek 1080 × 1080 px.\n"
            "  Snímek 16 : 9.\n"
            "Smíte použít Změň vel. → Kopíruj a změň vel., ale každý výstup potom zkontrolujte:\n"
            "je vidět, co se koná, kdy a kde?\n\n"
            "3. TEST PĚTI SEKUND (od jiné dvojice, u každého výstupu)\n"
            + TEST_PETI_SEKUND
            + "\n\nPRAVIDLO PRO AI\n"
            "AI nástroje, které máte ve třídě povolené, smíte použít. Do\n"
            "technického listu napište: který nástroj a na co. Obrázek z AI\n"
            "nesmí vypadat jako fotka skutečné akce.\n\n"
            "TECHNICKÝ LIST (do sešitu)\n"
            "  Kdo co dělal.\n"
            "  Odkud jsou obrázky, ikony, hudba.\n"
            "  AI: nástroj a na co.\n\n"
            "OBHAJOBA (2 minuty ve skupině)\n"
            "  Pro koho to je a kde to uvidí?\n"
            "  Co je hlavní a jak jste zařídili, že to vynikne?\n"
            "  Co jste opravili po testu pěti sekund?\n\n"
            "ODEVZDEJTE\n"
            "Karta stylu, plakát (PDF), příspěvek (PNG), snímek (PNG nebo PDF),\n"
            "technický list. Názvy: Prijmeni1_Prijmeni2_plakat atd.\n"
        ),
    },
]

RUBRIKA = [
    ("Srozumitelnost", "Test pěti sekund: druhá dvojice u všech tří výstupů řekla jako hlavní to, co autoři chtěli.", ["Hlavní nepoznal nikdo.", "U jednoho výstupu.", "U dvou výstupů.", "U všech tří, s drobnou výhradou.", "U všech tří bez výhrady."]),
    ("Jednotný styl", "Karta stylu je vyplněná a všechny tři výstupy ji dodržují.", ["Karta chybí.", "Karta je, výstupy ji nedodržují.", "Dodržují ji dva výstupy.", "Všechny, drobné odchylky.", "Všechny, styl se pozná i bez textu."]),
    ("Hierarchie a čitelnost", "Co, kdy, kde jsou vidět na každém výstupu; kontrast; nejvýše dvě písma.", ["Chybí údaje.", "Údaje jsou, nejsou vidět.", "Vidět na jednom až dvou výstupech.", "Vidět všude, drobné potíže s kontrastem.", "Vidět všude, čitelné i z dálky a na telefonu."]),
    ("Poctivost", "Technický list: kdo co dělal, zdroje obrázků a hudby, AI přiznaná; žádný obrázek z vyhledávače.", ["Technický list chybí.", "Chybí zdroje.", "Zdroje neúplné.", "Úplné, drobná nepřesnost.", "Úplné a pravdivé."]),
    ("Obhajoba", "Odpovědi na tři otázky: pro koho, co je hlavní, co se opravilo.", ["Bez obhajoby.", "Jedna odpověď.", "Dvě odpovědi.", "Tři odpovědi, obecně.", "Tři konkrétní odpovědi s důvody."]),
]

TEST = [
    ("Proč vybíráš rozměr návrhu dřív, než začneš skládat obsah?", "Návrh má pevnou velikost; po pozdější změně se obsah musí přeskládat."),
    ("Který formát stáhneš pro tisk plakátu ve vysoké kvalitě?", "PDF s předvolbou Tisk (300 dpi)."),
    ("Co je hierarchie v návrhu?", "Pořadí důležitosti vyjádřené velikostí, polohou a kontrastem: nejdůležitější je nejvíc vidět."),
    ("Kolik písem patří na plakát a jak bez dalších písem odlišíš nadpis?", "Nejvýše dvě; nadpis odliší velikost a tučnost (řez)."),
    ("Proč nefunguje žlutý text na bílém pozadí?", "Obě barvy jsou světlé; text se od pozadí neliší světlostí, chybí kontrast."),
    ("Jak zajistíš, aby informaci pochopil i člověk, který nerozliší červenou a zelenou?", "Informaci nenese jen barva: přidám číslo, ikonu nebo slovo; ověřím v Coblisu."),
    ("Smíš do školního projektu použít obrázek z vyhledávače? A obrázek zdarma z Canvy?", "Z vyhledávače ne (patří někomu jinému); zdarma z Canvy ano, licence školní projekty dovoluje."),
    ("Co se může stát, když prezentaci z Canvy stáhneš jako PPTX?", "V PowerPointu může vypadat jinak (písma), animace a vložená videa se nepřevezmou."),
    ("Proč má upoutávka titulky, i když má hudbu?", "Video se často pouští bez zvuku; informaci nesou titulky, hudba jen náladu."),
    ("Co uděláš po změně velikosti návrhu (Změň vel.)?", "Zkontroluji hierarchii a čitelnost na novém rozměru (např. jestli datum nezmizelo mimo plátno)."),
]

ODKAZY_UCITEL = [
    {
        "cs": "Canva pro vzdělávání – registrace a podmínky",
        "en": "Canva for Education – sign-up and eligibility",
        "url": "https://www.canva.com/education/",
        "note": {
            "cs": "Web Canvy. Canva pro vzdělávání je zdarma pro učitele a žáky základních a středních škol na celém světě. Učitele Canva ověřuje: se školním e-mailem, který pozná, hned, jinak podle dokladů (posouzení do 48 hodin). Žáci se dostanou dovnitř jen pozvánkou od učitele – odkazem, nebo kódem pozvánky, když nemají e-mail. Zaregistruj se aspoň týden před první hodinou. Ověřeno 11/2026.",
            "en": "Canva's site. Canva for Education is free for primary and secondary teachers and students worldwide. Canva verifies teachers: instantly with a recognised school e-mail, otherwise from documents (reviewed within 48 hours). Students only get in when a teacher invites them – by link, or by invite code if they have no e-mail. Sign up at least a week before the first lesson. Checked 11/2026.",
        },
    },
    {
        "cs": "Teacher essentials – kurz Canvy pro učitele",
        "en": "Teacher essentials – Canva's course for teachers",
        "url": "https://www.canva.com/design-school/courses/teacher-essentials/",
        "note": {
            "cs": "Web Canvy, kurz Design School pro začátečníky: 7 lekcí, asi hodina. Provede tě úvodní stránkou Canvy pro vzdělávání, založením třídy a pozváním žáků, hledáním a úpravou výukových materiálů, zadáváním úkolů a hodnocením odevzdané práce. Na konci je test o 20 otázkách a digitální certifikát (bez akreditace). Jen anglicky, na test je potřeba účet v Canvě. Hodí se před první hodinou kurzu. Ověřeno 11/2026.",
            "en": "Canva's site, a beginner Design School course: 7 lessons, about an hour. It walks you through the Canva for Education home page, creating a class and inviting students, finding and adapting teaching resources, setting assignments and reviewing submitted work. It ends with a 20-question test and a digital certificate (not accredited). English only; the test needs a Canva account. Useful before the first lesson of the course. Checked 11/2026.",
        },
    },
    {
        "cs": "Canva v LMS Canvas – návod pro učitele",
        "en": "Canva in the Canvas LMS – a guide for teachers",
        "url": "https://www.canva.com/cs_cz/help/using-canvas-lms/",
        "note": {
            "cs": "Nápověda Canvy, česky (strojový překlad). Jen pro školy, které používají výukový systém Canvas: jak založit účet Canvy přímo z kurzu v Canvasu, zveřejnit návrh jako stránku kurzu, zadat úkol a projít odevzdané práce. Pro Teams a Google Classroom tenhle návod není. Ověřeno 11/2026.",
            "en": "Canva's help centre (Czech machine translation; an English version exists). Only for schools that use the Canvas LMS: how to create a Canva account from a Canvas course, publish a design as a course page, set an assignment and review submissions. Not for Teams or Google Classroom. Checked 11/2026.",
        },
    },
]
