# -*- coding: utf-8 -*-
"""Numera as páginas do relatório (a capa não recebe número)."""
import sys

import pymupdf

PDF = sys.argv[1] if len(sys.argv) > 1 else r"C:\Users\Emanuel\Desktop\iteilharolê\entrega4\relatorio.pdf"

doc = pymupdf.open(PDF)
total = doc.page_count

for index in range(1, total):
    page = doc[index]
    width, height = page.rect.width, page.rect.height
    text = f"IlhaRolê · Relatório de entrega v1.0 · {index + 1} / {total}"
    rect = pymupdf.Rect(0, height - 17, width, height - 6)
    page.insert_textbox(
        rect,
        text,
        fontsize=6.5,
        fontname="helv",
        color=(0.36, 0.31, 0.26),
        align=1,
    )

doc.save(PDF, incremental=True, encryption=pymupdf.PDF_ENCRYPT_KEEP)
doc.close()
print(f"páginas numeradas: {total - 1} de {total}")
