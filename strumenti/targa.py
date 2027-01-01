"""Monta la targa delle spiegazioni (fondo verde) in public/immagini/tavolo: targa.webp, da allungare
a nove pezzi senza deformare gli angoli, e targa-gemma.webp, la gemma da posare in alto al centro.
Uso: python3 strumenti/targa.py targa.jpg"""
import sys
from pathlib import Path
import numpy as np
from PIL import Image
from scontorno import scontorna

OUT = Path(__file__).resolve().parents[1] / 'public' / 'immagini' / 'tavolo'
SCALA = .45  # tre volte la misura sullo schermo
im = scontorna(np.asarray(Image.open(sys.argv[1]).convert('RGB'), dtype=np.float32), 'verde')

# Angoli interi; in mezzo tre maglie della treccia (orizzontale) e due (verticale), che si ripetono.
xs, ys = [(70, 270), (400, 465), (1138, 1338)], [(73, 263), (300, 342), (443, 633)]
larghe, alte = [b - a for a, b in xs], [b - a for a, b in ys]
targa = Image.new('RGBA', (sum(larghe), sum(alte)))
for i, (x0, x1) in enumerate(xs):
    for j, (y0, y1) in enumerate(ys):
        targa.paste(im.crop((x0, y0, x1, y1)), (sum(larghe[:i]), sum(alte[:j])))
fondo = tuple(np.median(np.asarray(im.crop((300, 200, 1100, 500))).reshape(-1, 4), axis=0).astype(int))
targa.paste(Image.new('RGBA', (larghe[1], alte[1]), fondo), (larghe[0], alte[0]))

# La gemma coi suoi riccioli: sotto la treccia si toglie il fondo blu, ai lati si sfuma.
g = np.array(im.crop((590, 55, 818, 160))).astype(np.float32)
blu = (np.abs(g[..., :3] - np.array(fondo[:3])).max(2) < 20) & (np.arange(g.shape[0])[:, None] > 60)
g[..., 3][blu] = 0
g[..., 3] *= np.clip(np.minimum(np.arange(g.shape[1]), np.arange(g.shape[1])[::-1]) / 14, 0, 1)
gemma = Image.fromarray(g.round().astype(np.uint8), 'RGBA')

for pezzo, nome in ((targa, 'targa'), (gemma, 'targa-gemma')):
    misura = (round(pezzo.width * SCALA), round(pezzo.height * SCALA))
    pezzo.convert('RGBa').resize(misura, Image.LANCZOS).convert('RGBA').save(OUT / f'{nome}.webp', 'WEBP', quality=90, alpha_quality=95, method=6)
    print(nome, misura, fondo)
