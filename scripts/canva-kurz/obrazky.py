#!/usr/bin/env python3
"""
Obrázky do podkladů kurzu Canva na 6 hodin (téma Grafika a multimédia, 1L/6).

  1. Pozvánka A/B/C.png  – tři pozvánky na stejnou akci k porovnání (hodina 1)
  2. Rozbitý plakát.png  – přeplácaný plakát, který žáci postaví znovu (hodina 2)
  3. Příspěvek A/B.png   – čitelný a nečitelný příspěvek (hodina 3)

Všechno je kreslené programově, bez cizích obrázků a bez osob. Písma (jen s českými znaky – Chalkduster je nemá) bere ze
systému macOS (/System/Library/Fonts). Data akcí jsou smyšlená a dny v týdnu
ověřené (sobota 4. 12. 2027, čtvrtek 3. 6. 2027).

Z kořene repozitáře (potřebuje Pillow):
    python3 scripts/canva-kurz/obrazky.py
"""

from __future__ import annotations

import datetime
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

assert datetime.date(2027, 12, 4).weekday() == 5  # sobota
assert datetime.date(2027, 6, 3).weekday() == 3  # čtvrtek

CIL = Path("public/materialy/1L/6/Canva na 6 hodin/Podklady k aktivitám")
SYS = Path("/System/Library/Fonts")
SUP = SYS / "Supplemental"

TYRKYS = (12, 138, 131)
TMAVA = (23, 33, 30)
SVETLA = (250, 249, 246)


def pismo(soubor: str, velikost: int, index: int = 0) -> ImageFont.FreeTypeFont:
    cesta = SUP / soubor if (SUP / soubor).exists() else SYS / soubor
    return ImageFont.truetype(str(cesta), velikost, index=index)


def helv(velikost: int, tucne: bool = False) -> ImageFont.FreeTypeFont:
    # Helvetica.ttc: 0 = Regular, 1 = Bold
    return pismo("Helvetica.ttc", velikost, 1 if tucne else 0)


def stred(d: ImageDraw.ImageDraw, sirka: int, y: int, text: str, f, barva) -> int:
    box = d.textbbox((0, 0), text, font=f)
    w, h = box[2] - box[0], box[3] - box[1]
    d.text(((sirka - w) // 2 - box[0], y - box[1]), text, font=f, fill=barva)
    return y + h


def vlevo(d: ImageDraw.ImageDraw, x: int, y: int, text: str, f, barva, mezera: float = 1.25) -> int:
    for radek in text.split("\n"):
        box = d.textbbox((0, 0), radek or "X", font=f)
        d.text((x - box[0], y - box[1]), radek, font=f, fill=barva)
        y += int((box[3] - box[1]) * mezera) + 4
    return y


# A4 na výšku ve 150 dpi.
A4 = (1240, 1754)


def pozvanka_a() -> Image.Image:
    """Jasná hierarchie: co, kdy, kde, pro koho. Dvě písma (jedno ve dvou řezech), tři barvy."""
    im = Image.new("RGB", A4, SVETLA)
    d = ImageDraw.Draw(im)
    d.rectangle([0, 0, A4[0], 620], fill=TYRKYS)
    # jednoduchý motiv: ozubené kolo z kruhů a obdélníků
    cx, cy, r = 980, 300, 150
    for i in range(8):
        import math

        a = i * math.pi / 4
        x, y = cx + math.cos(a) * (r + 25), cy + math.sin(a) * (r + 25)
        d.ellipse([x - 38, y - 38, x + 38, y + 38], fill=(127, 214, 207))
    d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=(127, 214, 207))
    d.ellipse([cx - 60, cy - 60, cx + 60, cy + 60], fill=TYRKYS)
    vlevo(d, 100, 150, "PŘIJĎ SE PODÍVAT", helv(44, True), (207, 234, 232))
    vlevo(d, 100, 230, "Den\notevřených\ndveří", helv(118, True), (255, 255, 255), 1.1)
    y = 720
    y = vlevo(d, 100, y, "sobota 4. prosince 2027", helv(72, True), TMAVA)
    y = vlevo(d, 100, y + 10, "9.00–13.00", helv(72), TMAVA)
    y = vlevo(d, 100, y + 50, "Hlavní budova školy, vchod z nádvoří", helv(44), TMAVA)
    y += 70
    d.rectangle([100, y, 300, y + 8], fill=TYRKYS)
    y += 50
    y = vlevo(
        d,
        100,
        y,
        "Pro žáky 8. a 9. tříd a jejich rodiče.\nProhlídka dílen a laboratoří, ukázky práce\nžáků, odpovědi na otázky k přijímačkám.",
        helv(40),
        (70, 82, 78),
        1.35,
    )
    vlevo(d, 100, A4[1] - 140, "Bez přihlášení · vstup zdarma", helv(36, True), TYRKYS)
    return im


def pozvanka_b() -> Image.Image:
    """Stejné údaje, ale všechno stejně velké a šedé – hierarchie chybí."""
    im = Image.new("RGB", A4, (255, 255, 255))
    d = ImageDraw.Draw(im)
    f = helv(40)
    sedy = (140, 140, 140)
    radky = [
        "Den otevřených dveří",
        "",
        "Zveme žáky 8. a 9. tříd a jejich rodiče",
        "na prohlídku dílen a laboratoří.",
        "Uvidíte ukázky práce žáků",
        "a zeptáte se na přijímačky.",
        "",
        "Kdy: sobota 4. prosince 2027, 9.00–13.00",
        "Kde: hlavní budova školy, vchod z nádvoří",
        "",
        "Bez přihlášení, vstup zdarma.",
    ]
    y = 300
    for r in radky:
        if r:
            stred(d, A4[0], y, r, f, sedy)
        y += 75
    return im


def pozvanka_c() -> Image.Image:
    """Přeplácaná: čtyři písma, ozdoby, a chybí čas. Na první pohled „hezká“."""
    im = Image.new("RGB", A4, (255, 236, 179))
    d = ImageDraw.Draw(im)
    import random

    rnd = random.Random(7)
    barvy = [(232, 93, 117), (90, 170, 230), (130, 200, 90), (250, 170, 40), (170, 110, 220)]
    for _ in range(90):
        x, y, r = rnd.randint(0, A4[0]), rnd.randint(0, A4[1]), rnd.randint(10, 45)
        d.ellipse([x - r, y - r, x + r, y + r], fill=rnd.choice(barvy))
    for _ in range(25):
        x, y = rnd.randint(0, A4[0]), rnd.randint(0, A4[1])
        d.regular_polygon((x, y, rnd.randint(20, 50)), 5, rotation=rnd.randint(0, 72), fill=rnd.choice(barvy))
    stred(d, A4[0], 200, "Den", pismo("Brush Script.ttf", 200), (200, 40, 80))
    stred(d, A4[0], 420, "OTEVŘENÝCH", pismo("Impact.ttf", 150), (40, 90, 200))
    stred(d, A4[0], 600, "dveří!!!", pismo("Comic Sans MS Bold.ttf", 140), (230, 120, 0))
    stred(d, A4[0], 900, "Přijďte, bude to super!", pismo("Papyrus.ttc", 64), (120, 60, 170))
    stred(d, A4[0], 1050, "v sobotu 4. 12.", pismo("Comic Sans MS.ttf", 56), (60, 140, 60))
    stred(d, A4[0], 1180, "dílny * laboratoře * ukázky", pismo("MarkerFelt.ttc", 48), (200, 40, 80))
    stred(d, A4[0], 1300, "otázky k přijímačkám", pismo("Brush Script.ttf", 80), (40, 90, 200))
    stred(d, A4[0], 1560, "škola", pismo("Impact.ttf", 60), (60, 60, 60))
    return im


def rozbity_plakat() -> Image.Image:
    """Pět písem, všechno zvýrazněné, tři osy zarovnání, datum drobně, červená na zelené."""
    im = Image.new("RGB", A4, (46, 160, 67))
    d = ImageDraw.Draw(im)
    cervena = (220, 30, 40)
    zluta = (255, 235, 59)
    bila = (255, 255, 255)
    # nadpis přes dvě písma a s obrysem
    for dx, dy in [(-4, 0), (4, 0), (0, -4), (0, 4)]:
        d.text((90 + dx, 110 + dy), "SPORTOVNÍ", font=pismo("Impact.ttf", 180), fill=zluta)
    d.text((90, 110), "SPORTOVNÍ", font=pismo("Impact.ttf", 180), fill=cervena)
    d.text((420, 330), "den", font=pismo("Brush Script.ttf", 190), fill=zluta)
    stred(d, A4[0], 600, "PŘIJĎTE VŠICHNI!!! PŘIJĎTE VŠICHNI!!!", pismo("Comic Sans MS Bold.ttf", 52), cervena)
    d.text((620, 720), "Florbal", font=pismo("Courier New Bold.ttf", 70), fill=bila)
    d.text((120, 820), "VOLEJBAL", font=pismo("Impact.ttf", 96), fill=zluta)
    d.text((700, 950), "štafeta", font=pismo("Brush Script.ttf", 110), fill=cervena)
    d.text((160, 1080), "PŘETAHOVANÁ", font=pismo("Comic Sans MS Bold.ttf", 90), fill=bila)
    stred(d, A4[0], 1260, "S sebou: sportovní obuv a pití!!!", pismo("Times New Roman Bold.ttf", 58), zluta)
    stred(d, A4[0], 1360, "Přihlášky u třídních učitelů do 27. května", pismo("Courier New.ttf", 40), cervena)
    # datum, čas a místo: drobně v rohu, červeně na zelené
    d.text((760, 1580), "čtvrtek 3. 6. 2027, 8.00–13.00", font=pismo("Times New Roman.ttf", 30), fill=cervena)
    d.text((760, 1625), "hřiště za školou", font=pismo("Times New Roman.ttf", 30), fill=cervena)
    d.text((90, 1640), "Pořádá žákovská rada", font=pismo("Comic Sans MS.ttf", 34), fill=bila)
    return im


CTVEREC = (1080, 1080)


def prispevek_a() -> Image.Image:
    """Čitelný: tmavý text na světlém, jedna zvýrazňovací barva, info nese text i tvar."""
    im = Image.new("RGB", CTVEREC, SVETLA)
    d = ImageDraw.Draw(im)
    d.rectangle([0, 0, 1080, 300], fill=TMAVA)
    vlevo(d, 80, 90, "Den otevřených dveří", helv(76, True), (255, 255, 255))
    vlevo(d, 80, 200, "sobota 4. 12. 2027 · 9.00–13.00", helv(44), (127, 214, 207))
    y = 400
    for cislo, text in [("1", "Prohlídka dílen a laboratoří"), ("2", "Ukázky práce žáků"), ("3", "Otázky k přijímačkám")]:
        d.ellipse([80, y, 160, y + 80], fill=TYRKYS)
        stred_x = 120
        box = d.textbbox((0, 0), cislo, font=helv(48, True))
        d.text((stred_x - (box[2] - box[0]) // 2 - box[0], y + 40 - (box[3] - box[1]) // 2 - box[1]), cislo, font=helv(48, True), fill=(255, 255, 255))
        vlevo(d, 200, y + 18, text, helv(50), TMAVA)
        y += 140
    vlevo(d, 80, 900, "Bez přihlášení, vstup zdarma.", helv(44, True), TYRKYS)
    return im


def prispevek_b() -> Image.Image:
    """Nečitelný: žlutý text na bílé, rozlišení jen červenou a zelenou barvou."""
    im = Image.new("RGB", CTVEREC, (255, 255, 255))
    d = ImageDraw.Draw(im)
    zluta = (255, 230, 90)
    vlevo(d, 80, 90, "Den otevřených dveří", helv(76, True), zluta)
    vlevo(d, 80, 200, "sobota 4. 12. 2027 · 9.00–13.00", helv(44), (255, 240, 160))
    y = 400
    for barva, text in [((60, 170, 60), "Dílny: otevřeno celý den"), ((220, 50, 50), "Laboratoře: jen do 11.00"), ((60, 170, 60), "Ukázky práce žáků")]:
        d.ellipse([80, y + 10, 140, y + 70], fill=barva)
        vlevo(d, 180, y + 18, text, helv(50), barva)
        y += 140
    vlevo(d, 80, 900, "Zelená = můžeš přijít kdykoli, červená = jen dopoledne", helv(32), (190, 190, 190))
    return im


def uloz(im: Image.Image, nazev: str) -> None:
    CIL.mkdir(parents=True, exist_ok=True)
    cesta = CIL / nazev
    im.save(cesta, optimize=True)
    print(cesta, im.size, cesta.stat().st_size // 1024, "kB")


if __name__ == "__main__":
    uloz(pozvanka_a(), "1. Pozvánka A.png")
    uloz(pozvanka_b(), "1. Pozvánka B.png")
    uloz(pozvanka_c(), "1. Pozvánka C.png")
    uloz(rozbity_plakat(), "2. Rozbitý plakát.png")
    uloz(prispevek_a(), "3. Příspěvek A.png")
    uloz(prispevek_b(), "3. Příspěvek B.png")
