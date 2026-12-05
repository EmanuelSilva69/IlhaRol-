# -*- coding: utf-8 -*-
"""Empacota uma pasta em ZIP com caminhos POSIX."""
import os
import sys
import zipfile

BASE = r"C:\Users\Emanuel\Desktop\iteilharolê\entrega4"
STAGE = sys.argv[1] if len(sys.argv) > 1 else os.path.join(BASE, "pacote")
OUT = sys.argv[2] if len(sys.argv) > 2 else os.path.join(BASE, "IlhaRole_Entrega4.zip")

with zipfile.ZipFile(OUT, "w", zipfile.ZIP_DEFLATED, compresslevel=9) as z:
    for root, dirs, files in os.walk(STAGE):
        dirs.sort()
        for name in sorted(files):
            full = os.path.join(root, name)
            rel = os.path.relpath(full, STAGE).replace(os.sep, "/")
            z.write(full, rel)

print(f"{OUT} — {os.path.getsize(OUT) / (1024 * 1024):.2f} MB")
