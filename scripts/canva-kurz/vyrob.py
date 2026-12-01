#!/usr/bin/env python3
"""
Vyrobí kurz „Canva na 6 hodin“ do public/materialy/1L/6/Canva na 6 hodin/.

  Začni zde.txt
  Podklady k aktivitám/  N. Zadání – ….txt, 4. Data – ….csv, 5. Scénář – tabulka.txt
                         (obrázky dělá obrazky.py)
  Prezentace k hodinám/  N. Název.pptx – 7 snímků s poznámkami, vzhled jako
                         kurz na 8 hodin (tmavý titulní, světlé, exit ticket)
  Pro učitele/           Plány hodin a metodika.docx, Hodnocení, test a řešení.docx,
                         _zdroj.json (odkazy pro učitele)
  Pro žáky/              Digitální pracovní sešit.docx, Začni tady.txt

Obsah je v obsah.py. Po vyrobení doplnit pevné mezery:
    python3 scripts/canva-kurz/vyrob.py          # potřebuje python-docx, python-pptx
    python3 scripts/pevne-mezery.py --zapis       # projde i tyhle soubory

Z kořene repozitáře.
"""

from __future__ import annotations

import json
import sys
from pathlib import Path

from docx import Document
from docx.enum.table import WD_TABLE_ALIGNMENT
from docx.enum.text import WD_BREAK
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.shared import Cm, Pt, RGBColor
from pptx import Presentation
from pptx.dml.color import RGBColor as PRGB
from pptx.enum.shapes import MSO_SHAPE
from pptx.enum.text import MSO_ANCHOR, PP_ALIGN
from pptx.util import Emu, Pt as PPt

sys.path.insert(0, str(Path(__file__).parent))
from obsah import HODINY, NAZEV_KURZU, ODKAZY_UCITEL, PATA, RUBRIKA, TEST  # noqa: E402

KOREN = Path("public/materialy/1L/6") / NAZEV_KURZU
PODKLADY = KOREN / "Podklady k aktivitám"
PREZENTACE = KOREN / "Prezentace k hodinám"
UCITEL = KOREN / "Pro učitele"
ZACI = KOREN / "Pro žáky"

TYRKYS = "0C8A83"
TMAVA = "17211E"
SEDA = "5C6965"
SVETLA = "FAF9F6"
LINKA = "DCDCD6"
CIHLA = "C45A3E"
SVETLY_TYRKYS = "7FD6CF"

POCET = len(HODINY)


# ---------------------------------------------------------------- PowerPoint

def pt(x: float) -> Emu:
    """Body na EMU (snímek 960 × 540 bodů)."""
    return Emu(int(x * 12700))


def obdelnik(snimek, x, y, w, h, barva):
    s = snimek.shapes.add_shape(MSO_SHAPE.RECTANGLE, pt(x), pt(y), pt(w), pt(h))
    s.fill.solid()
    s.fill.fore_color.rgb = PRGB.from_string(barva)
    s.line.fill.background()
    s.shadow.inherit = False
    return s


def text(snimek, x, y, w, h, obsah, velikost, barva, tucne=False, zarovnani=PP_ALIGN.LEFT, kotva=MSO_ANCHOR.TOP):
    tb = snimek.shapes.add_textbox(pt(x), pt(y), pt(w), pt(h))
    tf = tb.text_frame
    tf.word_wrap = True
    tf.margin_left = tf.margin_right = tf.margin_top = tf.margin_bottom = 0
    tf.vertical_anchor = kotva
    for i, radek in enumerate(obsah.split("\n")):
        p = tf.paragraphs[0] if i == 0 else tf.add_paragraph()
        p.alignment = zarovnani
        r = p.add_run()
        r.text = radek
        r.font.size = PPt(velikost)
        r.font.bold = tucne
        r.font.name = "Calibri"
        r.font.color.rgb = PRGB.from_string(barva)
    return tb


def poznamky(snimek, obsah: str) -> None:
    snimek.notes_slide.notes_text_frame.text = obsah


def svetly(prs, h, poradi, stitek, nadpis):
    s = prs.slides.add_slide(prs.slide_layouts[6])
    obdelnik(s, 0, 0, 960, 540, SVETLA)
    text(s, 30, 25, 504, 21, stitek, 12, TYRKYS, True)
    text(s, 30, 51, 892, 57, nadpis, 30, TMAVA, True)
    obdelnik(s, 30, 493, 898, 1, LINKA)
    text(s, 30, 502, 504, 18, PATA, 11, SEDA, True)
    text(s, 784, 502, 144, 18, f"HODINA {h['no']}  /  {poradi}", 11, SEDA, True, PP_ALIGN.RIGHT)
    return s


def tri_sloupce(s, polozky, y_nadpis, velky=False, cislovane=False):
    for i, (tit, obs) in enumerate(polozky):
        x = 30 + i * 309
        if cislovane:
            obdelnik(s, x, y_nadpis, 52, 46, TYRKYS)
            text(s, x, y_nadpis + 7, 52, 28, f"{i + 1:02d}", 16, "FFFFFF", True, PP_ALIGN.CENTER)
            text(s, x, y_nadpis + 67, 258, 43, tit, 20, TMAVA, True)
            text(s, x, y_nadpis + 131, 258, 136, obs, 15, SEDA)
        else:
            text(s, x, y_nadpis, 259, 25, tit, 13 if not velky else 17, TMAVA, True)
            text(s, x, y_nadpis + 33, 259, 115, obs, 15 if not velky else 14, SEDA)


def ukazka_dat(s):
    """Hodina 4: vlevo snímek plný textu, vpravo jedna věta a graf (stejná data)."""
    obdelnik(s, 30, 235, 430, 190, "FFFFFF")
    text(
        s, 45, 245, 400, 175,
        "Průzkum\nNa dni otevřených dveří odpovědělo 86 návštěvníků na otázku, jak se o škole "
        "dozvěděli. 31 od kamarádů, 19 z webu školy, 14 ze sociálních sítí, 12 na veletrhu "
        "středních škol a 10 od rodičů. Na otázku o oboru: strojírenství 34, stavebnictví 22, "
        "technické lyceum 18, ještě neví 12.",
        11, SEDA,
    )
    obdelnik(s, 498, 235, 430, 190, "FFFFFF")
    text(s, 513, 245, 400, 40, "Nejvíc uchazečů přivedou kamarádi", 17, TMAVA, True)
    hodnoty = [("kamarádi", 31), ("web", 19), ("sítě", 14), ("veletrh", 12), ("rodiče", 10)]
    zaklad, maxv = 405, 31
    for i, (pop, v) in enumerate(hodnoty):
        x = 520 + i * 78
        vys = 100 * v / maxv
        obdelnik(s, x, zaklad - vys, 50, vys, TYRKYS if i == 0 else "B9C4C0")
        text(s, x, zaklad - vys - 18, 50, 16, str(v), 11, TMAVA, True, PP_ALIGN.CENTER)
        text(s, x - 10, zaklad + 3, 70, 14, pop, 9, SEDA, False, PP_ALIGN.CENTER)
    obdelnik(s, 515, zaklad, 400, 1, SEDA)


def prezentace(h: dict) -> Path:
    prs = Presentation()
    prs.slide_width, prs.slide_height = Emu(12192000), Emu(6858000)

    # 1 – titulní
    s = prs.slides.add_slide(prs.slide_layouts[6])
    obdelnik(s, 0, 0, 960, 540, TMAVA)
    obdelnik(s, 0, 0, 16, 540, TYRKYS)
    text(s, 40, 36, 360, 21, f"HODINA {h['no']} / {POCET}", 12, SVETLY_TYRKYS, True)
    text(s, 619, 36, 273, 21, "CANVA", 12, "9AA8A4", True, PP_ALIGN.RIGHT)
    text(s, 40, 176, 813, 158, h["nazev"], 40, "FFFFFF", True, kotva=MSO_ANCHOR.MIDDLE)
    text(s, 41, 370, 640, 90, h["cil"], 17, "B9C4C0")
    obdelnik(s, 798, 375, 92, 92, TYRKYS)
    text(s, 798, 392, 92, 50, f"{h['no']:02d}", 30, "FFFFFF", True, PP_ALIGN.CENTER)
    text(s, 798, 440, 92, 18, "45 MIN", 10, "CFEAE8", True, PP_ALIGN.CENTER)
    poznamky(
        s,
        "NEŽ ZAZVONÍ\n" + "\n".join(h["pred"])
        + "\n\nKDYŽ POČÍTAČE NEJDOU\n" + h["bez_pc"]
        + "\n\nCÍL HODINY\n" + h["cil"]
        + "\n\nVÝSTUP, KTERÝ VYBÍRÁŠ\n" + h["vystup"]
        + "\n\nROZVRŽENÍ\n" + h["rozvrzeni"],
    )

    # 2 – úvod
    u = h["uvod"]
    s = svetly(prs, h, 2, u["cas"], u["nadpis"])
    text(s, 30, 133, 892, 64, u["otazka"], 23, TYRKYS, True)
    if u.get("ukazka_dat"):
        ukazka_dat(s)
    else:
        tri_sloupce(s, u["sloupce"], 237)
    text(s, 30, 440, 892, 36, u["pata"], 15, SEDA)
    poznamky(s, f"Čas: {u['cas'].split(' · ')[0].lower()}.\n\n" + u["notes"])

    # 3 – minimum
    m = h["minimum"]
    s = svetly(prs, h, 3, m["cas"], m["nadpis"])
    tri_sloupce(s, m["body"], 131, cislovane=True)
    obdelnik(s, 30, 430, 898, 2, LINKA)
    text(s, 30, 446, 892, 36, m["zaver"], 16, TYRKYS, True)
    poznamky(s, f"Čas: {m['cas'].split(' · ')[0].lower()}. Nejdřív otázka, pojem až potom.\n\n" + m["notes"])

    # 4 – práce
    p = h["prace"]
    s = svetly(prs, h, 4, p["cas"], "Hlavní počítačová aktivita")
    text(s, 30, 129, 108, 21, "OTEVŘI", 12, CIHLA, True)
    text(s, 126, 128, 784, 28, p["otevri"], 15, TMAVA, True)
    for i, (tit, obs) in enumerate(p["kroky"]):
        x = 30 + i * 309
        text(s, x, 187, 43, 21, f"{i + 1:02d}", 13, TYRKYS, True)
        text(s, x, 212, 259, 36, tit, 17, TMAVA, True)
        text(s, x, 252, 259, 144, obs, 14, SEDA)
    obdelnik(s, 30, 414, 898, 2, LINKA)
    text(s, 30, 428, 122, 21, "ODEVZDEJ", 12, CIHLA, True)
    text(s, 140, 426, 770, 50, p["odevzdej"], 15, TMAVA)
    poznamky(s, f"Čas: {p['cas'].split(' · ')[0].lower()}.\n\n" + p["notes"])

    # 5 – průběžná kontrola
    k = h["kontrola"]
    s = svetly(prs, h, 5, "PRŮBĚŽNÁ KONTROLA", "Než práci odevzdáš, ověř čtyři věci")
    for i, bod in enumerate(k["body"]):
        y = 140 + i * 72
        obdelnik(s, 30, y + 4, 26, 26, "FFFFFF")
        obdelnik(s, 30, y + 4, 26, 3, TYRKYS)
        text(s, 76, y, 840, 40, bod, 20, TMAVA, False, kotva=MSO_ANCHOR.MIDDLE)
    poznamky(s, k["notes"])

    # 6 – rozbor
    r = h["rozbor"]
    s = svetly(prs, h, 6, r["cas"], r["nadpis"])
    tri_sloupce(s, r["body"], 160, velky=True)
    poznamky(s, f"{r['cas'].split(' · ')[1].capitalize()}, {r['cas'].split(' · ')[0].lower()}.\n\n" + r["notes"])

    # 7 – exit ticket
    e = h["exit"]
    s = prs.slides.add_slide(prs.slide_layouts[6])
    obdelnik(s, 0, 0, 960, 540, TMAVA)
    obdelnik(s, 30, 493, 898, 1, "3A4743")
    text(s, 30, 502, 504, 18, PATA, 11, SEDA, True)
    text(s, 784, 502, 144, 18, f"HODINA {h['no']}  /  7", 11, SEDA, True, PP_ALIGN.RIGHT)
    text(s, 30, 25, 504, 21, "EXIT TICKET", 12, SVETLY_TYRKYS, True)
    text(s, 30, 108, 849, 172, e["otazka"], 30, "FFFFFF", True)
    text(s, 30, 331, 849, 43, "Odpověz jednou nebo dvěma větami vlastními slovy.", 17, "B9C4C0")
    obdelnik(s, 30, 396, 158, 2, TYRKYS)
    text(s, 30, 414, 849, 60, "Očekává se: " + e["ocekavane"], 15, "9AA8A4")
    poznamky(s, e["notes"] + "\n\nOČEKÁVANÁ ODPOVĚĎ (celá)\n" + e["ocekavane"])

    PREZENTACE.mkdir(parents=True, exist_ok=True)
    cesta = PREZENTACE / f"{h['no']}. {h['nazev']}.pptx"
    prs.save(cesta)
    return cesta


# ---------------------------------------------------------------- Word

def barva(run, hexa):
    run.font.color.rgb = RGBColor.from_string(hexa)


def zaklad_dokumentu() -> Document:
    d = Document()
    st = d.styles["Normal"]
    st.font.name = "Calibri"
    st.element.rPr.rFonts.set(qn("w:eastAsia"), "Calibri")
    st.font.size = Pt(11)
    for sec in d.sections:
        sec.top_margin = sec.bottom_margin = Cm(2)
        sec.left_margin = sec.right_margin = Cm(2.2)
    return d


def odstavec(d, obsah, velikost=11, hexa=TMAVA, tucne=False, pred=0, po=6):
    p = d.add_paragraph()
    p.paragraph_format.space_before = Pt(pred)
    p.paragraph_format.space_after = Pt(po)
    r = p.add_run(obsah)
    r.font.size = Pt(velikost)
    r.bold = tucne
    barva(r, hexa)
    return p


def nadpis(d, obsah, uroven=1):
    velikost = {0: 26, 1: 16, 2: 13}[uroven]
    hexa = TMAVA if uroven != 2 else TYRKYS
    return odstavec(d, obsah, velikost, hexa, True, pred=14 if uroven else 0, po=6)


def stitek(d, obsah):
    return odstavec(d, obsah.upper(), 9, TYRKYS, True, pred=0, po=2)


def odrazka(d, obsah, tucny_zacatek: str | None = None):
    p = d.add_paragraph(style="List Bullet")
    p.paragraph_format.space_after = Pt(3)
    if tucny_zacatek:
        r = p.add_run(tucny_zacatek + ": ")
        r.bold = True
        barva(r, TMAVA)
    r = p.add_run(obsah)
    barva(r, TMAVA)
    return p


def stin_bunky(bunka, hexa):
    tcPr = bunka._tc.get_or_add_tcPr()
    shd = OxmlElement("w:shd")
    shd.set(qn("w:val"), "clear")
    shd.set(qn("w:color"), "auto")
    shd.set(qn("w:fill"), hexa)
    tcPr.append(shd)


def tabulka(d, hlavicka, radky, sirky=None, vyska_radku=None):
    t = d.add_table(rows=1, cols=len(hlavicka))
    t.style = "Table Grid"
    t.alignment = WD_TABLE_ALIGNMENT.CENTER
    for i, h in enumerate(hlavicka):
        c = t.rows[0].cells[i]
        c.text = ""
        r = c.paragraphs[0].add_run(h)
        r.bold = True
        r.font.size = Pt(10)
        barva(r, "FFFFFF")
        stin_bunky(c, TYRKYS)
    for radek in radky:
        cells = t.add_row().cells
        for i, hodnota in enumerate(radek):
            cells[i].text = ""
            r = cells[i].paragraphs[0].add_run(hodnota)
            r.font.size = Pt(10)
            barva(r, TMAVA)
        if vyska_radku:
            t.rows[-1].height = Cm(vyska_radku)
    if sirky:
        for row in t.rows:
            for i, w in enumerate(sirky):
                row.cells[i].width = Cm(w)
    d.add_paragraph().paragraph_format.space_after = Pt(2)
    return t


def zalomeni(d):
    d.add_paragraph().add_run().add_break(WD_BREAK.PAGE)


def plany_hodin() -> Path:
    d = zaklad_dokumentu()
    stitek(d, "Informatika · střední škola")
    nadpis(d, "Grafika a multimédia: Canva na 6 hodin", 0)
    odstavec(d, "Plány šesti hodin a metodika pro učitele", 13, SEDA)

    nadpis(d, "Jak je blok uspořádán")
    for t in [
        "Hodina 1 tě i žáky dostane do Canvy pro vzdělávání a ukáže, že návrh musí nejdřív předat údaje.",
        "Hodiny 2 a 3 jsou o čitelnosti: hierarchie a písmo, barvy a kontrast. Každá staví na hotovém špatném příkladu, který žáci nejdřív rozeberou.",
        "Hodiny 4 a 5 přenášejí totéž na prezentaci s daty a na krátké video. Hodina 4 navíc vede z Canvy do PowerPointu (Office 365).",
        "Hodina 6 je závěrečný projekt ve dvojicích: jednotný styl akce na plakátu, příspěvku a snímku, s obhajobou.",
        "Všechny hodiny stojí na smyčce pro koho to je → udělej → test pěti sekund u spolužáka se třemi pevnými větami → oprav.",
    ]:
        odrazka(d, t)

    nadpis(d, "Přehled hodin")
    tabulka(
        d,
        ["Hodina", "Téma", "Výstup žáka", "Body"],
        [[str(h["no"]), h["nazev"], h["vystup"], str(h["body"])] for h in HODINY],
        [1.6, 4, 9.5, 1.5],
    )

    nadpis(d, "Vztah ke kurzu na 8 hodin")
    odstavec(
        d,
        "Kurz Canva je samostatný, nenavazuje na kurz na 8 hodin a nenahrazuje ho. Principy rozvržení "
        "(hierarchie, blízkost a kontrast, poctivý graf) a test pěti sekund jsou v obou stejné, takže "
        "třída, která měla hodiny 7 a 8 kurzu na 8 hodin, projde hodiny 2 a 4 rychleji. Kurz na 8 hodin "
        "učí principy grafiky a multimédií (rastr, komprese, zvuk) v GIMPu a Inkscapu; kurz Canva učí "
        "navrhovat pro konkrétního čtenáře v jednom nástroji.",
    )

    nadpis(d, "Před první hodinou")
    for t in [
        "Zaregistruj se do Canvy pro vzdělávání aspoň týden předem (canva.com/education). Se školním e-mailem, který Canva pozná, je ověření hned; jinak nahraješ doklad a Canva ho podle své nápovědy posoudí do 48 hodin.",
        "Založ třídu a připrav odkaz na pozvánku: Nastavení → Lidé → Pozvat lidi. Žáci bez e-mailu se připojí kódem pozvánky; ten se sám obnovuje každé 4 hodiny, proto ho generuj až v hodině.",
        "Projdi si kroky ve své Canvě. Názvy tlačítek v plánech jsou ověřené z nápovědy Canvy jen u Stáhnout, Standardní PDF, Tiskové PDF, Průhledné pozadí, Nastavení → Lidé → Pozvat lidi, kód pozvánky a Změnit velikost; ostatní popisujeme polohou na obrazovce, protože se mění.",
        "Zjisti, které AI funkce mají žáci zapnuté. Podle nápovědy Canvy mají žáci v Canvě pro vzdělávání ve výchozím stavu jen Magic Media, Dream Lab a Magic Insights; ostatní zapíná správce školního účtu, každou funkci zvlášť.",
        "Kdo s Canvou pro vzdělávání začíná, projde kurz Teacher essentials (odkaz je v bance u kurzu): 7 lekcí, asi hodina, anglicky.",
        "Domluv jednotný způsob odevzdávání a pojmenování souborů: Prijmeni_Jmeno_ukol.",
    ]:
        odrazka(d, t)

    nadpis(d, "Licence obrázků, hudby a AI (shrnutí pro učitele)")
    for zac, t in [
        ("Obsah zdarma z Canvy", "licence Canvy výslovně dovoluje školní projekty i příspěvky na sociální sítě."),
        ("Obsah Pro", "v Canvě pro vzdělávání ho žáci mají, ale smějí ho použít jen pro výuku a nekomerčně."),
        ("Hudba zdarma", "podle licence jen pro osobní použití, ne komerčně ani propagačně. Upoutávka z hodiny 5 proto zůstává ve třídě; na veřejný profil školy jen s vyměněnou nebo ověřenou hudbou."),
        ("Zakázané", "přeprodat nebo rozdávat samotný prvek a použít prvek jako součást loga nebo ochranné známky (písma jsou výjimka)."),
        ("AI", "smí, ale přizná se v technickém listu; obrázek z AI nesmí vypadat jako fotka skutečné akce."),
        ("Lidé", "fotky a záběry spolužáků jen s jejich souhlasem."),
    ]:
        odrazka(d, t, zac)
    odstavec(d, "Zdroj: licenční smlouva a nápověda Canvy, ověřeno v listopadu 2026. Podmínky se mohou změnit.", 9, SEDA)

    nadpis(d, "Když technika selže")
    odstavec(d, "Každá hodina má v plánu variantu na papíře. Hodnotí se rozvržení, srozumitelnost a poctivost, ne ovládání Canvy, takže papírová verze se hodnotí stejně.")

    nadpis(d, "Hodnocení bloku")
    odstavec(
        d,
        f"Hodiny 1–5 dohromady {sum(h['body'] for h in HODINY[:5])} bodů za výstupy (kritéria jsou v souboru Hodnocení, test a řešení), "
        f"závěrečný projekt {HODINY[5]['body']} bodů podle rubriky. Volitelný test o deseti otázkách s řešením je tamtéž. "
        "Samotný pěkný návrh nestačí: hodnotí se i zápis z testu pěti sekund a zdůvodnění.",
    )

    for h in HODINY:
        zalomeni(d)
        stitek(d, f"{h['no']:02d}  •  Plán hodiny · 45 minut")
        nadpis(d, h["nazev"], 0)
        odstavec(d, "Pojmy: " + " · ".join(h["pojmy"]), 11, SEDA)
        odstavec(d, "Digitální podklady: " + ", ".join(h["podklady"]), 11, SEDA)
        odstavec(d, "Cíl: " + h["cil"], 11, TMAVA)

        nadpis(d, "Než zazvoní", 2)
        for t in h["pred"]:
            odrazka(d, t)

        nadpis(d, "Minutový scénář", 2)
        tabulka(d, ["Minuta", "Co se děje"], [list(x) for x in h["scenar"]], [2.2, 14.3])

        nadpis(d, "Hlavní počítačová aktivita", 2)
        for i, (tit, obs) in enumerate(h["prace"]["kroky"], 1):
            odstavec(d, f"{i}. {tit}: {obs}", 11, TMAVA, po=3)
        odstavec(d, "Výstup: " + h["vystup"], 11, TMAVA, True, pred=4)

        nadpis(d, "Očekávané závěry", 2)
        for tit, obs in h["zavery"]:
            odrazka(d, obs, tit)

        nadpis(d, "Časté chyby", 2)
        for t in h["chyby"]:
            odrazka(d, t)

        nadpis(d, "Pro rychlíky", 2)
        odstavec(d, h["rychlici"])

        nadpis(d, "Když počítače nejdou", 2)
        odstavec(d, h["bez_pc"])

        nadpis(d, "Exit ticket", 2)
        odstavec(d, h["exit"]["otazka"], 11, TMAVA, True)
        odstavec(d, "Očekává se: " + h["exit"]["ocekavane"], 10, SEDA)

        odstavec(d, "Co říkat a dělat po minutách je v poznámkách u snímků prezentace.", 9, SEDA, pred=8)

    UCITEL.mkdir(parents=True, exist_ok=True)
    cesta = UCITEL / "Plány hodin a metodika.docx"
    d.save(cesta)
    return cesta


def hodnoceni() -> Path:
    d = zaklad_dokumentu()
    stitek(d, "Pro učitele · nedávej žákům")
    nadpis(d, "Canva na 6 hodin: hodnocení, test a řešení", 0)

    nadpis(d, "Hodiny 1–5: výstupy")
    radky = []
    for h in HODINY[:5]:
        for krit, b in h["kriteria"]:
            radky.append([f"{h['no']}. {h['nazev']}", krit, str(b)])
    tabulka(d, ["Hodina", "Kritérium", "Body"], radky, [4.5, 10.5, 1.5])
    odstavec(d, f"Celkem za hodiny 1–5: {sum(h['body'] for h in HODINY[:5])} bodů.", 11, TMAVA, True)

    nadpis(d, "Hodina 6: rubrika závěrečného projektu (0–4 body za řádek, celkem 20)")
    tabulka(
        d,
        ["Kritérium", "0", "1", "2", "3", "4"],
        [[f"{k}\n{popis}"] + urovne for k, popis, urovne in RUBRIKA],
        [4.2, 2.5, 2.5, 2.5, 2.5, 2.5],
    )
    odstavec(d, "Body dostává dvojice společně, exit ticket každý zvlášť (bez bodů, jako zpětná vazba).", 10, SEDA)

    zalomeni(d)
    nadpis(d, "Test (volitelný, 10 otázek, 10 bodů)")
    odstavec(d, "Odpovídej jednou nebo dvěma větami.", 10, SEDA)
    for i, (ot, _) in enumerate(TEST, 1):
        odstavec(d, f"{i}. {ot}", 11, TMAVA, po=2)
        odstavec(d, "…………………………………………………………………………………………………………", 11, LINKA, po=8)

    zalomeni(d)
    nadpis(d, "Řešení testu")
    for i, (ot, odp) in enumerate(TEST, 1):
        odstavec(d, f"{i}. {ot}", 11, TMAVA, True, po=1)
        odstavec(d, odp, 11, SEDA, po=6)
    odstavec(d, "Uznej i jiné odpovědi, které věcně sedí a žák je zdůvodní.", 10, SEDA, pred=6)

    nadpis(d, "Exit tickety a očekávané odpovědi")
    tabulka(d, ["Hodina", "Otázka", "Očekává se"], [[str(h["no"]), h["exit"]["otazka"], h["exit"]["ocekavane"]] for h in HODINY], [1.5, 6.5, 8.5])

    cesta = UCITEL / "Hodnocení, test a řešení.docx"
    d.save(cesta)
    return cesta


def pracovni_sesit() -> Path:
    d = zaklad_dokumentu()
    stitek(d, "Grafika a multimédia · Canva")
    nadpis(d, "Digitální pracovní sešit", 0)
    odstavec(d, "Jméno a třída: ……………………………………………", 12, TMAVA, pred=6)
    odstavec(d, "Sešit vyplňuj přímo v počítači. Ke každé hodině patří zadání v Podkladech k aktivitám.", 10, SEDA)
    nadpis(d, "Test pěti sekund", 2)
    odstavec(d, "Ukaž návrh spolužákovi na pět sekund a pak ho zakryj. Spolužák řekne jen tři věty: "
                "„Nejdřív jsem se podíval/a na …“, „Hlavní je podle mě …“, „Nejasné mi bylo …“. "
                "Nehodnotí, jestli je to hezké. Když se jeho „hlavní“ liší od toho, co jsi chtěl/a, oprav jednu věc.")

    for h in HODINY:
        zalomeni(d)
        stitek(d, f"Hodina {h['no']}")
        nadpis(d, h["nazev"], 0)
        for i, (tit, pokyn, pole) in enumerate(h["sesit"], 1):
            nadpis(d, f"{i}. {tit}", 2)
            odstavec(d, pokyn, 11, TMAVA)
            if pole:
                tabulka(d, ["", "Tvoje odpověď"], [[p, ""] for p in pole], [5, 11.5], 1.0)
            else:
                tabulka(d, ["Tvoje odpověď"], [[""]], [16.5], 2.2)

    ZACI.mkdir(parents=True, exist_ok=True)
    cesta = ZACI / "Digitální pracovní sešit.docx"
    d.save(cesta)
    return cesta


# ---------------------------------------------------------------- texty

def zacni_zde() -> str:
    mapa = "\n".join(f"{h['no']}. {h['nazev']:<32} {h['vystup'].split('.')[0]}" for h in HODINY)
    return (
        "CANVA NA 6 HODIN\n"
        "Výukový blok pro střední školu · 6 × 45 minut · téma Grafika a multimédia\n\n"
        "CÍL BLOKU\n"
        "Žák navrhne plakát, příspěvek, prezentaci a krátké video pro konkrétního\n"
        "čtenáře, ověří, že návrh pochopí, a obhájí svá rozhodnutí.\n\n"
        "MAPA HODIN\n"
        f"{mapa}\n\n"
        "JAK TO FUNGUJE\n"
        "Každá hodina stojí na smyčce: pro koho to je → udělej → test pěti\n"
        "sekund u spolužáka (tři pevné věty) → oprav. Hodiny 2 a 3 začínají\n"
        "hotovým špatným příkladem, který žáci nejdřív rozeberou.\n\n"
        "POTŘEBNÝ SOFTWARE\n"
        "Canva pro vzdělávání (zdarma pro učitele a žáky základních a středních\n"
        "škol; učitel se musí ověřit, žáci přijdou na pozvánku). Hodina 4\n"
        "potřebuje PowerPoint ze školního Office 365. Hodina 3 coolors.co a\n"
        "Coblis (odkazy v bance v Online nástrojích). Nic se neinstaluje.\n\n"
        "NEŽ ZAČNEŠ UČIT\n"
        "1. Aspoň týden předem se zaregistruj do Canvy pro vzdělávání.\n"
        "2. Otevři Pro učitele/Plány hodin a metodika.docx – první strany jsou\n"
        "   příprava, licence a AI, pak plán každé hodiny.\n"
        "3. Poznámky u snímků prezentace říkají, co na kterém snímku dělat\n"
        "   a kolik na to je času.\n"
        "4. Kdo Canvu pro vzdělávání nezná, projde kurz Teacher essentials\n"
        "   (odkaz v Pro učitele, asi hodina, anglicky).\n\n"
        "Žákům dej Pro žáky/Digitální pracovní sešit.docx a Pro žáky/Začni tady.txt.\n\n"
        "PŮVOD MATERIÁLŮ\n"
        "Obrázky v podkladech (pozvánky, rozbitý plakát, příspěvky) jsou kreslené\n"
        "programově pro tuto sadu, bez osob a cizích děl. Akce a data jsou smyšlené.\n"
        "Fakta o Canvě (pozvánky, AI pro žáky, export, licence) jsou ověřená\n"
        "v nápovědě a licenční smlouvě Canvy v listopadu 2026.\n"
    )


def zacni_tady() -> str:
    return (
        "CANVA NA 6 HODIN — ZAČNI TADY\n\n"
        "Za šest hodin navrhneš pozvánku, plakát, příspěvek, prezentaci a krátké\n"
        "video. Pokaždé pro konkrétního čtenáře a pokaždé si ověříš, že ti\n"
        "rozumí: spolužák se na návrh podívá pět sekund a řekne tři věty.\n\n"
        "DO CANVY\n"
        "Připojíš se odkazem na pozvánku od vyučujícího. Kdo nemá e-mail, zadá\n"
        "kód pozvánky. Účet ve třídě je zdarma.\n\n"
        "CO BUDEŠ POTŘEBOVAT\n"
        "  Zadání ke každé hodině (Podklady k aktivitám)\n"
        "  Digitální pracovní sešit (tady vedle)\n"
        "  Školní účet Office 365 (hodina 4, PowerPoint)\n\n"
        "TŘI PRAVIDLA NA CELÝ KURZ\n"
        "  1. Údaje dřív než ozdoby: co, kdy, kde, pro koho.\n"
        "  2. Obrázek jen takový, o kterém víš, odkud je a smíš ho použít.\n"
        "  3. AI smíš, když ji máš ve třídě povolenou, ale přiznáš ji.\n\n"
        "KDYŽ CHYBÍŠ\n"
        "Otevři zadání hodiny v Podkladech k aktivitám a prezentaci k hodině.\n"
        "Udělej výstup a vyplň část sešitu. Test pěti sekund udělej se\n"
        "spolužákem v další hodině.\n\n"
        "SOUBORY POJMENUJ\n"
        "Prijmeni_Jmeno_ukol (např. Novak_Petr_pozvanka.png)\n"
    )


ZADANI_NAZVY = {
    1: "1. Zadání – pozvánka.txt",
    2: "2. Zadání – oprav plakát.txt",
    3: "3. Zadání – příspěvek.txt",
    4: "4. Zadání – prezentace s daty.txt",
    5: "5. Zadání – upoutávka.txt",
    6: "6. Zadání – závěrečný projekt.txt",
}


def zapis_text(cesta: Path, obsah: str) -> Path:
    cesta.parent.mkdir(parents=True, exist_ok=True)
    cesta.write_text(obsah, encoding="utf-8")
    return cesta


def main() -> None:
    vyrobeno: list[Path] = []
    vyrobeno.append(zapis_text(KOREN / "Začni zde.txt", zacni_zde()))
    vyrobeno.append(zapis_text(ZACI / "Začni tady.txt", zacni_tady()))
    for h in HODINY:
        vyrobeno.append(zapis_text(PODKLADY / ZADANI_NAZVY[h["no"]], h["zadani"]))
        # podklady jmenované v plánu musí existovat (obrázky dělá obrazky.py)
        for p in h["podklady"]:
            assert p in ZADANI_NAZVY.values() or p.endswith((".png", ".csv", ".txt")), p
    # CSV se středníkem a BOM, ať ho český Excel otevře správně
    (PODKLADY / "4. Data – průzkum na dni otevřených dveří.csv").write_text(
        "﻿" + HODINY[3]["data_csv"], encoding="utf-8"
    )
    vyrobeno.append(PODKLADY / "4. Data – průzkum na dni otevřených dveří.csv")
    vyrobeno.append(zapis_text(PODKLADY / "5. Scénář – tabulka.txt", HODINY[4]["scenar_txt"]))
    # Prezentace se od 30. 11. 2026 dělají v Canvě (Karel: „předělej je přes
    # Canvu“) a do složky jde jejich export. Tenhle generátor je jen záloha:
    # spustí se s --prezentace a přepíše je zpátky na jednoduché snímky.
    if "--prezentace" in sys.argv:
        for h in HODINY:
            vyrobeno.append(prezentace(h))
    vyrobeno.append(plany_hodin())
    vyrobeno.append(hodnoceni())
    vyrobeno.append(pracovni_sesit())
    UCITEL.mkdir(parents=True, exist_ok=True)
    (UCITEL / "_zdroj.json").write_text(json.dumps(ODKAZY_UCITEL, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    vyrobeno.append(UCITEL / "_zdroj.json")

    # kontrola: každý podklad jmenovaný v plánu existuje
    for h in HODINY:
        for p in h["podklady"]:
            assert (PODKLADY / p).exists(), f"chybí podklad {p}"
    # kontrola: data v CSV sedí s čísly v textech (86 odpovědí, kamarádi 31 …)
    radky = [r.split(";") for r in HODINY[3]["data_csv"].strip().split("\n")[1:-1]]
    for otazka in {r[0] for r in radky}:
        assert sum(int(r[2]) for r in radky if r[0] == otazka) == 86, otazka

    # pevné mezery za jednopísmennými předložkami (jen v souborech kurzu,
    # celý skript by sáhl i do pracovních souborů úloh)
    import importlib.util
    spec = importlib.util.spec_from_file_location(
        "pevne_mezery", Path(__file__).resolve().parents[1] / "pevne-mezery.py"
    )
    pm = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(pm)
    for c in vyrobeno:
        if c.suffix in (".docx", ".pptx"):
            pm.zpracuj_ooxml(c, False)

    for c in vyrobeno:
        print(c)


if __name__ == "__main__":
    main()
