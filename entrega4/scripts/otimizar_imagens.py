# -*- coding: utf-8 -*-
"""Gera versões JPEG leves das capturas usadas no relatório."""
import os
import re
import sys

from PIL import Image

BASE = r"C:\Users\Emanuel\Desktop\iteilharolê\entrega4"
OUT = os.path.join(BASE, "prints_opt")
WIDTH = int(sys.argv[1]) if len(sys.argv) > 1 else 1000
QUALITY = int(sys.argv[2]) if len(sys.argv) > 2 else 70

html = open(os.path.join(BASE, "relatorio.html"), encoding="utf-8").read()
names = sorted(set(re.findall(r'src="prints/([^"]+)"', html)))

os.makedirs(OUT, exist_ok=True)
total = 0
for name in names:
    src = os.path.join(BASE, "prints", name)
    dst = os.path.join(OUT, os.path.splitext(name)[0] + ".jpg")
    with Image.open(src) as im:
        im = im.convert("RGB")
        if im.width > WIDTH:
            height = round(im.height * WIDTH / im.width)
            im = im.resize((WIDTH, height), Image.LANCZOS)
        im.save(dst, "JPEG", quality=QUALITY, optimize=True, progressive=True)
    total += os.path.getsize(dst)

print(f"{len(names)} imagens · {WIDTH}px · q{QUALITY} · {total / (1024 * 1024):.2f} MB")
