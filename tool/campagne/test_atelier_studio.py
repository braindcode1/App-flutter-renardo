"""Tests hors réseau : python -m unittest discover -s tool/campagne -p 'test_atelier_studio.py'."""
import gzip
import json
import struct
import tempfile
import unittest
import zipfile
from pathlib import Path

import atelier_studio as a


def glb(n=10, names=None):
    g = {"asset": {"version": "2.0"}, "buffers": [{"byteLength": 4}],
         "nodes": [{"mesh": 0}], "scenes": [{"nodes": [0]}],
         "meshes": [{"primitives": []}], "animations": [{"name": name} for name in (names if names is not None else [f"Clip{i}" for i in range(n)])]}
    j = json.dumps(g).encode()
    j += b" " * (-len(j) % 4)
    return (struct.pack("<5I", 0x46546C67, 2, 28 + len(j) + 4, len(j), 0x4E4F534A)
            + j + struct.pack("<II", 4, 0x004E4942) + b"\0" * 4)


class AtelierStudio(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.w = Path(self.temp.name)
        self.data = self.w / "data"; self.data.mkdir()
        a.ecrire(self.data / "atelier.json", [{"f": "ancien.bin", "e": [["glb-compagnon-lapin.glb", 50]]}])
        a.ecrire(self.data / "atelier-paquets.json", {"ancien.bin": "/__l5e/assets-v1/a/ancien.bin"})
        a.ecrire(self.data / "atelier-titres.json", {"glb-compagnon-lapin.glb": "Lapin"})
        self.src = self.w / "lapin.glb"; self.src.write_bytes(glb())
        self.stage = self.w / "stage"

    def tearDown(self):
        self.temp.cleanup()

    def prepare(self):
        return a.preparer(self.data, self.stage, "20261225-r2", [f"compagnon:{self.src}"])

    def test_append_and_integrity(self):
        pub = self.prepare()
        c = self.stage / "candidat"
        self.assertEqual(a.lire(c / "atelier.json")[0], a.lire(self.data / "atelier.json")[0])
        self.assertEqual(a.lire(c / "atelier-paquets.json"), a.lire(self.data / "atelier-paquets.json"))
        nouveau = "glb-compagnon-lapin--studio-20261225-r2.glb"
        self.assertEqual(a.lire(c / a.VERSIONS)[nouveau]["animations"], [f"Clip{i}" for i in range(10)])
        f = pub["paquets"][0]["nom"]
        self.assertEqual(gzip.decompress((self.stage / "paquets" / f).read_bytes()), self.src.read_bytes())
        mapf = self.w / "map.json"
        a.ecrire(mapf, {f: f"https://assets.riko.test/{f}"})
        dest = self.w / "activated"
        a.activer(self.stage, mapf, dest)
        self.assertIn(f, a.lire(dest / "atelier-paquets.json"))
        self.assertEqual(a.lire(self.data / "atelier-paquets.json"), a.lire(c / "atelier-paquets.json"))

    def test_wrong_version_and_duplicate(self):
        self.src.write_bytes(glb(9))
        with self.assertRaises(ValueError):
            self.prepare()
        self.assertFalse(self.stage.exists())
        self.src.write_bytes(glb())
        self.prepare()
        with self.assertRaises(ValueError):
            a.preparer(self.stage / "candidat", self.w / "collision", "20261225-r2", [f"compagnon:{self.src}"])

    def test_reject_bad_link_and_tampering(self):
        pub = self.prepare()
        f = pub["paquets"][0]["nom"]
        mapf = self.w / "map.json"
        a.ecrire(mapf, {f: "https://assets.riko.test/autre.bin"})
        with self.assertRaises(ValueError):
            a.activer(self.stage, mapf, self.w / "bad")
        a.ecrire(mapf, {f: f"https://assets.riko.test/{f}"})
        with (self.stage / "paquets" / f).open("ab") as out:
            out.write(b"alteration")
        with self.assertRaises(ValueError):
            a.activer(self.stage, mapf, self.w / "tampered")

    def test_fadasse_morph_character(self):
        f = self.w / "fadasse.glb"
        f.write_bytes(glb(names=sorted(a.FADASSE_CLIPS)))
        a.preparer(self.data, self.stage, "20261225-r3", [f"serie:{f}"])
        meta = a.lire(self.stage / "candidat" / a.VERSIONS)["glb-fadasse--studio-20261225-r3.glb"]
        self.assertEqual(set(meta["animations"]), a.FADASSE_CLIPS)
        self.assertEqual(meta["squelettes"], 0)
        f.write_bytes(glb(6))
        with self.assertRaises(ValueError):
            a.preparer(self.data, self.w / "bad", "20261225-r4", [f"serie:{f}"])
        autre = self.w / "carotin.glb"
        autre.write_bytes(glb(names=sorted(a.FADASSE_CLIPS)))
        with self.assertRaises(ValueError):
            a.preparer(self.data, self.w / "bad2", "20261225-r4", [f"serie:{autre}"])

    def test_inventaire_archives_local(self):
        zpath = self.w / "compagnons.zip"
        with zipfile.ZipFile(zpath, "w") as z:
            z.writestr("GLB/lapin.glb", glb())
        r = a.inventaire_archives("20261225-r4", [f"compagnon:{zpath}"])
        self.assertEqual(r["total_modeles"], 1)
        self.assertEqual(r["total_clips"], 10)
        self.assertFalse(r["publication"])
        self.assertEqual(r["modeles"][0]["sha256"], a.sha(glb()))
        self.assertEqual(r["archives"][0]["sha256"], a.sha(zpath.read_bytes()))
        self.assertFalse(self.stage.exists())
        with self.assertRaises(ValueError):
            a.inventaire_archives("20261225-r4", [f"compagnon:{zpath}", f"compagnon:{zpath}"])
        with self.assertRaises(ValueError):
            a.inventaire_archives("20261225-r4", [f"eleve:{zpath}"])

    def test_glb_header(self):
        with self.assertRaises(ValueError):
            a.inspecter_glb(b"not a glb")
        with self.assertRaises(ValueError):
            a.inspecter_glb(glb() + b"x")


if __name__ == "__main__":
    unittest.main()
