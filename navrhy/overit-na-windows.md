# Ověřit na českých Windows 11 (asi 10 minut)

NETLAB a příkazový řádek ve Windows píšou tyhle hlášky podle znalosti, ne opsané
ze skutečných Windows. Stačí vyfotit obrazovku (nebo zkopírovat text z okna) a
poslat. Nic se při tom nenastavuje ani neukládá.

Otevři **Příkazový řádek** (Start → napiš „cmd“) a postupně zadej:

| # | Zadej | Co vyfotit | Simulátor teď píše |
|---|-------|------------|--------------------|
| 1 | `ping seznam.cz` | celý výpis, hlavně poslední 3 řádky (statistika) | „Pakety: Odeslané = 4, Přijaté = 4, Ztracené = 0 (ztráta 0%),“ a „Minimum = …ms, Maximum = …ms, Průměr = …ms“ |
| 2 | `nslookup neexistuje-xyz.cz` | celý výpis | „*** … nemůže najít neexistuje-xyz.cz: Non-existent domain“ |
| 3 | `nslookup seznam.cz 203.0.113.9` | celý výpis (server neexistuje, čeká se na časový limit) | „Vypršel časový limit požadavku DNS. / časový limit byl 2 s.“ |
| 4 | `tracert neexistuje-xyz.cz` | celý výpis | „Nelze přeložit název cílového systému neexistuje-xyz.cz.“ |
| 5 | `cd Neexistuje` | jeden řádek odpovědi | „Systém nemůže nalézt uvedenou cestu: Neexistuje“ (skutečný cmd možná bez názvu na konci) |

Ve školní síti může ping a tracert ven být zablokovaný. Pak vyfoť, co napíše – i to se hodí.

**Nastavení:** Start → Nastavení → Síť a internet → Ethernet (nebo Wi-Fi → vlastnosti sítě).

| # | Kde | Co vyfotit | Simulátor teď píše |
|---|-----|------------|--------------------|
| 6 | stránka připojení | popisky u adresy | „Přiřazení IP“, „Přiřazení serveru DNS“ |
| 7 | tlačítko **Upravit** u přiřazení IP (jen otevřít, pak **Zrušit**) | okno s poli | „Upravit nastavení IP“, „Upřednostňovaný server DNS“ |

**Jen když je po ruce notebook s kabelem (nepovinné):**

| # | Udělej | Co vyfotit | Simulátor teď píše |
|---|--------|------------|--------------------|
| 8 | vytáhni síťový kabel, zadej `ipconfig /all` | odstavec Ethernet | „Stav média . . . : Médium odpojeno“ |
| 9 | s vytaženým kabelem a vypnutou Wi-Fi `ping 8.8.8.8` | celý výpis | čtyřikrát „Selhání obecné.“ |
| 10 | s vytaženým kabelem stránka Nastavení → Síť a internet | stav nahoře | „Žádné připojení k síti“ |

Nejde vyzkoušet bez zásahu do sítě, takže zůstane neověřené: adresa APIPA
(„Adresa IPv4 automatické konfigurace“, když nefunguje server DHCP).

Fotky pošli do chatu, hlášky podle nich opravím (Windows i NETLAB používají stejný
soubor `src/lib/win/sit.ts`, opravy hlášek jsi povolil už 3. 11.).
