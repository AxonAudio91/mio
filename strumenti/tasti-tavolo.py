"""Monta il tasto Menu e il quadrante del tempo (fondo verde) in public/immagini/tavolo.
Uso: python3 strumenti/tasti-tavolo.py tasto-menu.jpg quadrante-tempo.jpg"""
import sys
from pathlib import Path
import numpy as np
from PIL import Image
from scontorno import scontorna

OUT = Path(__file__).resolve().parents[1] / 'public' / 'immagini' / 'tavolo'
for file, nome, largo in zip(sys.argv[1:3], ('tasto-menu', 'quadrante-tempo'), (180, 210)):
    im = scontorna(np.asarray(Image.open(file).convert('RGB'), dtype=np.float32), 'verde')
    im = im.crop(im.getchannel('A').point(lambda v: 255 if v > 12 else 0).getbbox())
    im.convert('RGBa').resize((largo, round(largo * im.height / im.width)), Image.LANCZOS).convert('RGBA').save(
        OUT / f'{nome}.webp', 'WEBP', quality=88, alpha_quality=92, method=6)
