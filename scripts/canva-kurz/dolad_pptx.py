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
    n=1; cur=0
    for w,sp in tk:
        w*=k
        if cur==0: cur=w
        elif cur+sp*k+w<=W: cur+=sp*k+w
        else: n+=1; cur=w
        while cur>W and w>W: n+=1; cur-=W; w-=W
    return n
def tokeny(p,F):
    toks=[]; prev_space=0; glue=False
    for r in p.findall('a:r',ns):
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
def zpracuj(src,dst,log):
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
    log=[]; zpracuj(sys.argv[1],sys.argv[2],log); print('\n'.join(log) or 'ok')
