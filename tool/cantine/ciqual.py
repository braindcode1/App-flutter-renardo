"""Prépare ciqual.json (code -> nom, valeurs pour 100 g) depuis la table Ciqual 2025 de l'ANSES (CC BY 4.0,
https://doi.org/10.5281/zenodo.17550133) : python3 ciqual.py <dossier du téléchargement>. Avec des mots en plus : cherche un aliment."""
import glob, json, os, re, sys
import openpyxl
D = sys.argv[1]; I = os.path.dirname(os.path.abspath(__file__))
COL = {'kcal': 10, 'eau': 13, 'prot': 14, 'glu': 16, 'lip': 17, 'suc': 18, 'fib': 26, 'ags': 31, 'sel': 49, 'cal': 50, 'fer': 53, 'mag': 55, 'pot': 58, 'vita': 62, 'vitd': 65, 'vite': 69, 'vitc': 72, 'vitb9': 79, 'vitb12': 82}
def nombre(x):
    if x in (None, '-', ''): return None
    x = str(x).replace(',', '.').strip()
    return 0 if x.startswith('<') or x == 'traces' else float(x)
def table():
    t = open(D + '/alim_2025_11_03.xml', 'rb').read(); t = t.decode('utf-8' if b'utf-8' in t[:80].lower() else 'cp1252')
    noms = {c.strip(): re.sub(r'\s+', ' ', n).strip().replace('&amp;', '&') for c, n in re.findall(r'<alim_code>(.*?)</alim_code>\s*<alim_nom_fr>(.*?)</alim_nom_fr>', t, re.S)}
    w = openpyxl.load_workbook(glob.glob(D + '/*2025_ENG*.xlsx')[0], read_only=True); s = w[w.sheetnames[0]]; r = {}
    for i, l in enumerate(s.iter_rows(values_only=True)):
        if i: r[str(l[6]).strip()] = {'nom': noms.get(str(l[6]).strip(), l[7]), **{k: nombre(l[c]) for k, c in COL.items()}}
    return r
if __name__ == '__main__':
    r = table(); json.dump(r, open(D + '/ciqual.json', 'w'), ensure_ascii=False); print(len(r))
