#!/usr/bin/env python3
"""
Vyrobí plány hodin pro vyučující k ALGOLABu a NETLABu (.docx do banky).

    python3 scripts/lab-plany/vyrob.py

Potřebuje python-docx a nainstalované node_modules (esbuild). Čísla si bere
z `cisla.ts`, tedy ze stejného kódu, jaký běží v hodinách; v textu níž proto
výsledky nepiš rukou, ale přes `C`. Když se změní texty nebo úlohy v labu,
uprav text tady a spusť znovu – hotové .docx ručně neupravuj.
"""
import importlib.util
import json
import subprocess
from pathlib import Path

from docx import Document
from docx.enum.table import WD_TABLE_ALIGNMENT
from docx.enum.text import WD_ALIGN_PARAGRAPH, WD_BREAK
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.shared import Cm, Pt, RGBColor

KOREN = Path(__file__).resolve().parents[2]
ALGOLAB = KOREN / "public/materialy/1L/5/_ucitel/ALGOLAB/Plán hodin - ALGOLAB.docx"
NETLAB = KOREN / "public/materialy/1L/2/_ucitel/NETLAB/Plán hodin - NETLAB.docx"

MODRA, MODRA2, SEDA = RGBColor(0x36, 0x5F, 0x91), RGBColor(0x4F, 0x81, 0xBD), RGBColor(0x59, 0x59, 0x59)
SIRKA = 17.4  # A4 s okraji 1,8 cm


def cisla():
    js = subprocess.run(
        [KOREN / "node_modules/.bin/esbuild", "scripts/lab-plany/cisla.ts", "--bundle", "--platform=node", "--format=cjs",
         "--tsconfig=tsconfig.json", "--log-level=error"],
        cwd=KOREN, check=True, capture_output=True).stdout
    return json.loads(subprocess.run(["node"], input=js, check=True, capture_output=True).stdout)


C = cisla()


def cz(n):
    """1234567 → „1 234 567“ (pevné mezery), 313.6 → „313,6“."""
    if isinstance(n, float):
        return f"{n:.1f}".replace(".", ",")
    return f"{n:,}".replace(",", "\u00a0")


# ───────────── stavební kameny ─────────────

def dokument(nazev):
    d = Document()
    s = d.sections[0]
    s.page_width, s.page_height = Cm(21), Cm(29.7)
    s.left_margin = s.right_margin = Cm(1.8)
    s.top_margin, s.bottom_margin = Cm(1.5), Cm(1.5)
    s.footer_distance = Cm(0.8)
    st = d.styles["Normal"]
    st.font.name, st.font.size = "Calibri", Pt(11)
    st.element.rPr.rFonts.set(qn("w:eastAsia"), "Calibri")
    st.paragraph_format.space_after, st.paragraph_format.space_before = Pt(4), Pt(0)
    st.paragraph_format.line_spacing = 1.0
    # Totéž i do výchozího nastavení dokumentu: náhled v bance styl Normal u odstavců bez stylu nečte.
    vych = d.styles.element.find(qn("w:docDefaults")).find(qn("w:rPrDefault")).find(qn("w:rPr"))
    rf = vych.find(qn("w:rFonts"))
    for a in list(rf.attrib):
        del rf.attrib[a]
    for a in ("w:ascii", "w:hAnsi", "w:cs", "w:eastAsia"):
        rf.set(qn(a), "Calibri")
    vych.find(qn("w:sz")).set(qn("w:val"), "22")
    jazyk = OxmlElement("w:lang")
    jazyk.set(qn("w:val"), "cs-CZ")
    st.element.rPr.append(jazyk)
    for jmeno, vel, barva, pred, po in (("Heading 1", 16, MODRA, 0, 3), ("Heading 2", 12, MODRA2, 8, 2)):
        h = d.styles[jmeno]
        h.font.name, h.font.size, h.font.bold, h.font.color.rgb = "Calibri", Pt(vel), True, barva
        rf = h.element.rPr.rFonts
        for a in list(rf.attrib):
            del rf.attrib[a]
        for a in ("w:ascii", "w:hAnsi", "w:cs", "w:eastAsia"):
            rf.set(qn(a), "Calibri")
        h.paragraph_format.space_before, h.paragraph_format.space_after = Pt(pred), Pt(po)
        h.paragraph_format.keep_with_next = True
    b = d.styles["List Bullet"]
    b.paragraph_format.space_after = Pt(2)
    # Odrážka ze šablony je znak písma Symbol; bez něj (náhled v bance) by byl čtvereček.
    for u in d.part.numbering_part.element.iter(qn("w:lvl")):
        if u.find(qn("w:numFmt")).get(qn("w:val")) == "bullet":
            u.find(qn("w:lvlText")).set(qn("w:val"), "•")
            for rpr in u.findall(qn("w:rPr")):
                u.remove(rpr)
    d.core_properties.title = nazev
    d.core_properties.author = "Karel Hlas"
    d.core_properties.language = "cs-CZ"
    p = s.footer.paragraphs[0]
    p.alignment = WD_ALIGN_PARAGRAPH.RIGHT
    r = p.add_run(f"{nazev} · karelhlas.vercel.app · strana ")
    r.font.size, r.font.color.rgb = Pt(8.5), SEDA
    r = p.add_run()
    r.font.size, r.font.color.rgb = Pt(8.5), SEDA
    for typ, text in (("begin", None), (None, "PAGE"), ("end", None)):
        if typ:
            e = OxmlElement("w:fldChar")
            e.set(qn("w:fldCharType"), typ)
        else:
            e = OxmlElement("w:instrText")
            e.text = text
        r._r.append(e)
    return d


def behy(p, text, velikost=None):
    """Text, kde **tučně** je tučně."""
    for i, cast in enumerate(text.split("**")):
        if cast:
            r = p.add_run(cast)
            r.bold = True if i % 2 else None
            if velikost:
                r.font.size = Pt(velikost)
    return p


def odst(d, text):
    return behy(d.add_paragraph(), text)


def odrazky(d, polozky):
    for t in polozky:
        behy(d.add_paragraph(style="List Bullet"), t)


def podklad(bunka, barva):
    e = OxmlElement("w:shd")
    for k, v in (("val", "clear"), ("color", "auto"), ("fill", barva)):
        e.set(qn(f"w:{k}"), v)
    bunka._tc.get_or_add_tcPr().append(e)


def tabulka(d, sirky, radky, hlavicka=True):
    t = d.add_table(rows=0, cols=len(sirky))
    t.style, t.alignment, t.autofit = "Table Grid", WD_TABLE_ALIGNMENT.CENTER, False
    for ri, radek in enumerate(radky):
        r = t.add_row()
        nedelit = OxmlElement("w:cantSplit")
        r._tr.get_or_add_trPr().append(nedelit)
        if hlavicka and ri == 0:
            r._tr.get_or_add_trPr().append(OxmlElement("w:tblHeader"))
        for ci, text in enumerate(radek):
            b = r.cells[ci]
            b.width = Cm(sirky[ci])
            p = b.paragraphs[0]
            p.paragraph_format.space_after = Pt(1)
            hlav = hlavicka and ri == 0
            behy(p, f"**{text}**" if hlav or ci == 0 else text, 10)
            if hlav or ci == 0:
                podklad(b, "DCE6F1" if hlav else "F3F6FA")
    for ci, w in enumerate(sirky):
        t.columns[ci].width = Cm(w)
    m = d.add_paragraph()
    m.paragraph_format.space_after = Pt(0)
    m.paragraph_format.line_spacing = Pt(5)
    return t


def nova_strana(d):
    """Skutečný konec strany, ne vlastnost nadpisu: jen ten umí i náhled v bance."""
    p = d.add_paragraph()
    p.paragraph_format.space_after = Pt(0)
    p.paragraph_format.line_spacing = Pt(1)
    p.add_run().add_break(WD_BREAK.PAGE)


def ramecek(d, nadpis, text):
    t = d.add_table(rows=1, cols=1)
    t.style, t.alignment, t.autofit = "Table Grid", WD_TABLE_ALIGNMENT.CENTER, False
    b = t.rows[0].cells[0]
    b.width = Cm(SIRKA)
    podklad(b, "EAF4EE")
    p = b.paragraphs[0]
    p.paragraph_format.space_before = p.paragraph_format.space_after = Pt(3)
    behy(p, f"**{nadpis}** {text}")


def hotovo(d, cesta):
    cesta.parent.mkdir(parents=True, exist_ok=True)
    d.save(cesta)
    spec = importlib.util.spec_from_file_location("mezery", KOREN / "scripts/pevne-mezery.py")
    mezery = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mezery)
    mezery.zpracuj_ooxml(cesta, False)
    print(cesta.relative_to(KOREN))


# ───────────── ALGOLAB ─────────────

h1, h2, h3, h4, h5, h6 = (C[f"h{i}"] for i in range(1, 7))
odhady = [o["spravne"] for o in C["h7"]["odhady"]]

LEKCE = [
    dict(
        nazev="Hodina 1: Vyhledávání",
        uvod=f"Ve skladu je {h1['krabic']} zavřených krabic seřazených podle čísla dílu. Žák má najít jeden díl a otevřít při tom co nejméně krabic.",
        cile=["popsat lineární a binární vyhledávání vlastními slovy,",
              "vysvětlit, proč binárnímu hledání stačí i u obrovského seznamu málo kroků,",
              "říct, kdy binární hledání použít nejde."],
        plan=[
            ("0–5", "Přečtou si zadání.", "Ptej se: Jak hledáš slovo ve slovníku? Listuješ od začátku?"),
            ("5–15", f"Hledají díl {h1['hledany']} otevíráním krabic.", "Nechej je. Kdo ho najde rychle, ať řekne, jak postupoval."),
            ("15–30", "Tipnou si a krokují binární hledání. Pak zjistí, jak počet kroků roste a co se stane v neseřazeném skladu.", "Před každým krokováním nech třídu hlasovat o tipu. Tip ještě nekomentuj."),
            ("30–40", "Výzva: každý má jiná čísla.", "Obcházej. Kdo má hotovo, vezme si nové zadání."),
            ("40–45", "Napíšou odpověď na otázku v reflexi, pak odkryjí vzorovou.", "Přečtěte si nahlas jednu nebo dvě odpovědi."),
        ],
        zasek=["**Prostřední krabice.** Když je krabic sudý počet, prostřední jsou dvě. Bere se ta vlevo.",
               "**„Já to našel na první pokus.“** To je štěstí. Počítá se, kolik kroků je potřeba v nejhorším případě.",
               "**Počet kroků ve výzvě.** Ať půlí na papíře tak dlouho, dokud nezbude jedna krabice, a počítají poslední otevření taky."],
        vysledky=f"Díl {h1['hledany']} je v {h1['pozice']}. krabici: lineárně {h1['pozice']} kroků, binárně {len(h1['kroky'])} ({', '.join(cz(k).replace(chr(160), '') for k in h1['kroky'])}). | "
                 f"Nejvýš {h1['nejvic']} kroků pro {h1['krabic']} krabic, {h1['milion']} pro milion, {h1['miliarda']} pro miliardu. | V neseřazeném skladu binární hledání díl {h1['neserazeny']} mine.",
        konec="Každý krok zahodí polovinu toho, co zbývá. Proto to jde tak rychle. Musí to ale být seřazené, jinak zahodíš i to, co hledáš.",
    ),
    dict(
        nazev="Hodina 2: Řazení",
        uvod=f"Osm karet s průměry hřídelí se má seřadit od nejmenšího. Žák nejdřív řadí sám prohazováním sousedů, pak porovná Bubble Sort a Merge Sort.",
        cile=["seřadit karty podle pravidel Bubble Sortu a spočítat porovnání,",
              "slít dvě seřazené hromádky do jedné,",
              "vysvětlit, proč je Merge Sort u velkého balíku mnohem rychlejší."],
        plan=[
            ("0–5", "Přečtou si zadání.", "Ptej se: V protokolu je osm karet. Co když jich bude deset tisíc?"),
            ("5–15", "Řadí karty prohazováním sousedů.", f"Méně než {h2['vymen']} prohození to nejde. Kdo je na tom čísle, má nejlepší možný výsledek."),
            ("15–30", "Krokují Bubble Sort, tipnou si a pak v Merge Sortu sami slévají hromádky. Nakonec tabulka růstu.", "První slití ukaž na projektoru. Tlačítko Na konec dovolí slévání přeskočit, tak řekni předem, že aspoň poslední dvě hromádky slijí ručně."),
            ("30–40", "Výzva: slévání, první průchod Bubble Sortu, počet půlení.", "Obcházej, nejvíc se chybuje v prvním průchodu."),
            ("40–45", "Reflexe a vzorová odpověď.", "Ať někdo vlastními slovy řekne, co znamená „volá sám sebe“."),
        ],
        zasek=["**Slévání.** Žáci hledají nejmenší kartu v celé hromádce. Stačí ale porovnat dvě vrchní, protože hromádky už seřazené jsou.",
               "**První průchod Bubble Sortu.** Pamatuj: po prvním průchodu je na konci jistě největší karta, ostatní ještě seřazené být nemusí.",
               "**Prázdná hromádka.** Když jedna dojde, zbytek druhé se přesune bez porovnávání."],
        vysledky=f"Bubble Sort {h2['bubble']} porovnání, Merge Sort {h2['merge']}. Správný tip je „Zhruba o třetinu méně“. | U 1 000 karet už je to {cz(h2['tisic'][0])} proti nejvýš {cz(h2['tisic'][1])}.",
        konec="U osmi karet je skoro jedno, co použiješ. U tisíců rozhoduje postup, ne rychlost počítače. Velký problém se vyplatí rozdělit na malé, které už vyřešit umíš.",
    ),
    dict(
        nazev="Hodina 3: Nejrychlejší cesta halou",
        uvod=f"Vozík jede halou 5 × 5 polí z levého horního rohu do pravého dolního. Smí jen doprava a dolů. Číslo v poli je čas průjezdu v sekundách.",
        cile=["vyplnit tabulku nejkratších časů pole po poli,",
              "z hotové tabulky zpětně přečíst cestu,",
              "ukázat na příkladu, že pravidlo „vždy na rychlejší sousední pole“ může prohrát."],
        plan=[
            ("0–5", "Přečtou si zadání.", "Ptej se: Dá se vyzkoušet všechno? Cest je tu 70. A v hale 20 × 20?"),
            ("5–15", "Vyklikají vlastní cestu a tipnou si, jestli je jednoduché pravidlo porazí.", f"Napiš na tabuli nejlepší čas ve třídě. Ještě neříkej, že nejlepší možný je {h3['nejlepsi']} s."),
            ("15–30", "Vyplňují tabulku, pak ji nechají dopočítat a sledují cestu zpátky. Potom zkoušejí změnit halu.", "První tři pole spočítejte společně. Pak ať pokračují sami, celou tabulku ručně vyplňovat nemusí."),
            ("30–40", "Výzva: tři pole tabulky, význam jednoho čísla a čas jednoduchého pravidla.", "U otázky na význam se ptej: Je to čas pole, nebo čas celé cesty až sem?"),
            ("40–45", "Reflexe a vzorová odpověď.", "Vrať se k číslu na tabuli."),
        ],
        zasek=["**Co číslo v tabulce znamená.** Není to čas toho pole, ale nejkratší čas cesty ze startu až sem, včetně tohoto pole.",
               "**První řada a první sloupec.** Dá se tam přijet jen z jedné strany, takže se jen přičítá.",
               "**Cesta zpátky.** Od cíle se jde vždy na to z polí nad ním a vlevo od něj, které má v tabulce menší číslo."],
        vysledky=f"Nejrychlejší cesta trvá {h3['nejlepsi']} s a je jediná. | Jednoduché pravidlo dá {h3['hladova']} s. | Všech cest je {h3['cest']}, tabulka má jen {h3['bunek']} polí.",
        konec="Nezkoušeli jsme všechny cesty. U každého pole jsme si jednou spočítali nejlepší čas a pak ho jen používali. Tomu se říká dynamické programování.",
    ),
    dict(
        nazev="Hodina 4: Plán výroby (batoh)",
        uvod=f"Stroj má {h4['kapacita']} hodin a pět úkolů s různou dobou a přínosem. Které vybrat, aby byl přínos co největší? Tahle hodina je nejnabitější ze všech.",
        cile=["sestavit plán a spočítat jeho dobu a přínos,",
              "vysvětlit, co znamená číslo v tabulce,",
              "ukázat, že nejvýnosnější úkol ani nejlepší přínos za hodinu nemusí vést k nejlepšímu plánu."],
        plan=[
            ("0–5", "Přečtou si zadání.", "Ptej se: Co bys vzal jako první a proč?"),
            ("5–15", "Skládají vlastní plán a tipují, jak dopadnou dvě jednoduchá pravidla.", "Napiš na tabuli nejlepší přínos ve třídě."),
            ("15–30", "Krokují tabulku, která se zastaví u pěti otázek. Pak mění zadání.", "První otázku vyřešte společně. Když dojde čas, vynech část Změň zadání, úkoly z ní se hodí pro rychlíky."),
            ("30–40", "Výzva: tři pole tabulky, význam a co udělá hodina navíc.", "Pokračovat jde, až je všechno správně. Komu to nejde, ať si vezme nové zadání a jde po řádcích."),
            ("40–45", "Reflexe a vzorová odpověď.", "Porovnejte plány z tabule s nejlepším možným."),
        ],
        zasek=["**Kam se v tabulce dívat.** U každého pole jsou dvě možnosti: úkol nevzít (číslo přímo nad), nebo vzít (jeho přínos a k němu číslo z řádku nad, o jeho dobu vlevo). Platí větší.",
               "**„Nevejde se.“** Když je úkol delší než počet hodin ve sloupci, číslo se jen opíše shora.",
               "**Po třech chybách** si žák může nechat ukázat řešení. Ať k němu ale řekne, odkud se číslo vzalo."],
        vysledky=f"Nejlepší plán: Hřídele a Příruby, {h4['optimum']['prinos']} tis. Kč. Od nejvýnosnějšího {h4['a']}, podle přínosu za hodinu {h4['b']}. | "
                 f"Pět otázek v tabulce: {'; '.join(h4['otazky'])}. | "
                 f"Změň zadání, úkol 1: Držáky a Ložisková pouzdra, {h4['devet'][0]['prinos']}. | Úkol 2: obě pravidla uspějí třeba při 12 h, obě selžou třeba při 8 h. | "
                 f"Úkol 3: od 13 tis. Kč, při 12 vyjdou dva plány stejně. | Úkol 4: třeba kapacita 5 h a přínos Šroubů 3: pravidlo dá {h4['ukol4'][1]}, tabulka {h4['ukol4'][0]}.",
        konec="Rozumně znějící pravidlo může být skoro nejlepší, ale samo ti to neřekne. Tabulka zaručí, že lepší plán neexistuje.",
    ),
    dict(
        nazev="Hodina 5: Trasa servisního technika",
        uvod=f"Technik vyjede z dílny, objede {h5['zakazniku']} zákazníků a vrátí se. Jak zkrátit trasu, když se všechny možnosti vyzkoušet nedají?",
        cile=["použít pravidlo nejbližšího souseda,",
              "zlepšit trasu výměnou dvou úseků (2-opt),",
              "vysvětlit, co je heuristika a co její použití riskuje."],
        plan=[
            ("0–5", "Přečtou si zadání.", "Ptej se: Jak plánuje trasu kurýr, který má osmdesát zastávek?"),
            ("5–15", "Vyklikají vlastní trasu.", "Napiš na tabuli nejkratší trasu ve třídě."),
            ("15–30", "Tipnou si a krokují nejbližšího souseda, potom 2-opt. Nakonec zjistí, proč se nezkouší všechno.", "U 2-opt se zeptej, co mají trasy, které se kříží, společného: dají se zkrátit."),
            ("30–40", "Výzva: pořadí podle nejbližšího souseda, křížící se úseky, počet tras.", "Druhá otázka se odemkne, až je první správně. Upozorni na to předem."),
            ("40–45", "Reflexe a vzorová odpověď.", "Ptej se, kde jinde stačí „dost dobré“ řešení."),
        ],
        zasek=["**Nejbližší od koho.** Měří se od místa, kde technik právě je, ne od dílny.",
               "**Počet tras.** Trasa a tatáž trasa opačným směrem se počítají jednou, proto se dělí dvěma.",
               "**„2-opt našel nejkratší trasu, takže ji najde vždycky.“** Tady ano, zaručené to ale není."],
        vysledky=f"Nejbližší soused {cz(h5['soused'])} km, po dvou výměnách {cz(h5['opt'])} km, což je tady i nejkratší možná trasa. Správný tip úspory je „Asi 60 km“. | "
                 f"Pro {h5['zakazniku']} zákazníků existuje {cz(h5['tras'])} tras. Pro 20 by jejich zkoušení při miliardě tras za sekundu trvalo asi {round(h5['let20'])} let.",
        konec="Heuristika najde dobré řešení rychle, ale neslibuje nejlepší. To je v praxi často správná volba. Jen je potřeba vědět, že to tak je.",
    ),
    dict(
        nazev="Hodina 6: Cesty v areálu a výpadky",
        uvod="Díly jezdí ze Skladu do Montáže přes haly spojené cestami. Která cesta je nejrychlejší, a co když se některá zavře?",
        cile=["najít nejrychlejší cestu Dijkstrovým algoritmem,",
              "přečíst výsledek simulace a vyvodit z něj doporučení,",
              "rozlišit, na co odpoví výpočet a na co až simulace."],
        plan=[
            ("0–5", "Přečtou si zadání.", "Ptej se: Jak hledá cestu navigace?"),
            ("5–12", "Vyklikají vlastní cestu.", "Kratší část než jindy, hlídej čas."),
            ("12–20", "Před každým krokem tipnou, kterou halu Dijkstra uzavře.", "Prvních pár kroků dělejte společně, třída hlasuje."),
            ("20–30", f"Pouštějí simulaci {h6['dnu']} dní a zkoušejí zálohovat cesty.", "Řekni předem, že otázky v další části počítají s výchozím nastavením."),
            ("30–40", "Odpovídají na čtyři otázky.", "Poslední otázka (proč) stojí za debatu celé třídy."),
            ("40–45", "Reflexe a vzorová odpověď.", "Nech je porovnat, co řekl Dijkstra a co simulace."),
        ],
        zasek=["**Která hala se uzavře.** Ta s nejmenším časem od začátku, ne ta nejbližší k poslední uzavřené.",
               "**Otázka 2 nevychází.** Žák si změnil nastavení simulace. Ať ho vrátí na 10 % a sadu dní 2026.",
               "**Nejhorší ztráta a nejlepší záloha nejsou totéž.** To je smysl hodiny, ne chyba."],
        vysledky=f"Nejrychlejší cesta: {' – '.join(h6['cesta'])}, {h6['cas']} minut. | Haly se uzavírají v pořadí {', '.join(p.rsplit(' ', 1)[0] for p in h6['poradi'])}. | "
                 f"Otázka 1: {h6['kriticka']} (rozvoz se prodlouží na {h6['kritickyCas']} minut). | Otázka 2: {h6['bezZdrzeni']} dní. | Otázka 3: {h6['zalohy'][0]}. | Otázka 4: do Montáže vedou jen dvě cesty.",
        konec="Dijkstra řekne, co je nejrychlejší, když všechno funguje. Simulace ukáže, co se stane, když nefunguje. Dobré rozhodnutí potřebuje obojí.",
    ),
    dict(
        nazev="Hodina 7: Laboratoř efektivity",
        uvod="Dvojice si vybere jednu ze čtyř úloh, vysloví hypotézu a změří, kolik operací udělají dva různé postupy pro čím dál větší vstup.",
        cile=["vyslovit hypotézu a ověřit ji měřením,",
              "popsat, jak roste počet operací,",
              "odhadnout výsledek pro vstup, který už změřit nejde."],
        plan=[
            ("0–5", "Utvoří dvojice a vyberou úlohu.", "Rozděl úlohy tak, aby byla každá ve třídě aspoň jednou."),
            ("5–10", "Vyberou hypotézu a napíšou odhad.", "Trvej na tom, aby odhad napsali dřív, než začnou měřit."),
            ("10–30", "Měří aspoň čtyři velikosti a sledují sloupec A : B.", "Aplikace pustí dál už po třech měřeních. Řekni si o čtyři."),
            ("30–40", "Čtyři odhady s přesností na 20 %.", "Kalkulačka je v pořádku. Ptej se, podle čeho odhadovali."),
            ("40–45", "Závěr dvojice.", "Od každé úlohy ať jedna dvojice řekne svůj výsledek jednou větou."),
        ],
        zasek=["**Proč ne sekundy.** Čas závisí na počítači a na tom, co na něm zrovna běží. Počet operací ne.",
               "**Slovo „odhad“ u čísla.** Pro velký vstup by se čekalo moc dlouho, takže se počet dopočítá podle vzorce.",
               "**Odhady.** Pomůže otázka: Kolikrát víc porovnání bude, když je karet desetkrát víc?"],
        vysledky=f"Správná hypotéza je druhá: rozdíl poroste. | Odhady: Bubble Sort pro 10 000 karet {cz(odhady[0])}, Merge Sort nejvýš {cz(odhady[1])}, "
                 f"kombinací u 40 zakázek 2⁴⁰, tedy asi {cz(round(odhady[2] / 1e9))} miliard, binární vyhledávání v miliardě krabic nejvýš {odhady[3]}.",
        konec="Rychlejší počítač pomůže několikrát. Lepší postup pomůže i milionkrát. Za domácí úkol nebo na konec hodiny doporuč cvičné ověření v hodině 8.",
    ),
]


def strana_lekce(d, l):
    nova_strana(d)
    d.add_heading(l["nazev"], 1)
    odst(d, l["uvod"])
    d.add_heading("Žák po hodině umí", 2)
    odrazky(d, l["cile"])
    d.add_heading("Průběh", 2)
    tabulka(d, [1.6, 7.6, 8.2], [("Minuty", "Žáci", "Ty")] + l["plan"])
    d.add_heading("Kde se nejspíš zaseknou", 2)
    odrazky(d, l["zasek"])
    d.add_heading("Správné výsledky", 2)
    odrazky(d, l["vysledky"].split(" | "))
    ramecek(d, "Na konec řekni:", l["konec"])


def algolab():
    d = dokument("Plán hodin – ALGOLAB")
    d.add_heading("Plán hodin: ALGOLAB", 1)
    odst(d, "Osm hodin po 45 minutách o tom, že na stejný problém existují různě dobré postupy. Všechno běží v prohlížeči na adrese "
            "**karelhlas.vercel.app/algolab**. Každá hodina má v tomto plánu jednu stranu.")
    odst(d, "**Hodiny zatím nikdo neodučil.** Časy a místa, kde se žáci zaseknou, jsou odhad podle obsahu. Po první hodině si je uprav.")
    d.add_heading("Základní údaje", 2)
    tabulka(d, [4.2, 13.2], [
        ("Pro koho", "Hlavně 3. ročník střední školy. Hodí se, když žák zná proměnné, podmínky, cykly a pole. Programovat se nemusí, zápis v Pythonu je v kartách navíc."),
        ("Co je potřeba", "Počítač s myší a internetem pro každého žáka, v hodině 7 do dvojice. Projektor. Na telefonu ALGOLAB neběží."),
        ("Přihlášení", "Jménem a příjmením, nic se nezakládá. Práce zůstává jen v prohlížeči. Kdo chce pokračovat jinde, zkopíruje si v Moje práce kód postupu a příště ho vloží místo jména."),
        ("Známky", "Hodiny 1–7 se nehodnotí. Známku dává hodina 8."),
    ], hlavicka=False)
    d.add_heading("Přehled hodin", 2)
    tabulka(d, [1.6, 6.2, 9.6], [
        ("Hodina", "Téma", "Hlavní myšlenka"),
        ("1", "Vyhledávání", "V seřazených datech se dá polovina možností zahodit jedním krokem."),
        ("2", "Řazení", "Velký problém rozděl na malé (rozděl a panuj)."),
        ("3", "Nejrychlejší cesta halou", "Mezivýsledky si zapiš do tabulky (dynamické programování)."),
        ("4", "Plán výroby (batoh)", "Rozumně znějící pravidlo nemusí dát nejlepší výsledek."),
        ("5", "Trasa servisního technika", "Někdy stačí dost dobré řešení (heuristika)."),
        ("6", "Cesty v areálu a výpadky", "Výpočet a simulace odpovídají na různé otázky (grafy)."),
        ("7", "Laboratoř efektivity", "Efektivita se dá změřit počtem operací."),
        ("8", "Závěrečné ověření", "Vybrat vhodný postup a říct proč."),
    ])
    d.add_heading("Jak hodiny 1–7 vést", 2)
    odrazky(d, [
        "**Nejdřív vlastní pokus, pak algoritmus.** Neprozrazuj postup předem. Žák má nejdřív zjistit, že to jde těžko.",
        "**Tipy nech na třídě.** Kde se objeví „Tipni si nejdřív“, nech hlasovat zvednutím ruky a pak teprve krokujte.",
        "**Výzva má pro každého jiná čísla.** Opisovat se nedá, radit si navzájem je v pořádku.",
        "**Na reflexi nech čas.** Vzorová odpověď se odkryje, až žák napíše vlastní. Je to pět minut, ve kterých se ukáže, kdo to pochopil.",
        "**Karty Jak to funguje** se hodí, když někdo chyběl. Vysvětlí algoritmus obrázkem krok za krokem.",
    ])
    d.add_heading("Když nemáš osm hodin", 2)
    odst(d, "Na dvě hodiny vezmi 1 a 2. Hodinu 8 dávej na známku jen třídě, která prošla všech sedm předchozích: žák v ní vybírá ze všech probraných postupů.")

    for l in LEKCE:
        strana_lekce(d, l)

    b = C["h8"]["body"]
    nova_strana(d)
    d.add_heading("Hodina 8: Závěrečné ověření", 1)
    odst(d, "Jediná hodina na známku. Každý žák má vlastní čísla podle svého jména. Tři části opraví počítač, čtvrtou ohodnotíš ty.")
    d.add_heading("Před hodinou", 2)
    odrazky(d, [
        "Otevři hodinu 8, klikni na **Pro vyučující** a **Vytvořit nové zadání**.",
        "**Zapiš si heslo zadání** (tvar XXXX-XXXX-XXXX) a žákům ho neukazuj. Bez něj odevzdané práce na jiném počítači nevyhodnotíš.",
        "Klikni na **Zkopírovat text pro třídu** a vlož ho do Teams, až hodina začne.",
        "Nech žáky předem projít cvičné ověření. Ukáže jim body i správné odpovědi.",
    ])
    d.add_heading("Průběh", 2)
    tabulka(d, [2.2, 8.4, 1.8, 5.0], [
        ("Doporučeně", "Část", "Body", "Kdo hodnotí"),
        ("8 minut", "1. Rozpoznat vhodný postup u čtyř situací", str(b["strategie"]), "počítač"),
        ("12 minut", "2. Doplnit tabulku dynamického programování", str(b["dp"]), "počítač"),
        ("12 minut", "3. Porovnat algoritmy výpočtem", str(b["porovnani"]), "počítač"),
        ("13 minut", "4. Tři krátká zdůvodnění", str(b["zduvodneni"]), "ty podle rubriky"),
    ])
    odst(d, "Doporučené časy dávají přesně 45 minut a na přihlášení a odeslání v nich místo není. Začni proto hned se zvoněním a odeslání zprávy hlas pět minut před koncem.")
    d.add_heading("Co hlídat", 2)
    odrazky(d, [
        "**Celé jméno.** Podle něj vznikají čísla v zadání. Kdo napíše jen přezdívku, dostane jinou variantu a v přehledu ho nepoznáš.",
        "**Celá zpráva.** Žák na konci zkopíruje zprávu i s kódem ALGZ1- na konci. Bez kódu se práce nenačte. Useknuté kódy ti přehled vypíše se jménem.",
        "**Kalkulačka je povolená.** Ve třetí části se počítají velká čísla.",
        "**Oprava po odeslání.** Žák může poslat novou zprávu, platí poslední vložená.",
    ])
    d.add_heading("Opravování", 2)
    odst(d, "V Pro vyučující vlož celé vlákno z Teams a klikni na **Načíst**. Na jiném počítači ještě zadej heslo. Pak u každého žáka doplň body za čtvrtou část:")
    r = C["h8"]["rubrika"]
    popisy = [
        "0 nevhodný nebo žádný postup · 5 vhodný postup bez důvodu · 10 vhodný postup a důvod, proč ne ten druhý",
        "0 chybí · 5 popíše, jak číslo vzniklo, nebo proč lepší výsledek není · 10 obojí a navazuje to na sebe",
        "0 chybí nebo neplatí · 2 správná podmínka bez vysvětlení · 5 i s tím, co se stane, když neplatí",
    ]
    tabulka(d, [5.2, 12.2], [("Co hodnotíš", "Doporučené body")] + [(x["nazev"], p) for x, p in zip(r, popisy)])
    odst(d, "Výsledky stáhneš tlačítkem **Stáhnout CSV pro Excel**. Hranice známek určuješ ty. Ověření se hodí na běžnou známku, ne na zkoušku: totožnost žáka stránka ověřit neumí.")
    ramecek(d, "Na konec řekni:", "Nejde o to znát algoritmy nazpaměť. Jde o to poznat, na co se který hodí, a umět říct proč.")
    hotovo(d, ALGOLAB)


# ───────────── NETLAB ─────────────

def netlab():
    n = C["netlab"]
    pocty = dict(n["skupiny"])
    d = dokument("Plán hodin – NETLAB")
    d.add_heading("Plán hodin: NETLAB, síťová dílna", 1)
    odst(d, f"Dvě hodiny po 45 minutách, {n['zakazek']} krátkých zakázek v cvičné domácí síti. Žák zjišťuje, proč nejde internet, zapojí nový router a vyžene "
            "cizí zařízení z Wi-Fi. Všechno běží v prohlížeči na adrese **karelhlas.vercel.app/netlab** a nic se nemůže pokazit.")
    odst(d, "**Podle tohoto plánu zatím nikdo neučil.** Časy jsou odhad, po první hodině si je uprav.")
    d.add_heading("Základní údaje", 2)
    tabulka(d, [4.2, 13.2], [
        ("Pro koho", "1. ročník střední školy. Předem stačí vědět, že data jdou z počítače přes router do internetu."),
        ("Co je potřeba", "Počítač s myší a internetem pro každého žáka, projektor. Na telefonu NETLAB neběží. Skutečnou síť školy žáci nepoužívají ani nemění."),
        ("Přihlášení", "Jménem a příjmením. Práce zůstává v prohlížeči. Na jiném počítači žák místo jména vloží svůj kód postupu a hotové zakázky se mu odškrtnou."),
        ("Pojmy", "IP adresa, výchozí brána, DNS, DHCP, router, porty LAN a WAN, WPA3, WPS, síť pro hosty"),
    ], hlavicka=False)
    d.add_heading("Žák po hodinách umí", 2)
    odrazky(d, [
        "zjistit adresu počítače, výchozí bránu a server DNS,",
        "postupně vyloučit, kde porucha není, a svůj závěr doložit výsledkem příkazu,",
        "zapojit domácí router a změnit na něm výchozí heslo,",
        "zabezpečit Wi-Fi a vysvětlit, proč to dělá.",
    ])
    d.add_heading("Hodina 1: Proč nejde internet", 2)
    tabulka(d, [1.6, 7.8, 8.0], [
        ("Minuty", "Žáci", "Ty"),
        ("0–5", "Navrhují, co by doma udělali jako první. Přihlásí se.", "Ptej se: Doma nejde internet. Co zkusíš? Návrhy piš na tabuli, na konci se k nim vrátíš."),
        ("5–20", f"Skupina **Jak je počítač připojený** ({pocty['Jak je počítač připojený']} zakázek).", "První zakázku (ipconfig /all) udělejte společně na projektoru. Najděte adresu, bránu a DNS."),
        ("20–40", "Skupina **Poruchy**: Počítač nemá síť, Nejde internet, Weby podle názvu nejdou.", "Každá zakázka se musí nejdřív **spustit**. Chtěj po žácích, aby ve schématu klikli, kde je podle nich chyba, dřív než začnou opravovat."),
        ("40–45", "Pošlou kód postupu (tlačítko nahoře).", "Vraťte se k návrhům na tabuli. Které by poruchu opravdu našly?"),
    ])
    d.add_heading("Hodina 2: Nový router a cizí zařízení", 2)
    tabulka(d, [1.6, 7.8, 8.0], [
        ("Minuty", "Žáci", "Ty"),
        ("0–3", "Přihlásí se jménem, na jiném počítači kódem.", "Ptej se: Kdo z vás ví, jaké heslo má doma router? Hesla ať nikdo neříká nahlas."),
        ("3–20", f"Skupina **Nový router** ({pocty['Nový router']} zakázek). Kabely se přetahují myší do portů.", "Ptej se: Který port vede ven z domu? Kdo zapojí kabel do LAN, uvidí to na kontrolkách."),
        ("20–33", f"Skupina **Cizí zařízení ve Wi-Fi** ({pocty['Cizí zařízení ve Wi-Fi']} zakázky).", "Zdůrazni pořadí: zablokovat nestačí, musí se změnit i heslo."),
        ("33–41", "Poruchy Router nemá internet a Počítač nedostal adresu.", "Druhá z nich je nejtěžší z celé dílny. Nech ji rychlejším, nebo ji udělej na projektoru."),
        ("41–45", "Pošlou nový kód postupu.", "Ptej se: Co z toho dnes doma zkontroluješ?"),
    ])
    d.add_heading("Řešení poruch", 2)
    odst(d, "Zakázka se započítá, až když žák opravu ověří, tedy když se znovu dostane na server v internetu. U poruchy DNS musí ověřovat názvem, ne číselnou adresou.")
    tabulka(d, [3.3, 5.6, 2.9, 5.6], [
        ("Zakázka", "Co ji prozradí", "Kde je chyba", "Oprava"),
        ("Počítač nemá síť", "ipconfig hlásí Médium odpojeno.", "kabel k počítači", "Router zezadu: zapojit kabel od počítače do portu LAN."),
        ("Počítač nedostal adresu", "Adresa v ipconfig začíná 169.254.", "router (vypnutý server DHCP)", f"Dočasně ruční adresa 192.168.1.200, maska 255.255.255.0, brána {n['router']}. Ve správě routeru zapnout DHCP. V počítači vrátit Automaticky (DHCP)."),
        ("Nejde internet", f"Výchozí brána je 192.168.1.254, ale router má {n['router']}.", "nastavení počítače", "Nastavení: vrátit Automaticky (DHCP), nebo opravit bránu."),
        ("Router nemá internet", f"ping {n['router']} projde, ping {n['skola']} ne.", "cesta od routeru ven", "Router zezadu: kabel od poskytovatele do portu WAN."),
        ("Weby podle názvu nejdou", f"ping {n['skola']} projde, ping skola.example ne.", "nastavení počítače (server DNS)", "Nastavení: server DNS vrátit na Automaticky (DHCP)."),
    ])
    d.add_heading("Kde se nejspíš zaseknou", 2)
    odrazky(d, [
        "**„Nic nefunguje.“** Zakázka neběží. Nahoře je žlutý pruh s tlačítkem, dokud se nespustí, nástroje jsou zakryté.",
        "**Opraveno, ale zakázka se neodškrtla.** Chybí ověření. Stačí v Terminálu ping skola.example.",
        "**Mění všechno najednou.** Chtěj jednu změnu a hned po ní ověření. Jinak nezjistí, co pomohlo.",
        "**Nepustí je to do správy routeru.** Přihlašovací údaje jsou na štítku v záložce Router zezadu, dokud si je žák nezmění. Kdo své nové heslo zapomene, dá Začít znovu.",
        "**Skutečné heslo.** Řekni předem, ať si do cvičné sítě vymyslí heslo, které nikde jinde nepoužívají.",
        "**Nápovědy** se odkrývají po jedné a do kódu postupu nejdou. Klidně to žákům řekni.",
    ])
    d.add_heading("Hodnocení", 2)
    odst(d, "Žák ti pošle kód, který začíná WSIT1-. Všechny zprávy vlož do **Přehledu třídy** (v NETLABu dole v levém panelu). Uvidíš hotové zakázky a u tří častých "
            "omylů i to, kolikrát je žák při opravě udělal. Kód je shrnutí, ne důkaz. Na známku se proto hodí spíš ústní otázka: Jak jsi poznal, že chyba není v routeru?")
    d.add_heading("Když máš jen jednu hodinu", 2)
    odst(d, "Udělejte společně první čtyři zakázky ze skupiny Jak je počítač připojený (10 minut), pak tři poruchy z hodiny 1 (20 minut) a nakonec skupinu Cizí zařízení ve Wi-Fi (10 minut). Nový router nech dobrovolně na doma.")
    ramecek(d, "Na konec řekni:", "Poruchu nehledej náhodou. Jdi od počítače ven: Mám adresu? Odpovídá router? Odpovídá server podle adresy? A podle názvu? První „ne“ ti řekne, kde hledat.")
    hotovo(d, NETLAB)


if __name__ == "__main__":
    algolab()
    netlab()
