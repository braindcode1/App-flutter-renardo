#!/usr/bin/env python3
"""Contrôle ZIP, identité du contenu, méthode native/asset et rejet du signé."""
from pathlib import Path
from tempfile import TemporaryDirectory
import importlib.util
import random
import unittest
import zipfile

spec = importlib.util.spec_from_file_location('recompresser_aab', Path(__file__).with_name('recompresser-aab.py'))
mod = importlib.util.module_from_spec(spec)
spec.loader.exec_module(mod)

class Compression(unittest.TestCase):
    def test_sans_perte(self):
        with TemporaryDirectory() as d:
            p = Path(d)/'app.aab'
            rng = random.Random(42)
            # Un mélange répétitif mais non trivial, comme un buffer 3D.
            comme_bin = b''.join(rng.randbytes(64)*24 for _ in range(600))
            with zipfile.ZipFile(p, 'w') as z:
                z.writestr('BundleConfig.pb', b'config', compress_type=zipfile.ZIP_STORED)
                z.writestr('base/lib/arm64-v8a/libapp.so', rng.randbytes(65536), compress_type=zipfile.ZIP_STORED)
                z.writestr('base/assets/flutter_assets/mesh.bin', comme_bin, compress_type=zipfile.ZIP_DEFLATED, compresslevel=1)
                z.comment = b'preserve'
            with zipfile.ZipFile(p) as z:
                avant = mod.manifest(z)
            n1,n2 = mod.recompresser(p, 0)
            self.assertLess(n2,n1)
            with zipfile.ZipFile(p) as z:
                self.assertEqual(mod.manifest(z), avant)
                self.assertEqual(z.comment, b'preserve')
                self.assertIsNone(z.testzip())
    def test_signature_refusee(self):
        with TemporaryDirectory() as d:
            p = Path(d)/'signed.aab'
            with zipfile.ZipFile(p, 'w') as z:
                z.writestr('META-INF/ABC.SF', b'signature')
            original = p.read_bytes()
            with self.assertRaises(ValueError):
                mod.recompresser(p, 0)
            self.assertEqual(p.read_bytes(),original)

if __name__ == '__main__':
    unittest.main()
