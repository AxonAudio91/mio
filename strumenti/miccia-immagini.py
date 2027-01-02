"""Monta corda e fiamma della miccia, dalle immagini dell'utente su fondo verde.

Uso: python3 strumenti/miccia-immagini.py CORDA FIAMMA
Servono Pillow, numpy, scipy. Gli originali vengono solo letti.
"""
import sys
from pathlib import Path
import numpy as np
from PIL import Image
from scontorno import scontorna

OUT = Path(__file__).resolve().parents[1] / 'public' / 'immagini' / 'tavolo'
GIRO = 384  # pixel dell'originale dopo i quali la treccia si ripete


def leggi(f):
    return scontorna(np.asarray(Image.open(f).convert('RGB'), dtype=np.float32), 'verde')


def riquadro(im):
    return im.getchannel('A').point(lambda v: 255 if v > 24 else 0).getbbox()


def salva(im, nome, largo, alto):
    im.convert('RGBa').resize((largo, alto), Image.LANCZOS).convert('RGBA').save(OUT / f'{nome}.webp', 'WEBP', quality=90, alpha_quality=95, method=6)
    print(nome, largo, 'x', alto)


corda = leggi(sys.argv[1])
_, su, _, giu = riquadro(corda)
px = np.asarray(corda.crop((0, su, corda.width, giu)), dtype=np.float32)
# Il taglio dove il primo e l'ultimo filo si somigliano di più.
inizio = min(range(100, corda.width - GIRO - 100), key=lambda x: np.abs(px[:, x:x + 6] - px[:, x + GIRO:x + GIRO + 6]).mean())
pezzo = corda.crop((inizio, su, inizio + GIRO, giu))
alto = 42
salva(pezzo, 'miccia-corda', round(GIRO * alto / pezzo.height), alto)

fiamma = leggi(sys.argv[2])
# Tra le lingue di fuoco restano piccole finestre sul fondo: nella fiamma non c'è verde.
p = np.asarray(fiamma).astype(np.int16).copy()
p[p[..., 1] - np.maximum(p[..., 0], p[..., 2]) > 20, 3] = 0
p[..., 1] = np.minimum(p[..., 1], np.maximum(p[..., 0], p[..., 2]))
fiamma = Image.fromarray(p.astype(np.uint8), 'RGBA')
fiamma = fiamma.crop(riquadro(fiamma))
salva(fiamma, 'miccia-fiamma', 120, round(120 * fiamma.height / fiamma.width))
