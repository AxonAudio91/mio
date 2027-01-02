"""Monta i disegni del colpo finale e dei danni (voci 113-116, fondo verde) in public/immagini/colpo.
Uso: python3 strumenti/colpo-immagini.py volo.jpg carica.jpg impatto.jpg segno.jpg"""
import sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageOps
from scontorno import scontorna

OUT = Path(__file__).resolve().parents[1] / 'public' / 'immagini' / 'colpo'
OUT.mkdir(parents=True, exist_ok=True)
for file, nome, largo in zip(sys.argv[1:5], ('volo', 'carica', 'impatto', 'segno'), (360, 192, 420, 192)):
    px = np.asarray(ImageOps.exif_transpose(Image.open(file)).convert('RGB'), dtype=np.float32)
    im = scontorna(px, 'verde')
    im = im.crop(im.getchannel('A').point(lambda v: 255 if v > 12 else 0).getbbox())
    im = im.convert('RGBa').resize((largo, round(largo * im.height / im.width)), Image.LANCZOS).convert('RGBA')
    im.save(OUT / f'{nome}.webp', 'WEBP', quality=90, alpha_quality=95, method=6)
    print(nome, im.size, (OUT / f'{nome}.webp').stat().st_size // 1024, 'KB')
