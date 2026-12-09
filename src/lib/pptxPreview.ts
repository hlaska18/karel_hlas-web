/**
 * Klientský náhled .pptx – stejně jako Word se vykresluje přímo v prohlížeči.
 *
 * Snímky kreslí knihovna pptx-preview (lazy z vlastní kopie, CDN je záloha – `knihovny.ts`; soubor nikam
 * neodchází – cizí prohlížeč Microsoftu rada u Wordu zamítla). Karel chtěl
 * vidět, co na snímcích „skutečně je“, ne textový výpis (2. 10. 2026).
 * Pod každý snímek se přidají poznámky pro vyučujícího, které knihovna
 * neukazuje – ty čteme z OOXML sami (JSZip, uzly `<a:t>`).
 *
 * Když vykreslení selže, náhled spadne zpátky na textový přepis (`readPptx`).
 */

import { nactiKnihovnu } from "@/lib/knihovny";

export type Slide = {
  no: number;
  /** První řádek snímku – v praxi nadpis. */
  title: string;
  /** Zbytek textu snímku, po řádcích. */
  body: string[];
  /** Poznámky pro vyučujícího (pokud snímek nějaké má). */
  notes: string[];
};

type JsZipFile = { async(type: "string"): Promise<string> };
type JsZipInstance = {
  file(path: string): JsZipFile | null;
  file(path: string, data: string): JsZipInstance;
  files: Record<string, unknown>;
  generateAsync(opts: { type: "arraybuffer" }): Promise<ArrayBuffer>;
};
type JsZipGlobal = { loadAsync(data: ArrayBuffer): Promise<JsZipInstance> };

type PptxGlobal = {
  init(
    el: HTMLElement,
    opts: { width: number; height: number },
  ): { preview(data: ArrayBuffer): Promise<unknown> };
};

/** Text z OOXML: každý `<a:t>` je kus textu, `<a:p>` odstavec (= řádek). */
function textLines(xml: string): string[] {
  return xml
    .split(/<a:p[ >]/)
    .map((para) => {
      const runs = [...para.matchAll(/<a:t[^>]*>([\s\S]*?)<\/a:t>/g)].map((m) => m[1]);
      return runs
        .join("")
        .replace(/&lt;/g, "<")
        .replace(/&gt;/g, ">")
        .replace(/&quot;/g, '"')
        .replace(/&apos;/g, "'")
        .replace(/&amp;/g, "&")
        .replace(/\s+/g, " ")
        .trim();
    })
    .filter(Boolean);
}

/** Číslo snímku z cesty `ppt/slides/slide12.xml`. */
function slideNo(path: string): number {
  return Number(path.match(/(\d+)\.xml$/)?.[1] ?? 0);
}

/** Stáhne .pptx a vrátí text jednotlivých snímků včetně poznámek. */
export async function readPptx(url: string): Promise<Slide[]> {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Soubor se nepodařilo stáhnout (${res.status})`);
  return (await readPptxData(await res.arrayBuffer())).slides;
}

function odescapuj(s: string): string {
  return s
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&amp;/g, "&");
}

/**
 * Prostrkání písmen běhů textu (`a:rPr spc`, setiny bodu) podle jejich textu.
 * Canva dává nadpisům záporné prostrkání; pptx-preview ho nečte, nadpis vyšel
 * širší než v PowerPointu a dlouhé slovo se rozlomilo („Kybernetick/é“).
 */
function prostrkaniBehu(xml: string): Map<string, number> {
  const mapa = new Map<string, number>();
  for (const m of xml.matchAll(/<a:r>([\s\S]*?)<\/a:r>/g)) {
    const spc = Number(m[1].match(/<a:rPr\b[^>]*\bspc="(-?\d+)"/)?.[1]);
    const text = m[1].match(/<a:t[^>]*>([\s\S]*?)<\/a:t>/)?.[1];
    if (spc && text) mapa.set(odescapuj(text), spc / 100);
  }
  return mapa;
}

/** Text snímků, poznámky, prostrkání a poměr stran snímku (výška / šířka). */
async function readPptxData(
  data: ArrayBuffer,
): Promise<{ slides: Slide[]; ratio: number; prostrkani: Map<string, number>[] }> {
  await nactiKnihovnu("jszip");
  const JSZip = (window as unknown as { JSZip?: JsZipGlobal }).JSZip;
  if (!JSZip) throw new Error("JSZip se nenačetlo");
  const zip = await JSZip.loadAsync(data);

  const paths = Object.keys(zip.files)
    .filter((p) => /^ppt\/slides\/slide\d+\.xml$/.test(p))
    .sort((a, b) => slideNo(a) - slideNo(b));

  const slides: Slide[] = [];
  const prostrkani: Map<string, number>[] = [];
  for (const path of paths) {
    const no = slideNo(path);
    const xml = (await zip.file(path)!.async("string")) ?? "";
    const lines = textLines(xml);
    prostrkani.push(prostrkaniBehu(xml));

    // Poznámky přiřazujeme podle vztahu snímku, ne podle čísla – u ručně
    // přeskládaných prezentací notesSlideN neodpovídá slideN.
    let notes: string[] = [];
    const rels = zip.file(`ppt/slides/_rels/slide${no}.xml.rels`);
    const target = rels
      ? (await rels.async("string")).match(/Target="[^"]*(notesSlide\d+\.xml)"/)?.[1]
      : undefined;
    const notesFile = target ? zip.file(`ppt/notesSlides/${target}`) : null;
    if (notesFile) {
      // Poslední řádek poznámek bývá jen číslo snímku – zahodíme ho.
      notes = textLines(await notesFile.async("string")).filter((l) => !/^\d+$/.test(l));
    }

    slides.push({ no, title: lines[0] ?? "", body: lines.slice(1), notes });
  }

  let ratio = 9 / 16;
  const pres = zip.file("ppt/presentation.xml");
  const sz = pres ? (await pres.async("string")).match(/<p:sldSz cx="(\d+)" cy="(\d+)"/) : null;
  if (sz && Number(sz[1]) > 0) ratio = Number(sz[2]) / Number(sz[1]);
  return { slides, ratio, prostrkani };
}

const NS_A = "http://schemas.openxmlformats.org/drawingml/2006/main";

const NS_P = "http://schemas.openxmlformats.org/presentationml/2006/main";

/**
 * Rozbalí skupiny tvarů (`p:grpSp`) na samostatné tvary s přepočtenými
 * souřadnicemi. pptx-preview souřadnice uvnitř skupiny přepočítává špatně:
 * v prezentaci Internet a bezpečnost 2 (snímek 2) vyšel z tenké čáry obdélník
 * 347 980 px široký a přikryl půl snímku (9. 12. 2026). Vzhled se nemění,
 * skupina jen určuje, kam se vnitřní souřadnice promítnou. Otočené nebo
 * převrácené skupiny necháváme být.
 */
export function rozbalSkupiny(doc: Document): boolean {
  const xfrmTvaru = (el: Element): Element | undefined => {
    const pr = Array.from(el.children).find((c) => c.localName === "spPr" || c.localName === "xfrm");
    if (!pr) return undefined;
    return pr.localName === "xfrm" ? pr : Array.from(pr.children).find((c) => c.localName === "xfrm");
  };
  const cislo = (el: Element | undefined, at: string) => Number(el?.getAttribute(at) ?? NaN);
  const dite = (el: Element | undefined, jmeno: string) =>
    el ? Array.from(el.children).find((c) => c.localName === jmeno) : undefined;
  let zmena = false;
  // nejvnitřnější skupiny první, ať vnější už vidí rozbalené tvary
  const skupiny = Array.from(doc.getElementsByTagNameNS(NS_P, "grpSp")).reverse();
  for (const g of skupiny) {
    const grpSpPr = dite(g, "grpSpPr");
    const x = dite(grpSpPr, "xfrm");
    if (!x || !g.parentNode) continue;
    if ((x.getAttribute("rot") ?? "0") !== "0") continue;
    if (x.getAttribute("flipH") === "1" || x.getAttribute("flipH") === "true") continue;
    if (x.getAttribute("flipV") === "1" || x.getAttribute("flipV") === "true") continue;
    const off = dite(x, "off"), ext = dite(x, "ext"), chOff = dite(x, "chOff"), chExt = dite(x, "chExt");
    const gx = cislo(off, "x"), gy = cislo(off, "y"), gw = cislo(ext, "cx"), gh = cislo(ext, "cy");
    const cx0 = cislo(chOff, "x"), cy0 = cislo(chOff, "y"), cw = cislo(chExt, "cx"), ch = cislo(chExt, "cy");
    if (![gx, gy, gw, gh, cx0, cy0, cw, ch].every(Number.isFinite) || cw <= 0 || ch <= 0) continue;
    const sx = gw / cw, sy = gh / ch;
    const deti = Array.from(g.children).filter((c) => c.localName !== "nvGrpSpPr" && c.localName !== "grpSpPr");
    // tvar bez souřadnic by po rozbalení skončil jinde – takovou skupinu nech
    if (deti.some((d) => d.localName !== "grpSp" && !dite(xfrmTvaru(d), "off"))) continue;
    for (const d of deti) {
      const dx = d.localName === "grpSp" ? dite(dite(d, "grpSpPr"), "xfrm") : xfrmTvaru(d);
      const dOff = dite(dx, "off"), dExt = dite(dx, "ext");
      if (dOff) {
        dOff.setAttribute("x", String(Math.round(gx + (cislo(dOff, "x") - cx0) * sx)));
        dOff.setAttribute("y", String(Math.round(gy + (cislo(dOff, "y") - cy0) * sy)));
      }
      if (dExt) {
        dExt.setAttribute("cx", String(Math.round(cislo(dExt, "cx") * sx)));
        dExt.setAttribute("cy", String(Math.round(cislo(dExt, "cy") * sy)));
      }
      // Vnořená (otočená) skupina zůstala: mění se jen její off/ext, vnitřní
      // souřadnice (chOff/chExt) se přes ně promítnou samy.
      g.parentNode.insertBefore(d, g);
    }
    g.parentNode.removeChild(g);
    zmena = true;
  }
  return zmena;
}

/**
 * Přepíše výchozí formát odstavce (`a:pPr/a:defRPr`) do každého běhu textu
 * (`a:r/a:rPr`). Prezentace z jiných nástrojů (např. Internet a bezpečnost)
 * mají velikost, tučnost i barvu písma jen tam – pptx-preview to nečte a nadpis
 * pak vyšel drobný a netučný. Pro PowerPoint je to totéž, jen zapsané v běhu.
 */
async function normalizePptx(data: ArrayBuffer): Promise<{ data: ArrayBuffer; bodoveRadkovani: boolean }> {
  await nactiKnihovnu("jszip");
  const JSZip = (window as unknown as { JSZip?: JsZipGlobal }).JSZip;
  if (!JSZip) throw new Error("JSZip se nenačetlo");
  const zip = await JSZip.loadAsync(data);
  const parts = Object.keys(zip.files).filter((p) => /^ppt\/slides\/slide\d+\.xml$/.test(p));
  let changed = false;
  let bodoveRadkovani = false;
  for (const path of parts) {
    const xml = await zip.file(path)!.async("string");
    if (!xml.includes("defRPr") && !xml.includes("spcPts") && !xml.includes("spAutoFit") && !xml.includes("grpSp>")) continue;
    const doc = new DOMParser().parseFromString(xml, "application/xml");
    if (doc.getElementsByTagName("parsererror").length) continue;
    let touched = false;
    if (rozbalSkupiny(doc)) touched = true;
    // Prohlížeč kreslí text o 1–2 % širší než PowerPoint. Canva dělá textová
    // pole přesně na šířku textu (`a:spAutoFit`), takže se v náhledu nadpis,
    // který v PowerPointu vyjde na řádek, zalomil („ZAČN/I“). Poli přidáme 3 %.
    for (const fit of Array.from(doc.getElementsByTagNameNS(NS_A, "spAutoFit"))) {
      const sp = fit.parentElement?.parentElement?.parentElement;
      const xfrm = sp && Array.from(sp.getElementsByTagNameNS(NS_A, "xfrm"))[0];
      const off = xfrm && Array.from(xfrm.children).find((c) => c.localName === "off");
      const ext = xfrm && Array.from(xfrm.children).find((c) => c.localName === "ext");
      const cx = Number(ext?.getAttribute("cx"));
      if (!off || !ext || !(cx > 0)) continue;
      const navic = Math.round(cx * 0.03);
      const algn = sp.getElementsByTagNameNS(NS_A, "pPr")[0]?.getAttribute("algn");
      const posun = algn === "ctr" ? navic / 2 : algn === "r" ? navic : 0;
      ext.setAttribute("cx", String(cx + navic));
      if (posun) off.setAttribute("x", String(Math.round(Number(off.getAttribute("x")) - posun)));
      touched = true;
    }
    for (const p of Array.from(doc.getElementsByTagNameNS(NS_A, "p"))) {
      const pPr = Array.from(p.children).find((c) => c.localName === "pPr");
      // Řádkování v bodech (`a:lnSpc/a:spcPts`, píše ho Canva) knihovna nezná
      // a dá řádku výšku 1,0 – vysoký nadpis pak přetekl do textu pod ním.
      // Převedeme ho na násobek velikosti písma (`spcPct`), ten knihovna čte.
      const lnSpc = pPr && Array.from(pPr.children).find((c) => c.localName === "lnSpc");
      const pts = lnSpc && Array.from(lnSpc.children).find((c) => c.localName === "spcPts");
      if (lnSpc && pts) {
        const prvni = Array.from(p.getElementsByTagNameNS(NS_A, "rPr"))[0];
        const sz = Number(prvni?.getAttribute("sz"));
        const val = Number(pts.getAttribute("val"));
        if (sz > 0 && val > 0) {
          const pct = doc.createElementNS(NS_A, "a:spcPct");
          pct.setAttribute("val", String(Math.round((val / sz) * 100000)));
          lnSpc.replaceChild(pct, pts);
          touched = true;
          bodoveRadkovani = true;
        }
      }
      const def = pPr && Array.from(pPr.children).find((c) => c.localName === "defRPr");
      if (!def) continue;
      for (const r of Array.from(p.children).filter((c) => c.localName === "r" || c.localName === "fld")) {
        let rPr = Array.from(r.children).find((c) => c.localName === "rPr");
        if (!rPr) {
          rPr = doc.createElementNS(NS_A, "a:rPr");
          r.insertBefore(rPr, r.firstChild);
        }
        for (const at of Array.from(def.attributes)) {
          if (!rPr.hasAttribute(at.name)) rPr.setAttribute(at.name, at.value);
        }
        const ma = new Set(Array.from(rPr.children).map((c) => c.localName));
        for (const c of Array.from(def.children)) {
          if (!ma.has(c.localName)) rPr.appendChild(c.cloneNode(true));
        }
        touched = true;
      }
    }
    if (touched) {
      zip.file(path, new XMLSerializer().serializeToString(doc));
      changed = true;
    }
  }
  return { data: changed ? await zip.generateAsync({ type: "arraybuffer" }) : data, bodoveRadkovani };
}

/**
 * Načte do stránky písma vložená v prezentaci (`p:embeddedFontLst`), aby
 * náhled vypadal jako v PowerPointu. Canva je ukládá jako EOT
 * (`ppt/fonts/*.fntdata`): hlavička + čisté TrueType data. Komprimované
 * (MTX) písmo přeskočíme, zašifrované (XOR 0x50) rozšifrujeme.
 * Bez toho prohlížeč písmo neznal a kreslil patkové Times.
 */
async function nactiVlozenaPisma(data: ArrayBuffer): Promise<void> {
  if (typeof FontFace === "undefined") return;
  await nactiKnihovnu("jszip");
  const JSZip = (window as unknown as { JSZip?: JsZipGlobal }).JSZip;
  if (!JSZip) return;
  const zip = await JSZip.loadAsync(data);
  const pres = await zip.file("ppt/presentation.xml")?.async("string");
  const rels = await zip.file("ppt/_rels/presentation.xml.rels")?.async("string");
  if (!pres || !rels || !pres.includes("embeddedFont")) return;
  type JsZipBin = { async(type: "arraybuffer"): Promise<ArrayBuffer> };
  const ulohy: Promise<unknown>[] = [];
  for (const m of pres.matchAll(/<p:embeddedFont>([\s\S]*?)<\/p:embeddedFont>/g)) {
    const typeface = m[1].match(/typeface="([^"]+)"/)?.[1];
    if (!typeface) continue;
    const jmeno = typeface.replace(/&amp;/g, "&");
    for (const [, styl, rid] of m[1].matchAll(/<p:(regular|bold|italic|boldItalic) r:id="([^"]+)"/g)) {
      const cil = rels.match(new RegExp(`Id="${rid}"[^>]*Target="([^"]+)"`))?.[1]
        ?? rels.match(new RegExp(`Target="([^"]+)"[^>]*Id="${rid}"`))?.[1];
      const soubor = cil && (zip.file(`ppt/${cil.replace(/^\/?ppt\//, "")}`) as unknown as JsZipBin | null);
      if (!soubor) continue;
      ulohy.push(
        soubor.async("arraybuffer").then(async (buf) => {
          const v = new DataView(buf);
          if (buf.byteLength < 82) return;
          const eotSize = v.getUint32(0, true);
          const fontSize = v.getUint32(4, true);
          const flags = v.getUint32(12, true);
          const jeEot = eotSize === buf.byteLength && v.getUint16(34, true) === 0x504c;
          let ttf: Uint8Array;
          if (jeEot) {
            if (flags & 0x4) return; // MTX komprese neumíme
            ttf = new Uint8Array(buf.slice(eotSize - fontSize));
            if (flags & 0x10000000) ttf = ttf.map((b) => b ^ 0x50);
          } else {
            ttf = new Uint8Array(buf); // obyčejné TTF/OTF
          }
          const tucne = styl === "bold" || styl === "boldItalic";
          const kurziva = styl === "italic" || styl === "boldItalic";
          const ff = new FontFace(jmeno, ttf.buffer as ArrayBuffer, {
            weight: tucne ? "700" : "400",
            style: kurziva ? "italic" : "normal",
          });
          document.fonts.add(await ff.load());
        }).catch(() => {}),
      );
    }
  }
  await Promise.all(ulohy);
}

/**
 * Vykreslí snímky do `container` a pod každý přidá poznámky pro vyučujícího.
 * Vrací úklid (odebrání vykreslených snímků).
 */
export async function renderPptx(
  url: string,
  container: HTMLElement,
  notesLabel: string,
  signal?: AbortSignal,
): Promise<() => void> {
  const res = await fetch(url, { signal });
  if (!res.ok) throw new Error(`Soubor se nepodařilo stáhnout (${res.status})`);
  const data = await res.arrayBuffer();
  const [{ slides, ratio, prostrkani }] = await Promise.all([
    readPptxData(data.slice(0)),
    nactiKnihovnu("pptx"),
    nactiVlozenaPisma(data.slice(0)).catch(() => {}),
  ]);
  const g = (window as unknown as { pptxPreview?: PptxGlobal }).pptxPreview;
  if (!g) throw new Error("pptx-preview se nenačetlo");

  const width = Math.max(280, Math.min(container.clientWidth - 24, 960));
  const host = document.createElement("div");
  // Snímky bez vlastního písma by jinak dostaly výchozí patkové písmo prohlížeče.
  host.style.fontFamily = 'Calibri, "Segoe UI", Arial, sans-serif';
  container.appendChild(host);
  const upravena = await normalizePptx(data.slice(0));
  await g.init(host, { width, height: Math.round(width * ratio) }).preview(upravena.data);

  const wrapper = host.querySelector<HTMLElement>(".pptx-preview-wrapper");
  if (!wrapper || !wrapper.querySelector(".pptx-preview-slide-wrapper")) {
    host.remove();
    throw new Error("Prezentace se nevykreslila");
  }
  // Rolování obstará okno náhledu, ne knihovna (ta by měla vlastní posuvník).
  wrapper.style.height = "auto";
  wrapper.style.overflow = "visible";
  wrapper.style.background = "transparent";

  // Písmo, které v souboru vložené není a prohlížeč ho nezná, by spadlo na
  // patkové Times. Doplníme bezpatkovou zálohu (30. 11. 2026, prezentace z Canvy).
  wrapper.querySelectorAll<HTMLElement>("[style*='font-family']").forEach((el) => {
    const f = el.style.fontFamily;
    if (f && !/sans-serif|serif|monospace/.test(f)) {
      el.style.fontFamily = `${f}, Calibri, "Segoe UI", Arial, sans-serif`;
    }
  });

  // Knihovna dává každému odstavci horní okraj 0,2 velikosti písma (náhrada za
  // výšku řádku 1,2 v PowerPointu). U řádkování v bodech (Canva) je ale rozestup
  // řádků už celý v line-height, okraj je navíc: obří nadpis o dvou odstavcích
  // pak sjel o ~60 bodů do podtitulu (Canva kurz h1, 9. 12. 2026). V takových
  // souborech okraj odstavců zrušíme; mezery před/za odstavcem (padding) zůstávají.
  if (upravena.bodoveRadkovani) {
    wrapper.querySelectorAll<HTMLElement>(".pptx-preview-slide-wrapper div > p").forEach((p) => {
      const odstavec = p.parentElement;
      if (odstavec && odstavec.firstElementChild === p && odstavec.style.marginTop) odstavec.style.marginTop = "0px";
    });
  }

  wrapper.querySelectorAll<HTMLElement>(".pptx-preview-slide-wrapper").forEach((el, i) => {
    // Snímek se kreslí v bodech (1 pt = 1 px před zmenšením), proto px.
    const mapa = prostrkani[i];
    if (mapa?.size) {
      el.querySelectorAll<HTMLElement>("span").forEach((s) => {
        if (s.children.length) return;
        const v = mapa.get(s.textContent ?? "");
        if (v) s.style.letterSpacing = `${v}px`;
      });
    }
    el.style.boxShadow = "0 1px 4px rgba(0,0,0,.25)";
    const notes = slides[i]?.notes ?? [];
    if (!notes.length) return;
    const det = document.createElement("details");
    det.style.cssText = `width:${width}px;margin:-4px auto 14px;font:14px/1.5 system-ui,sans-serif;color:inherit`;
    const sum = document.createElement("summary");
    sum.textContent = notesLabel;
    sum.style.cssText = "cursor:pointer;font-size:12px;opacity:.8";
    det.appendChild(sum);
    for (const line of notes) {
      const p = document.createElement("p");
      p.textContent = line;
      p.style.cssText = "margin:4px 0 0;padding-left:10px;border-left:2px solid rgba(127,127,127,.4)";
      det.appendChild(p);
    }
    el.insertAdjacentElement("afterend", det);
  });
  return () => host.remove();
}
