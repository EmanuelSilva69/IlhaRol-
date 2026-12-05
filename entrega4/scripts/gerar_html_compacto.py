# -*- coding: utf-8 -*-
"""Cria a versão compacta do HTML, apontando para as capturas JPEG."""
import os
import re

BASE = r"C:\Users\Emanuel\Desktop\iteilharolê\entrega4"
SRC = os.path.join(BASE, "relatorio.html")
DST = os.path.join(BASE, "relatorio_compacto.html")

html = open(SRC, encoding="utf-8").read()

for name in sorted(set(re.findall(r'src="prints/([^"]+)"', html))):
    jpg = os.path.splitext(name)[0] + ".jpg"
    html = html.replace(f'src="prints/{name}"', f'src="prints_opt/{jpg}"')

open(DST, "w", encoding="utf-8").write(html)
print(f"HTML compacto gerado: {DST}")
