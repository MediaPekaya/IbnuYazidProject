import sys, zipfile, re, shutil
from lxml import etree
NS = {'p':'http://schemas.openxmlformats.org/presentationml/2006/main','a':'http://schemas.openxmlformats.org/drawingml/2006/main'}
src, dst = sys.argv[1], sys.argv[2]
zin = zipfile.ZipFile(src); zout = zipfile.ZipFile(dst, 'w', zipfile.ZIP_DEFLATED)
def effect(ids, spid, delay, iterate, first, dur=600):
    n = lambda: str(next(ids))
    it = f'<p:iterate type="{iterate}"><p:tmPct val="{4000 if iterate=="lt" else 9000}"/></p:iterate>' if iterate else ''
    return (f'<p:par><p:cTn id="{n()}" presetID="10" presetClass="entr" presetSubtype="0" fill="hold" grpId="0" nodeType="{"afterEffect" if first else "withEffect"}">'
            f'<p:stCondLst><p:cond delay="{delay}"/></p:stCondLst>{it}<p:childTnLst>'
            f'<p:set><p:cBhvr><p:cTn id="{n()}" dur="1" fill="hold"><p:stCondLst><p:cond delay="0"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="{spid}"/></p:tgtEl><p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="visible"/></p:to></p:set>'
            f'<p:animEffect transition="in" filter="fade"><p:cBhvr><p:cTn id="{n()}" dur="{dur}"/><p:tgtEl><p:spTgt spid="{spid}"/></p:tgtEl></p:cBhvr></p:animEffect>'
            f'</p:childTnLst></p:cTn></p:par>')
count = 0
for item in zin.infolist():
    data = zin.read(item.filename)
    if re.match(r'ppt/slides/slide\d+\.xml$', item.filename):
        root = etree.fromstring(data)
        tree = root.find('.//p:cSld/p:spTree', NS)
        shapes = []
        for el in tree:
            tag = etree.QName(el).localname
            if tag not in ('sp', 'pic', 'graphicFrame', 'cxnSp'): continue
            cnv = el.find('.//p:cNvPr', NS)
            if cnv is None: continue
            text = ''.join(el.itertext()).strip() if el.find('.//p:txBody', NS) is not None else ''
            is_title = el.find('.//p:nvPr/p:ph[@type="title"]', NS) is not None
            it = ('lt' if is_title else ('wd' if text else None))
            shapes.append((cnv.get('id'), it, bool(text)))
        if shapes:
            ids = iter(range(5, 100000))
            step = max(120, min(300, 3600 // len(shapes)))
            effs = ''.join(effect(ids, sid, i * step, it, i == 0) for i, (sid, it, _) in enumerate(shapes))
            bld = ''.join(f'<p:bldP spid="{sid}" grpId="0"{" animBg=\"1\"" if not it else ""}/>' for sid, it, hastext in shapes if hastext)
            timing = ('<p:timing xmlns:p="%s"><p:tnLst><p:par><p:cTn id="1" dur="indefinite" restart="never" nodeType="tmRoot"><p:childTnLst>'
                      '<p:seq concurrent="1" nextAc="seek"><p:cTn id="2" dur="indefinite" nodeType="mainSeq"><p:childTnLst>'
                      '<p:par><p:cTn id="3" fill="hold"><p:stCondLst><p:cond delay="indefinite"/><p:cond evt="onBegin" delay="0"><p:tn val="2"/></p:cond></p:stCondLst><p:childTnLst>'
                      '<p:par><p:cTn id="4" fill="hold"><p:stCondLst><p:cond delay="0"/></p:stCondLst><p:childTnLst>%s</p:childTnLst></p:cTn></p:par>'
                      '</p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn>'
                      '<p:prevCondLst><p:cond evt="onPrev" delay="0"><p:tgtEl><p:sldTgt/></p:tgtEl></p:cond></p:prevCondLst>'
                      '<p:nextCondLst><p:cond evt="onNext" delay="0"><p:tgtEl><p:sldTgt/></p:tgtEl></p:cond></p:nextCondLst></p:seq>'
                      '</p:childTnLst></p:cTn></p:par></p:tnLst>%s</p:timing>') % (NS['p'], effs, f'<p:bldLst>{bld}</p:bldLst>' if bld else '')
            trans = etree.fromstring('<p:transition xmlns:p="%s" spd="med"><p:fade/></p:transition>' % NS['p'])
            for old in root.findall('p:transition', NS) + root.findall('p:timing', NS): root.remove(old)
            ext = root.find('p:extLst', NS)
            pos = list(root).index(ext) if ext is not None else len(root)
            root.insert(pos, trans); root.insert(pos + 1, etree.fromstring(timing))
            data = etree.tostring(root, xml_declaration=True, encoding='UTF-8', standalone=True)
            count += 1
    zout.writestr(item, data)
zout.close(); print('animated slides:', count)
