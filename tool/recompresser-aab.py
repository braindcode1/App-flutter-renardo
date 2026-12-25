#!/usr/bin/env python3
"""Ré-emballe un AAB sans perte, en Deflate standard (libdeflate).
Ne touche ni aux fichiers ni à leur méthode ZIP (STORED/DEFLATED) ni à BundleConfig.pb.
Le mode signé explicite conserve les entrées de signature et vérifie le JAR avant remplacement.
"""
import argparse
import copy
import ctypes as C
import ctypes.util
import hashlib
import os
import shutil
import subprocess
from pathlib import Path
import tempfile
import zipfile
import zlib


def charge_libdeflate():
    nom = ctypes.util.find_library('deflate')
    if not nom:
        raise RuntimeError('libdeflate est nécessaire (paquet Ubuntu libdeflate0).')
    lib = C.CDLL(nom)
    lib.libdeflate_alloc_compressor.argtypes = [C.c_int]
    lib.libdeflate_alloc_compressor.restype = C.c_void_p
    lib.libdeflate_deflate_compress_bound.argtypes = [C.c_void_p, C.c_size_t]
    lib.libdeflate_deflate_compress_bound.restype = C.c_size_t
    lib.libdeflate_deflate_compress.argtypes = [C.c_void_p, C.c_void_p, C.c_size_t, C.c_void_p, C.c_size_t]
    lib.libdeflate_deflate_compress.restype = C.c_size_t
    lib.libdeflate_free_compressor.argtypes = [C.c_void_p]
    return lib


class Deflate12:
    """Adaptateur compress/flush attendu par ZIP pour des archives DEFLATE.
    Un seul fichier est tamponné à la fois (writestr), pas le bundle entier.
    """
    def __init__(self, lib):
        self.lib = lib
        self.segments = []

    def compress(self, data):
        self.segments.append(data)
        return b''

    def flush(self):
        data = b''.join(self.segments)
        self.segments.clear()
        ptr = self.lib.libdeflate_alloc_compressor(12)
        if not ptr:
            raise MemoryError('libdeflate_alloc_compressor')
        try:
            size = self.lib.libdeflate_deflate_compress_bound(ptr, len(data))
            buf = C.create_string_buffer(size)
            n = self.lib.libdeflate_deflate_compress(ptr, data, len(data), buf, size)
            if not n:
                raise RuntimeError('Compression Deflate impossible')
            dense = buf.raw[:n]
        finally:
            self.lib.libdeflate_free_compressor(ptr)
        # Le choix du flux le plus petit est sans perte, et n'oblige pas à utiliser
        # un format ou un décompresseur non standard sur Android.
        comp = zlib.compressobj(9, zlib.DEFLATED, -15)
        standard = comp.compress(data) + comp.flush()
        return dense if len(dense) < len(standard) else standard


def manifest(archive):
    return [(e.filename, e.compress_type, e.external_attr, e.date_time, e.comment, e.extra, e.file_size, e.CRC,
             hashlib.sha256(archive.read(e)).digest()) for e in archive.infolist()]


def commande_jarsigner():
    outil = shutil.which('jarsigner')
    return [outil] if outil else ['java', '-m', 'jdk.jartool/sun.security.tools.jarsigner.Main']


def verifier_signature(path):
    resultat = subprocess.run(commande_jarsigner() + ['-verify', str(path)],
                              capture_output=True, text=True, env={**os.environ, 'LANG': 'C', 'LC_ALL': 'C'})
    if resultat.returncode or 'jar verified.' not in resultat.stdout or 'unsigned entries' in resultat.stdout:
        raise RuntimeError('La vérification JAR a échoué : archive originale conservée.')


def recompresser(path, seuil=495_000_000, signe=False):
    path = Path(path)
    avant = path.stat().st_size
    if avant < seuil:
        print(f'AAB assez léger : {avant:,} octets. Pas de recompression.')
        return avant, avant
    lib = charge_libdeflate()
    # zipfile gère les en-têtes, la table centrale, CRC et attributs. Seul
    # l'encodeur DEFLATE d'une entrée compressible est substitué, pour ce processus.
    original = zipfile._get_compressor
    def encodeur(methode, niveau=None):
        if methode == zipfile.ZIP_DEFLATED and niveau == 12:
            return Deflate12(lib)
        return original(methode, niveau)
    with tempfile.NamedTemporaryFile(prefix=path.name+'.', suffix='.tmp', dir=path.parent, delete=False) as tmp:
        candidat = Path(tmp.name)
    try:
        zipfile._get_compressor = encodeur
        with zipfile.ZipFile(path, 'r') as src, zipfile.ZipFile(candidat, 'w', allowZip64=True) as dst:
            signatures = any(e.filename.upper().startswith('META-INF/') and e.filename.upper().endswith(('.RSA','.SF','.DSA','.EC')) for e in src.infolist())
            if signatures and not signe:
                raise ValueError('Retirer les signatures ou utiliser le mode signé vérifié.')
            if signe and not signatures:
                raise ValueError('Le mode signé exige une signature JAR.')
            dst.comment = src.comment
            for e in src.infolist():
                if e.compress_type not in (zipfile.ZIP_STORED, zipfile.ZIP_DEFLATED):
                    raise ValueError(f'Méthode ZIP inattendue : {e.filename}')
                # Les images et médias déjà comprimés ne méritent pas un encodage lourd.
                dense = e.compress_type == zipfile.ZIP_DEFLATED and e.file_size >= 65536 and e.compress_size < e.file_size * .97
                copie = copy.copy(e)
                dst.writestr(copie, src.read(e), compress_type=e.compress_type, compresslevel=12 if dense else 9)
                # zipfile ajoute des droits par défaut quand external_attr vaut zéro.
                # Les entrées META-INF écrites par jarsigner ont légitimement zéro.
                # Restaurer la valeur avant l'écriture du répertoire central.
                copie.external_attr = e.external_attr
        zipfile._get_compressor = original
        apres = candidat.stat().st_size
        if apres >= avant:
            print('Recompression non avantageuse : AAB original conservé.')
            return avant, avant
        # Identité octet à octet de tout le contenu décompressé, chemins et méthode.
        with zipfile.ZipFile(path, 'r') as src, zipfile.ZipFile(candidat, 'r') as dst:
            if manifest(src) != manifest(dst) or src.comment != dst.comment:
                raise RuntimeError('Le contenu du bundle a changé : archive originale conservée.')
        if signe:
            verifier_signature(candidat)
        os.chmod(candidat, path.stat().st_mode & 0o777)
        os.replace(candidat, path)
        print(f'AAB recomprimé sans perte : {avant:,} → {apres:,} octets ({avant-apres:,} économisés). SHA-256 de chaque entrée vérifiés.')
        return avant, apres
    finally:
        zipfile._get_compressor = original
        candidat.unlink(missing_ok=True)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('bundle', type=Path)
    parser.add_argument('--seuil', type=int, default=495_000_000)
    parser.add_argument('--signe', action='store_true', help='Conserve et vérifie la signature JAR.')
    args = parser.parse_args()
    recompresser(args.bundle, args.seuil, args.signe)
