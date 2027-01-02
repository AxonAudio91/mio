"""Monta lo stendardo di «Scontro!» e «Reclutamento», dall'immagine dell'utente su fondo verde.

Uso: python3 strumenti/stendardo-fase.py IMMAGINE
Servono Pillow, numpy, scipy. L'originale viene solo letto. La scritta la mette il gioco.
"""
import sys
from pathlib import Path
import numpy as np
from PIL import Image
from scontorno import scontorna

OUT = Path(__file__).resolve().parents[1] / 'public' / 'immagini' / 'tavolo' / 'stendardo-fase.webp'
im = scontorna(np.asarray(Image.open(sys.argv[1]).convert('RGB'), dtype=np.float32), 'verde')
# Le feritoie delle guglie lasciano vedere il fondo attraverso fessure sottili: nel disegno non c'è altro verde.
p = np.asarray(im).astype(np.int16).copy()
fessure = p[..., 1] - np.maximum(p[..., 0], p[..., 2])
p[fessure > 25, 3] = 0
p[..., 1] = np.minimum(p[..., 1], np.maximum(p[..., 0], p[..., 2]) + 8)
im = Image.fromarray(p.astype(np.uint8), 'RGBA')
im = im.crop(im.getchannel('A').point(lambda v: 255 if v > 12 else 0).getbbox())
largo = 1200
alto = round(largo * im.height / im.width)
im.convert('RGBa').resize((largo, alto), Image.LANCZOS).convert('RGBA').save(OUT, 'WEBP', quality=88, alpha_quality=92, method=6)
print(largo, 'x', alto, OUT.stat().st_size, 'byte')
