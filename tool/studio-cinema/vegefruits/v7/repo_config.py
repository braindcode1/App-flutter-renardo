"""Localise exclusivement les quatre entrées immuables du dépôt Riko."""
from pathlib import Path
import hashlib,os
EXPECTED={
 'assets/data/cartes.json':'d90f846a243c4b344255fb0f371b60e7247659971d26c47daad9506443de263f',
 'assets/data/ia-enfants.json':'b7b225b4b1728b779ff4c68f9248ffbc5930afe9b3e3790bfd16e8f3bd2dc3e5',
 'assets/3d/profs/fraise.bin':'74bd3801f148a8fad750343393402a422d31402fbf6d0c9ac4c7b4ab5f5d6e1f',
 'assets/3d/profs/gestes.bin':'cac2445691a771abcbdc3afa9db687fbb9957b172d966c01b05fc4c90bb830f8',
}
def repo_root():
    p=os.environ.get('RIKO_REPO_ROOT')
    if p:root=Path(p).expanduser().resolve()
    else:
        root=next((x for x in Path(__file__).resolve().parents if all((x/f).is_file() for f in EXPECTED)),None)
        if root is None:raise RuntimeError('RIKO_REPO_ROOT doit désigner le dépôt contenant les quatre fichiers d’origine')
    missing=[f for f in EXPECTED if not (root/f).is_file()]
    if missing:raise FileNotFoundError(f'{root}: fichiers d’origine manquants {missing}')
    return root

def verify_inputs():
    root=repo_root();actual={f:hashlib.sha256((root/f).read_bytes()).hexdigest() for f in EXPECTED}
    for f,h in actual.items():print(h,f,'OK' if EXPECTED[f]==h else 'ENTRÉE MODIFIÉE')
    if actual!=EXPECTED:raise RuntimeError('Les entrées ont changé ; l’ABI 183 clips de cette édition nécessite une nouvelle validation')
    return root

def studio_output(path):
    root=repo_root();p=Path(path).expanduser().resolve()
    if p==root or any(p==root/f or p.is_relative_to(root/f) for f in ('assets','lib','web','tool/glb')):
        raise ValueError(f'Sortie interdite dans assets/lib/web/tool/glb du projet : {p}')
    return p

if __name__=='__main__':verify_inputs()
