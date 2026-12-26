"""python3 tool/test_taille_aab.py : un téléphone ne compte que son propre code natif, et chaque module a sa limite."""
import importlib.util
import pathlib
import tempfile
import zipfile

spec = importlib.util.spec_from_file_location('taille', pathlib.Path(__file__).with_name('taille-aab.py'))
taille = importlib.util.module_from_spec(spec)
spec.loader.exec_module(taille)

with tempfile.TemporaryDirectory() as d:
    f = pathlib.Path(d) / 'a.aab'
    with zipfile.ZipFile(f, 'w') as z:
        for nom, n in {'base/assets/a': 1000, 'base/dex/c.dex': 200, 'base/lib/arm64-v8a/x.so': 300, 'base/lib/arm64-v8a/y.so': 50, 'base/lib/x86_64/x.so': 320, 'medias/assets/v.mp3': 400, 'BUNDLE-METADATA/s': 900, 'META-INF/K.SF': 70}.items():
            z.writestr(nom, b'x' * n)
    assert taille.modules(f) == ({'base': 1550, 'medias': 400}, {'arm64-v8a': 350, 'x86_64': 320})
assert not taille.erreurs({'base': 499_000_000, 'medias': 480_000_000})
assert len(taille.erreurs({'base': 501_000_000})) == 1
assert len(taille.erreurs({'base': 400_000_000, 'medias': 1_600_000_000})) == 2
assert 'propriétaire' in taille.erreurs({'base': 400_000_000, 'medias': 700_000_000})[0]
print('taille-aab : ok')
