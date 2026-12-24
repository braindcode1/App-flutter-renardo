"""Le grand livre des cartes de Riko, à lire et à découper : python3 tool/carnets/livre.py <dossier> [essai]
<dossier> contient cartes/ et familles-*.json (tool/carnets/cartes_test.dart), et figma/pages/*.jpg : les couvertures et les pages
de règles, composées dans Figma et exportées à 1240 × 1754. Les cartes ont la taille mondiale des cartes à collectionner
(63 × 88 mm, coins de 3 mm), 9 par feuille A4 ; le vrai dos de chaque carte est derrière elle (retournement sur le bord long).
Un PDF par élément et le livre complet. Ils ne vont ni dans Git ni en ligne : c'est le cadeau de fin de jeu."""
import json, subprocess, sys
from concurrent.futures import ProcessPoolExecutor
from html import escape
from pathlib import Path

from PIL import Image

R = Path(__file__).resolve().parents[2]
D = Path(sys.argv[1]).resolve()
ESSAI = 'essai' in sys.argv
T = D / 'livre-tmp'; T.mkdir(exist_ok=True)
FIGMA = D / 'figma/pages'
lire = lambda f: json.loads((R / 'assets/data' / f).read_text())
h = lambda s: escape(s).replace(' :', '\u00a0:').replace(' !', '\u00a0!').replace(' ?', '\u00a0?')
ia = lire('ia-enfants.json')
familles = sorted({x['num']: x for f in D.glob('familles-*.json') for x in json.loads(f.read_text())}.values(), key=lambda x: x['num'])
assert len(familles) == len(ia['activites']), 'il manque des familles'
lecons = {a['num']: a for a in ia['activites']}
matieres = [m for m in ia['matieres'] if any(f['matiere'] == m['id'] for f in familles)]
ELEMENTS = {'eau': ("L'Eau", '#1492C8', '#07365C', '#9BE8FF'), 'feu': ('Le Feu', '#E8481C', '#5C1206', '#FFC55A'), 'air': ("L'Air", '#35A79C', '#0B4540', '#D8FFF4'),
            'ether': ("L'Éther", '#8A5BE0', '#2B1660', '#E6D6FF'), 'terre': ('La Terre', '#3F9A3A', '#173F16', '#F2E27A')}
OR = ('', '#C98A00', '#101A3C', '#FFE28A')


def reduire(nom):
    """La carte à 150 points par pouce : 63 mm = 372 points."""
    d = T / f'{nom}.jpg'
    if not d.exists(): Image.open(D / 'cartes' / f'{nom}.jpg').convert('RGB').resize((372, 520), Image.LANCZOS).save(d, quality=56, optimize=True, progressive=True)


def voile(nom):
    """Un fond très clair, tiré d'une page de Figma : l'encre reste pour les cartes."""
    d = T / f'fond-{nom}.jpg'
    if not d.exists():
        i = Image.open(R / f'assets/cartes/ultra/{"fin-ciel" if nom == "or" else "ultra-" + nom}.webp').convert('RGB')
        l = min(i.width, i.height * 210 // 297); i = i.crop(((i.width - l) // 2, 0, (i.width + l) // 2, i.height)).resize((620, 877))
        Image.blend(i, Image.new('RGB', i.size, 'white'), .8).save(d, quality=74)


CSS = f"""
@font-face{{font-family:B;font-weight:800;src:url({R}/assets/fonts/Baloo2-800.ttf)}}@font-face{{font-family:B;font-weight:700;src:url({R}/assets/fonts/Baloo2-700.ttf)}}
@font-face{{font-family:N;font-weight:800;src:url({R}/assets/fonts/Nunito-800.ttf)}}
@page{{size:210mm 297mm;margin:0}}*{{box-sizing:border-box;margin:0;-webkit-print-color-adjust:exact}}body{{font:800 10pt/1.25 N;color:#23324A}}
.p{{width:210mm;height:297mm;position:relative;overflow:hidden;break-after:page;background:#fff center/cover}}.plein{{position:absolute;inset:0;width:100%;height:100%}}
.tete{{position:absolute;top:5mm;left:6.5mm;right:6.5mm;height:9mm;padding:0 5mm;display:flex;align-items:center;justify-content:space-between;color:#fff;font:800 13pt B;background:linear-gradient(90deg,var(--s),var(--c));border-radius:4.5mm;border:.6mm solid #E0A21B}}.tete .d{{color:var(--v);font-size:9.5pt}}
.g{{position:absolute;top:18mm;left:6.5mm;display:grid;grid-template-columns:repeat(3,63mm);grid-auto-rows:88mm;gap:2.5mm 4mm}}
.k{{position:relative;width:63mm;height:88mm;background:#fff}}.k img{{width:63mm;height:88mm;display:block;border-radius:3mm}}.dos .k,.rien{{background:none}}
.face .k:not(.rien)::after{{content:'';position:absolute;inset:0;border:.35mm dashed #23324A}}
.cis{{position:absolute;left:-3.2mm;top:-2.1mm;width:4mm;height:4mm;z-index:2;transform:rotate(90deg)}}
.pied{{position:absolute;left:0;right:0;bottom:2mm;text-align:center;font:700 8pt B;color:var(--s)}}
.lst{{position:absolute;left:12mm;right:12mm;top:46mm;display:grid;grid-auto-flow:column;column-gap:4mm;background:#fff;border:.8mm solid #E0A21B;border-radius:6mm;padding:4mm 5mm;font:800 var(--z) N}}
.lst div{{display:flex;gap:1.4mm;align-items:center;min-width:0;border-bottom:.2mm solid #0002}}.lst u{{text-decoration:none;line-height:1.02;max-height:2.1em;overflow:hidden}}.lst s{{flex:none;width:4.6mm;height:4.6mm;border:.4mm solid var(--c);border-radius:.8mm}}.lst b{{color:var(--c)}}
"""
def scene(*noms):
    """La première scène qui existe : un professeur (profs/<matiere>.jpg) ou des élèves (eleves/eleves-<sujet>.jpg) en action."""
    for n in noms:
        if (s := D / f'{n}.jpg').exists():
            d = T / (n.replace('/', '-') + '.jpg')
            if not d.exists(): Image.open(s).convert('RGB').resize((1000, 750), Image.LANCZOS).save(d, quality=68, optimize=True, progressive=True)
            return d.name
    return None


def tableau(src, haut, large, gauche=None):
    if not src: return ''
    g = (210 - large) / 2 if gauche is None else gauche
    return f'<img src="{src}" style="position:absolute;top:{haut}mm;left:{g}mm;width:{large}mm;height:{large * .75}mm;border-radius:7mm;border:1.2mm solid #E0A21B">'


ELEVES = dict(x.split(':') for x in ('maths:maths chimie:sciences emc:bravo argent:maths art:peinture techno:decoupage sport:sport securite:sport ia:sciences citoyennete:bravo monde:monde temps:ecriture '
             'terre:sciences logique:cartes apprendre:lecture anglais:monde francais:ecriture espagnol:monde musique:musique contes:lecture histoire:lecture biologie:nature geographie:monde cuisine:nature cultures:bravo langues:monde').split())
CISEAUX = '<svg class="cis" viewBox="0 0 24 24"><g fill="#fff" stroke="#23324A" stroke-width="2.4" stroke-linecap="round"><path d="M7.6 7.6 21 18M7.6 16.4 21 6"/><circle cx="5" cy="6" r="3"/><circle cx="5" cy="18" r="3"/></g></svg>'
page = lambda corps, style='', cl='': f'<section class="p {cl}" style="{style}">{corps}</section>'
figma = lambda nom: page(f'<img class="plein" src="{FIGMA}/{nom}.jpg">')
teinte = lambda e, k: f'--c:{e[1]};--s:{e[2]};--v:{e[3]};background-image:url(fond-{k}.jpg)'


def feuilles(cartes, e, k, titre, scenes=()):
    """[cartes] : (recto, verso)… → les pages recto et verso, toujours par deux, colonnes du verso en miroir."""
    p = []
    for i in range(0, len(cartes), 9):
        ici = cartes[i:i + 9]; ici += [None] * (-len(ici) % 3)
        for dos in (False, True):
            cases = [c for l in range(0, len(ici), 3) for c in (ici[l:l + 3][::-1] if dos else ici[l:l + 3])]
            g = ''.join(f'<div class="k" data-c="{c[dos]}">{"" if dos else CISEAUX}<img src="{c[dos]}.jpg"></div>' if c else '<div class="k rien"></div>' for c in cases)
            reste = 3 - len(ici) // 3; vue = '' if dos or not reste or not scenes else tableau(scenes[0], 18 + 90.5 * (3 - reste) + (7 if reste == 2 else 4), 176 if reste == 2 else 108)
            p.append(page(f'<div class="tete"><span>{h(titre)}</span><span class="d">{"Le dos des cartes" if dos else "Découpe sur les pointillés · 63 × 88 mm"}</span></div><div class="g">{g}</div>{vue}<div class="pied">§</div>', teinte(e, k), 'dos' if dos else 'face'))
    return p


def liste(m, fs, e, k):
    cols = 1 if len(fs) <= 14 else 2; rangs = -(-len(fs) // cols); pas = min(12, 236 / rangs); haut = rangs * pas + 9
    libre = 297 - 46 - haut - 12; large = min(170, (libre - 6) / .75)
    vue = tableau(scene('profs/' + m['id']), 46 + haut + 5, large) if large > 75 else ''
    return page(f'<div class="tete" style="top:9mm;height:16mm;font-size:24pt;justify-content:center;border-radius:8mm">{h(m["titre"])}</div><p style="position:absolute;top:28mm;left:12mm;right:12mm;text-align:center;font:700 15pt/1.15 B;color:{e[2]}">Coche chaque famille réunie\u00a0: l\'animal, le Végéfruité,<br>la nature, le pays et l\'élément.</p>'
                f'<div class="lst" style="height:{haut}mm;grid-template-rows:repeat({rangs},1fr);grid-template-columns:repeat({cols},minmax(0,1fr));--z:{16 if cols == 1 else 13 if pas > 9 else 11 if pas > 6 else 10}pt">'
                + ''.join(f'<div><s></s><b>{f["num"]}</b><u>{h(lecons[f["num"]]["titre"])}</u></div>' for f in fs) + f'</div>{vue}<div class="pied">§</div>', teinte(e, k))


def partie(k):
    e = ELEMENTS[k]; p = [figma('element-' + k)]
    ms = [m for m in matieres if any(f['matiere'] == m['id'] and f['element'] == k for f in familles)]
    p.append(page(f'<div class="tete" style="top:40mm;height:22mm;font-size:30pt;justify-content:center;border-radius:11mm;left:40mm;right:40mm">{e[0]}</div><p style="position:absolute;top:80mm;left:25mm;right:25mm;text-align:center;font:700 17pt/1.6 B;color:{e[2]}">{"<br>".join(h(m["titre"]) for m in ms)}</p><div style="position:absolute;top:150mm;left:15mm;right:15mm;display:flex;flex-wrap:wrap;justify-content:center;gap:5mm">' + ''.join(f'<img src="magie-{m["id"]}-r.jpg" style="width:42mm;height:58.7mm;border-radius:2mm">' for m in ms) + '</div>', teinte(e, k)))
    for m in ms:
        fs = [f for f in familles if f['matiere'] == m['id']]
        if ESSAI: fs = fs[:6]
        if m['id'] == 'cultures':  # le sixième élément, l'Amour, a son jardin
            am = ("L'Amour", '#E0446A', '#6B1230', '#FFC2D2')
            p += [figma('element-amour'), page(f'<div class="tete" style="top:40mm;height:22mm;font-size:30pt;justify-content:center;border-radius:11mm;left:40mm;right:40mm">Le jardin de l\'Amour</div><p style="position:absolute;top:80mm;left:25mm;right:25mm;text-align:center;font:700 17pt/1.5 B;color:{am[2]}">L\'Amour ne bat personne\u00a0: il réunit les cinq autres éléments.<br>Les cartes de «\u00a0Le monde et nous\u00a0» gagnent dix points de plus.</p>{tableau(scene("profs/cultures"), 125, 150)}<div class="pied">§</div>', teinte(am, k))]
        p += [figma('matiere-' + m['id']), liste(m, fs, e, k)]
        p += feuilles([(f'{x}-{f["num"]}-r', f'{x}-{f["num"]}-v') for f in fs for x in ('animal', 'vege', 'nature')], e, k, m['titre'], [scene('profs/' + m['id'])])
        p += feuilles([(f'ultra-{f["num"]}-r', f'ultra-{k}-v') for f in fs], e, k, m['titre'] + ' · Ultra Instinct', [scene('eleves/eleves-' + ELEVES[m['id']])])
        if ESSAI and m is ms[1]: break
    return p


def fin():
    noms = {f['pays']: f['nompays'] for f in familles if f['pays']}
    codes = sorted(noms, key=lambda c: noms[c].replace('É', 'E'))
    if ESSAI: codes = codes[:9]
    de = lambda m: next(f['element'] for f in familles if f['matiere'] == m['id'])
    return (feuilles([(f'pays-{c}-r', f'pays-{c}-v') for c in codes], OR, 'or', 'Les cartes pays', [scene('eleves/eleves-monde')])
            + feuilles([(f'magie-{m["id"]}-r', f'ultra-{de(m)}-v') for m in sorted(matieres, key=lambda m: list(ELEMENTS).index(de(m)))], OR, 'or', 'Les cartes magiques', [scene('eleves/eleves-cartes')])
            + feuilles([(f'element-{k}-r', f'ultra-{k}-v') for k in ELEMENTS] + [('supreme-r', 'ultra-terre-v')], OR, 'or', 'Les éléments et la carte suprême', [scene('eleves/eleves-bravo')]) + [figma('supreme'), figma('dos')])


CONTROLE = """document.querySelectorAll('.face').forEach(p=>{const v=p.nextElementSibling,A=[...p.querySelectorAll('.k')],B=[...v.querySelectorAll('.k')];A.forEach((a,i)=>{const b=B[i-i%3+2-i%3],x=a.getBoundingClientRect(),y=b.getBoundingClientRect(),P=p.getBoundingClientRect(),V=v.getBoundingClientRect(),n=s=>(s||'').replace(/-[rv]$/,'');
if(Math.abs((x.left-P.left)-(P.right-P.left-(y.right-V.left)))>.6||Math.abs((x.top-P.top)-(y.top-V.top))>.6||Math.abs(x.width-238.11)>.3||Math.abs(x.height-332.6)>.3||(!/^(ultra|magie|element|supreme)/.test(a.dataset.c||'ultra')&&n(a.dataset.c)!==n(b.dataset.c))||!!a.dataset.c!==!!b.dataset.c)o.push('dos '+a.dataset.c)})});
document.querySelectorAll('.p').forEach(p=>{const g=p.querySelector('.g,.lst');if(g&&g.getBoundingClientRect().bottom>p.getBoundingClientRect().bottom-18)o.push('bas de page')});document.querySelectorAll('.lst u').forEach(u=>{if(u.scrollHeight>u.clientHeight+2)c.push(u.textContent)});"""
if __name__ == '__main__':
    with ProcessPoolExecutor(3) as ex:
        list(ex.map(reduire, [p.stem for p in (D / 'cartes').glob('*.jpg')], chunksize=100)); list(ex.map(voile, [*ELEMENTS, 'or']))
    parts = [('debut', [figma(x) for x in ('couverture', 'a-toi', 'professeurs', 'eleves', 'regles', 'decouper', 'elements')])] + [(k, partie(k)) for k in (['eau'] if ESSAI else ELEMENTS)] + [('fin', fin())]
    parts[0][1].append(page('', teinte(OR, 'or')))
    assert all(len(ps) % 2 == 0 for _, ps in parts), 'une partie a un nombre impair de pages : les dos seraient décalés'
    vues = [c for _, ps in parts for x in ps for c in __import__('re').findall(r'data-c="((?!ultra-[a-z])[^"]+)"', x)]
    assert len(vues) == len(set(vues)), 'une carte est en double'
    if not ESSAI: assert len(vues) == len(familles) * 7 + 2 * len({f['pays'] for f in familles if f['pays']}) + len(matieres) + 6, f'cartes manquantes : {len(vues)}'
    num = 0
    for nom, ps in parts:
        out = []
        for x in ps: num += 1; out.append(x.replace('<div class="pied">§', f'<div class="pied">{num}'))
        (T / f'{nom}.html').write_text(f'<!doctype html><html lang="fr"><meta charset="utf-8"><title>Le grand livre des cartes de Riko</title><style>{CSS}</style>' + ''.join(out))
    (T / 'pdf.cjs').write_text("""const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();for(const n of process.argv.slice(2)){const p=await b.newPage({viewport:{width:794,height:1123}});await p.goto('file://'+n+'.html',{waitUntil:'load',timeout:300000});
const x=await p.evaluate(()=>{const o=[],c=[];""" + CONTROLE + """return [o,document.querySelectorAll('.face .k[data-c]').length,[...document.images].filter(i=>!i.naturalWidth).length,c]});console.log(n.split('/').pop(),'défauts',x[0].length,x[0].slice(0,5).join(' | '),'cartes',x[1],'images cassées',x[2],'titres raccourcis',x[3].length);
await p.pdf({path:n+'.pdf',preferCSSPageSize:true,printBackground:true,timeout:900000});await p.close()}await b.close()})()""")
    lances = [subprocess.Popen(['node', T / 'pdf.cjs', *[str(T / n) for n, _ in parts[i::2]]]) for i in range(2)]
    if any([x.wait() for x in lances]): sys.exit('une partie a échoué')
    s = D / ('livre-essai.pdf' if ESSAI else 'le-grand-livre-des-cartes-de-riko.pdf')
    subprocess.run(['pdfunite', *[str(T / f'{n}.pdf') for n, _ in parts], s], check=True)
    print(s, num, 'pages', round(s.stat().st_size / 1e6, 1), 'Mo')
