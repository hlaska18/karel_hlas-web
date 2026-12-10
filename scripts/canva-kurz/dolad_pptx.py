"""Doladi PPTX z Canvy pro PowerPoint: pevne mezery, textova pole s rezervou, prechody.
pouziti: dolad_pptx.py vstup.pptx vystup.pptx (potrebuje lxml a Pillow)
Vstup ma byt export z Canvy (se zmensenymi obrazky), ne uz doladeny soubor –
podruhe by se viceradkova pole rozsirila znovu."""
import zipfile,re,struct,io,sys,importlib.util,pathlib
from lxml import etree
from PIL import ImageFont
# Pevne mezery za jednopismennymi predlozkami (Canva je pri exportu ztraci).
# Stejne pravidlo jako scripts/pevne-mezery.py, doplnuji se pred merenim,
# aby se s nimi pocitalo pri zalamovani.
_spec=importlib.util.spec_from_file_location('pevne_mezery',pathlib.Path(__file__).resolve().parent.parent/'pevne-mezery.py')
_pm=importlib.util.module_from_spec(_spec); _spec.loader.exec_module(_pm)
TEXT_UZEL=re.compile(r'(<a:t[^>]*>)([^<]*)(</a:t>)')
def mezery(xml):
    return TEXT_UZEL.sub(lambda m:m.group(1)+_pm.nahrad(m.group(2))[0]+m.group(3),xml)
A='http://schemas.openxmlformats.org/drawingml/2006/main'; P='http://schemas.openxmlformats.org/presentationml/2006/main'
ns={'a':A,'p':P}
def fonty(z):
    pres=z.read('ppt/presentation.xml').decode(); rels=z.read('ppt/_rels/presentation.xml.rels').decode(); out={}
    for m in re.finditer(r'<p:embeddedFont>(.*?)</p:embeddedFont>',pres):
        name=re.search(r'typeface="([^"]+)"',m.group(1)).group(1); rid=re.search(r'r:id="([^"]+)"',m.group(1)).group(1)
        tgt=(re.search(rf'Id="{rid}"[^>]*Target="([^"]+)"',rels) or re.search(rf'Target="([^"]+)"[^>]*Id="{rid}"',rels)).group(1)
        b=z.read('ppt/'+tgt.lstrip('/').replace('ppt/',''))
        eot,fs=struct.unpack('<II',b[:8]); fl=struct.unpack('<I',b[12:16])[0]
        t=bytearray(b[eot-fs:])
        if fl&0x10000000: t=bytearray(x^0x50 for x in t)
        out[name]=bytes(t)
    return out
cache={}
def font(F,n,sz):
    k=(n,sz)
    if k not in cache: cache[k]=ImageFont.truetype(io.BytesIO(F[n]),max(1,int(sz*10)))
    return cache[k]
def radky(tk,W,k):
    # Slovo delsi nez pole se tu nedeli: Canva ho (s kerningem) vykresli na radek.
    # Rozdelene slovo je chyba, kterou resi dlouha_slova(), ne stav k zachovani.
    n=1; cur=0
    for w,sp in tk:
        if sp is None: n+=1; cur=0; continue
        w*=k
        if cur==0: cur=w
        elif cur+sp*k+w<=W: cur+=sp*k+w
        else: n+=1; cur=w
    return n
def dlouha_slova(tks,W,bp,ext,off,algn,vypln,rot,log,popis):
    """PowerPoint (i nahled) slovo sirsi nez pole rozdeli: z "a dvoufaktorove" (pevna
    mezera) zbylo "e" na dalsim radku pres "overeni" (IaB 2, 9. 12. 2026). Slovo musi mit
    aspon 3 % rezervy. Je-li v kazdem odstavci jen jedno slovo, staci wrap="none";
    jinak se pole rozsiri (ne u vyplnenych a otocenych tvaru). Vraci novou sirku W."""
    nejdelsi=max((w for t in tks for w,sp in t if sp is not None),default=0)
    if nejdelsi*1.03<=W or bp.get('wrap')=='none': return W
    jednoslovne=all(len(t)==1 for t in tks)
    if jednoslovne:
        bp.set('wrap','none'); log.append(f'{popis} DLOUHE SLOVO -> wrap none'); return W
    # otocene pole na stred jde rozsirit: stred, kolem ktereho se otaci, zustane;
    # u mirne natoceneho (do 10°) se text posune jen o zlomek bodu
    if vypln or (abs(rot)>600000 and algn!='ctr'):
        log.append(f'{popis} POZOR dlouhe slovo ve vyplnenem/otocenem poli, nezvetseno'); return W
    cx=int(ext.get('cx')); d=round((nejdelsi*1.04-W)*12700)
    ext.set('cx',str(cx+d))
    if algn=='ctr': off.set('x',str(int(off.get('x'))-d//2))
    elif algn=='r': off.set('x',str(int(off.get('x'))-d))
    log.append(f'{popis} DLOUHE SLOVO pole +{d/12700:.0f} pt')
    return nejdelsi*1.04
def vyska_radku(p):
    v=p.find('a:pPr/a:lnSpc/a:spcPts',ns)
    if v is not None: return int(v.get('val'))/100
    sz=max(int(r.get('sz'))/100 for r in p.findall('a:r/a:rPr',ns) if r.get('sz'))
    v=p.find('a:pPr/a:lnSpc/a:spcPct',ns)
    return sz*1.2*(int(v.get('val'))/100000 if v is not None else 1)
def vyska_sedi(tks,ps,W,H,bp,ext,off,algn,vypln,rot,log,popis):
    """Canva dela pole presne na vysku textu. Kdyz text o 3 % sirsi (tak ho kresli
    PowerPoint) prida radek, prepadne pres dalsi text: nadradek "Hodina 2 / 10 · ..."
    vyplnoval sirku na bod, G6 s1 chybelo 0,5 % do tri radku (10. 12. 2026).
    Cilem je vyska pole od Canvy, ne pocet radku namereny tady (ten uz muze byt preteceny).
    Jednoradkove odstavce dostanou wrap="none", jinak se pole rozsiri nejvys o 10 %."""
    lh=[vyska_radku(p) for p in ps]
    vys=lambda Wx,k: sum(radky(t,Wx,k)*l for t,l in zip(tks,lh))
    mez=H+0.5*min(lh)  # radek navic je vic nez pul radku pres vysku pole
    if vys(W,1.03)<=mez: return W
    if sum(lh)>=H*0.92:
        bp.set('wrap','none'); log.append(f'{popis} RADEK NAVIC -> wrap none'); return W
    if vypln or (abs(rot)>600000 and algn!='ctr'):
        log.append(f'{popis} POZOR radek navic ve vyplnenem/otocenem poli, nezvetseno'); return W
    for k in [1+x/1000 for x in range(5,105,5)]:
        if vys(W*k,1.03)<=mez: break
    else:
        log.append(f'{popis} POZOR radek navic, nestaci ani +10 % sirky – opravit v Canve'); return W
    # Rozsirene pole nesmi naopak radek ubrat: nadpis IaB 9 "Soukromi, / GDPR a / autorska prava"
    # je v Canve zalomeny jinak, nez dava mereni, a sirsi pole z nej udelalo dva radky.
    # Takove pole se zalomi rucne (a:br v miste zlomu z Canvy) – skript ho jen nahlasi.
    if vys(W*k,1.0)<H-0.5*min(lh):
        log.append(f'{popis} POZOR zalomeni nejednoznacne, zalomit rucne podle Canvy'); return W
    cx=int(ext.get('cx')); d=round(W*(k-1)*12700)
    ext.set('cx',str(cx+d))
    if algn=='ctr': off.set('x',str(int(off.get('x'))-d//2))
    elif algn=='r': off.set('x',str(int(off.get('x'))-d))
    log.append(f'{popis} RADEK NAVIC pole +{d/12700:.0f} pt ({100*(k-1):.1f} %)')
    return W*k
def tokeny(p,F):
    toks=[]; prev_space=0; glue=False
    for r in p:
        if r.tag=='{%s}br'%A:  # zalomeni radku (Shift+Enter) = token (0, None)
            toks.append((0,None)); prev_space=0; glue=False; continue
        if r.tag!='{%s}r'%A: continue
        rPr=r.find('a:rPr',ns); t=(r.findtext('a:t',namespaces=ns) or '')
        lat=rPr.find('a:latin',ns) if rPr is not None else None
        if lat is None or lat.get('typeface') not in F or rPr.get('sz') is None: return None
        sz=int(rPr.get('sz'))/100; spc=int(rPr.get('spc') or 0)/100; f=font(F,lat.get('typeface'),sz)
        for part in re.split(r'([ \t\r\n]+)',t):  # pevna mezera slova nerozdeluje
            if not part: continue
            # Vlozena pisma z Canvy jsou podmnozina bez pevne mezery – meri se jako obycejna.
            L=f.getlength(part.replace(' ',' '))/10+spc*len(part)
            if part.isspace(): prev_space=L; glue=False
            elif glue and toks: toks[-1]=(toks[-1][0]+L,toks[-1][1])
            else: toks.append((L,prev_space)); prev_space=0; glue=True
    return toks
def kriticke(tk,W,a):
    k=1.0
    while k<1.2 and radky(tk,W,k)==a: k+=0.0025
    return k
PRECHOD='<p:transition xmlns:p="%s" spd="med"><p:fade/></p:transition>'%P
def zpracuj(src,dst,log,jen_slova=False):
    zin=zipfile.ZipFile(src); F=fonty(zin); cache.clear()
    zout=zipfile.ZipFile(dst,'w',zipfile.ZIP_DEFLATED)
    for item in zin.infolist():
        data=zin.read(item.filename)
        if re.match(r'ppt/(slides|notesSlides)/\w+\d+\.xml$',item.filename):
            data=mezery(data.decode('utf8')).encode('utf8')
        m=re.match(r'ppt/slides/slide(\d+)\.xml$',item.filename)
        if m:
            si=int(m.group(1)); root=etree.fromstring(data)
            for sp in root.iter('{%s}sp'%P):
                body=sp.find('p:txBody',ns)
                if body is None: continue
                bp=body.find('a:bodyPr',ns); xfrm=sp.find('p:spPr/a:xfrm',ns)
                if bp is None or xfrm is None or bp.get('wrap')=='none': continue
                ps=[p for p in body.findall('a:p',ns) if p.findall('a:r',ns)]
                if not ps: continue
                text=' | '.join(''.join(p.itertext()) for p in ps)[:70]
                off=xfrm.find('a:off',ns); ext=xfrm.find('a:ext',ns); cx=int(ext.get('cx'))
                W=(cx-int(bp.get('lIns',91440))-int(bp.get('rIns',91440)))/12700
                spPr=sp.find('p:spPr',ns)
                vypln=any(spPr.find(t,ns) is not None for t in ('a:solidFill','a:blipFill','a:gradFill')) or spPr.find('a:ln/a:solidFill',ns) is not None
                rot=int(xfrm.get('rot') or 0)
                tks=[tokeny(p,F) for p in ps]
                if any(t is None for t in tks): log.append(f's{si} NEZMERENO "{text}"'); continue
                algn0=(ps[0].find('a:pPr',ns).get('algn') if ps[0].find('a:pPr',ns) is not None else None)
                W=dlouha_slova(tks,W,bp,ext,off,algn0,vypln,rot,log,f's{si} "{text}"')
                if bp.get('wrap')=='none': continue
                H=(int(ext.get('cy'))-int(bp.get('tIns',45720))-int(bp.get('bIns',45720)))/12700
                W=vyska_sedi(tks,ps,W,H,bp,ext,off,algn0,vypln,rot,log,f's{si} "{text}"')
                if bp.get('wrap')=='none': continue
                cx=int(ext.get('cx'))
                if jen_slova: continue
                pocty=[radky(t,W,1.0) for t in tks]
                if all(n==1 for n in pocty):
                    navic=0.06; bp.set('wrap','none')
                else:
                    navic=0.0
                    for w in [x/1000 for x in range(60,0,-5)]:
                        if all(radky(t,W*(1+w),1.0)==n for t,n in zip(tks,pocty)): navic=w; break
                if (vypln or rot) and navic:
                    if bp.get('wrap')=='none': navic=0  # wrap none staci, pole nezvetsuj
                    else: log.append(f's{si} POZOR vypln/rotace, nezvetseno "{text}"'); navic=0
                if navic:
                    d=round(cx*navic); algn=(ps[0].find('a:pPr',ns).get('algn') if ps[0].find('a:pPr',ns) is not None else None)
                    ext.set('cx',str(cx+d))
                    if algn=='ctr': off.set('x',str(int(off.get('x'))-d//2))
                    elif algn=='r': off.set('x',str(int(off.get('x'))-d))
                if bp.get('wrap')!='none':
                    W2=W*(1+navic); rez=min(kriticke(t,W2,n) for t,n in zip(tks,pocty))
                    if rez<1.03: log.append(f's{si} MALA REZERVA {100*(rez-1):.1f} % "{text}"')
            data=etree.tostring(root,xml_declaration=True,encoding='UTF-8',standalone=True)
            if b'<p:transition' not in data:
                data=data.replace(b'</p:clrMapOvr>',b'</p:clrMapOvr>'+PRECHOD.replace(' xmlns:p="%s"'%P,'').encode(),1)
        zout.writestr(item,data)
    zout.close()
if __name__=='__main__':
    # --jen-slova: jen kontrola dlouhych slov a radku navic, jde pustit i na uz doladeny soubor z banky
    js='--jen-slova' in sys.argv; a=[x for x in sys.argv[1:] if x!='--jen-slova']
    log=[]; zpracuj(a[0],a[1],log,js); print('\n'.join(log) or 'ok')
