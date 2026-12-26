"""La mise en page des recettes : la photo, le panier, les gestes, puis la table."""
import pages as g
from pages import *

CANT = APPLI / 'assets/cantine'
GESTES = ['#E4572E', '#2E8B57', '#1F6FD0', '#B8336A', '#C98A00', '#6B4FB0']


def quantite(x):
    n, un = x[1], x[2]
    n = '' if n in (None, 0) else {0.5: '½', 0.25: '¼', 0.75: '¾', 1.5: '1 ½', 2.5: '2 ½'}.get(n, int(n) if float(n).is_integer() else str(n).replace('.', ','))
    return f'{n} {un}'.strip()


def image_ing(x):
    """L'image d'un ingrédient : l'objet dessiné, sinon son personnage du potager."""
    for s in x[3:]:
        for d in 'ia':
            p = CANT / d / f'{s}.webp'
            if s and p.exists():
                return p
    if re.match(r'eau\b', x[0], re.I):
        return DECOUPES.get('goutte-bleue')
    if re.match(r'gla[cç]on', x[0], re.I):
        return CANT / 'i/glacon.webp'


def court(t):
    """« Farine de blé tout usage (tamisée) » → « Farine de blé tout usage »."""
    t = re.sub(r'\s*\([^)]*\)', '', t).split(',')[0].strip()
    return t[:1].upper() + t[1:]


def duree(m):
    return f'{m} min' if m < 60 else f'{m // 60} h' + (f' {m % 60:02d}' if m % 60 else '')


PICTO = {'prep': '<path d="M5 3v8a3 3 0 0 0 6 0V3M8 3v18M17 3c-3 2-3 8 0 9v9"/>', 'cuit': '<path d="M12 3c1 4 6 6 6 11a6 6 0 0 1-12 0c0-3 2-4 2-7 2 1 3 2 4 4 1-2 1-5 0-8z"/>', 'repos': '<circle cx="12" cy="13" r="8"/><path d="M12 8v5l3 2M9 2h6"/>',
         'pour': '<circle cx="9" cy="8" r="4"/><path d="M2 21c0-5 3-7 7-7s7 2 7 7M16 5a4 4 0 0 1 0 7M18 15c3 1 4 3 4 6"/>'}


def picto(k):
    return f'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">{PICTO[k]}</svg>'


def recette_pages(r, a, petit=False):
    im = CANT / f'r/{r["id"]}.webp'
    hote = next((p for p in (perso(r.get('hote') or ''),) if p), None) or perso('riko', 'x' * 95)
    toques = ''.join(f'<i class="{"on" if k <= (r.get("niveau") or 1) else ""}"></i>' for k in (1, 2, 3))
    infos = [('prep', 'Préparation', duree(r['prep'])), ('cuit', 'Cuisson', duree(r['cuit']) if r['cuit'] else 'Sans cuisson')] + ([('repos', 'Repos', duree(r['repos']))] if r.get('repos') else []) + [('pour', 'Pour', f'{r["pour"]} personnes')]
    texte = coupe(r['texte'], 190)[0]
    h1 = f'''<div class="rc-photo">{img(im)}</div><div class="rc-carte"><div class="rc-ruban">La recette</div><h2 class="ajuste">{e_(esp(r["nom"]))}</h2>
    <p class="ajuste">{e_(esp(texte))}</p><div class="rc-infos">{"".join(f"<div>{picto(k)}<b>{e_(v)}</b><span>{t}</span></div>" for k, t, v in infos)}</div></div>
    <div class="rc-bas"><div class="rc-toques">{toques}<span>{["Facile", "Facile", "Moyen", "Grand chef"][min(3, r.get("niveau") or 1)]}</span></div><div class="rc-dit">Lave-toi les mains, attache tes cheveux, et cuisine avec un adulte.</div>{img(hote)}</div>'''
    ing = [x for x in r['ing']]
    n = len(ing)
    col = 3 if n <= 9 else 4
    pan = ''.join(f'<div class="rc-ing">{img(image_ing(x)) or "<em></em>"}<b class="ajuste">{e_(esp(court(x[0])))}</b><span>{e_(quantite(x)) or "à ton goût"}</span></div>' for x in ing[:16])
    h2 = f'<img class="fond" src="{u(CANT / "decor-marche.webp")}"><div class="rc-voile"></div><div class="rc-tete"><h2>Le panier</h2><p>Pose tout sur la table et coche ce que tu as.</p></div><div class="rc-grille" style="grid-template-columns:repeat({col},1fr)">{pan}</div>'
    et = r['etapes']
    long = max(len(s[0]) + len(s[1]) for s in et)
    par = 3 if long > 260 else 4 if a < 5 or long > 150 else 5
    nb = max(1, -(-len(et) // par))
    taille = -(-len(et) // nb)
    gestes = []
    for z in range(0, len(et), taille):
        lot = et[z:z + taille]
        cartes = ''
        for k, s in enumerate(lot, z):
            t = g.norme(s[0] + ' ' + s[1]) if hasattr(g, 'norme') else s[1].lower()
            v = [image_ing(x) for x in ing if (m := [w for w in g.norme(court(x[0])).split('-') if len(w) > 3]) and m[0][:6] in t][:3]
            v = list(dict.fromkeys(p for p in v if p))
            adulte = len(s) > 3 and s[3] == 'a'
            cartes += f'<div class="rc-geste {"inv" if k % 2 else ""}" style="--g:{GESTES[k % 6]}"><div class="no">{k + 1}</div><div class="tx ajuste"><h3>{e_(esp(s[0]))}</h3><p>{e_(esp(s[1]))}</p></div><div class="vg">{"".join(img(p) for p in v)}</div><div class="et">{f"<span>{s[2]} min</span>" if len(s) > 2 and isinstance(s[2], int) and s[2] else ""}{"<span class=ad>Avec un adulte</span>" if adulte else ""}</div></div>'
        gestes.append(P('rc rc-cuisine', f'<img class="fond" src="{u(CANT / "decor-cuisine.webp")}"><div class="rc-voile"></div><div class="rc-tete"><h2>{"On cuisine !" if z == 0 else "On continue !"}</h2></div><div class="rc-gestes">{cartes}</div>', (), ' '.join(f'{s[0]}. {s[1]}' for s in lot)))
    ast = r.get('astuce') or ''
    gar = r.get('garde') or ''
    al = ', '.join(r.get('allergenes') or [])
    h4 = f'<img class="fond" src="{u(CANT / "decor-couverture.webp")}"><div class="rc-assiette">{img(im)}</div><div class="rc-tete bas"><h2>À table !</h2></div><div class="rc-notes">' + \
        (f'<div style="--g:#2E8B57"><h3>L’astuce</h3><p>{e_(esp(coupe(ast, 260)[0]))}</p></div>' if ast else '') + (f'<div style="--g:#1F6FD0"><h3>Pour la garder</h3><p>{e_(esp(coupe(gar, 170)[0]))}</p></div>' if gar and a > 2 else '') + \
        (f'<div style="--g:#C0392B"><h3>Attention, allergies</h3><p>Cette recette contient : {e_(al)}.</p></div>' if al else '') + '<div style="--g:#C98A00"><h3>Ma note</h3><p class="rc-etoiles">☆ ☆ ☆ ☆ ☆</p></div></div>'
    return [P('rc rc-une', h1, [voix('recette-mains')], f'{r["nom"]}. {texte}'), P('rc rc-panier', h2, (), 'Le panier. ' + ', '.join(f'{court(x[0])} : {quantite(x) or "à ton goût"}' for x in ing))] + gestes + [P('rc rc-table', h4, (), f'À table ! {ast} {gar}' + (f' Allergènes : {al}.' if al else ''))]
