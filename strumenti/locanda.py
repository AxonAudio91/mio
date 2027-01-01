"""Monta le immagini della locanda e il tavolo (compito 5B): dagli originali alle versioni leggere in public/immagini/locanda e /tavolo.

Uso: python3 strumenti/locanda.py CARTELLA_ORIGINALI
Servono Pillow, numpy, scipy. Gli originali (81-locanda-potenzia … 94-segno-doppio) vengono solo letti.
"""
import sys
from pathlib import Path
import numpy as np
from PIL import Image
from scipy import ndimage
from scontorno import scontorna

SRC = Path(sys.argv[1])
OUT = Path(__file__).resolve().parents[1] / 'public' / 'immagini' / 'locanda'


def leggi(numero):
    f, = SRC.glob(f'{numero}-*')
    return scontorna(np.asarray(Image.open(f).convert('RGB'), dtype=np.float32), 'verde')


def riquadro(im):
    return im.getchannel('A').point(lambda v: 255 if v > 12 else 0).getbbox()


def salva(im, nome, largo, alto=None):
    alto = alto or round(largo * im.height / im.width)
    im.convert('RGBa').resize((largo, alto), Image.LANCZOS).convert('RGBA').save(OUT / f'{nome}.webp', 'WEBP', quality=88, alpha_quality=92, method=6)
    print(nome, largo, 'x', alto)


OUT.mkdir(parents=True, exist_ok=True)

# I tre stendardi-tasto: stessa tela, stesso taglio.
pezzi = [leggi(n) for n in (81, 82, 83)]
q = [riquadro(p) for p in pezzi]
comune = (min(b[0] for b in q), min(b[1] for b in q), max(b[2] for b in q), max(b[3] for b in q))
for im, nome in zip(pezzi, ('potenzia', 'ricambia', 'congela')):
    salva(im.crop(comune), nome, 150)

# Lo stendardo del livello, un po' accorciato, e la stellina.
im = leggi(84)
im = im.crop(riquadro(im))
salva(im, 'livello', 96, round(96 * im.height / im.width * .85))
im = leggi(85)
salva(im.crop(riquadro(im)), 'stella', 48)


# ---------- tavolo nuovo: voci 86–94 ----------
OUT = OUT.parent / 'tavolo'
OUT.mkdir(parents=True, exist_ok=True)


def ritaglio(numero, tinta='verde'):
    f, = SRC.glob(f'{numero}-*')
    im = scontorna(np.asarray(Image.open(f).convert('RGB'), dtype=np.float32), tinta)
    return im.crop(riquadro(im))


def apertura(im):
    """Dove sta il vuoto al centro di una cornice, in parti della cornice: sinistra, alto, largo, alto."""
    vuoto, _ = ndimage.label(np.asarray(im.getchannel('A')) < 40)
    y, x = np.nonzero(vuoto == vuoto[im.height // 2, im.width // 2])
    return [round(float(v) * 100, 1) for v in (x.min() / im.width, y.min() / im.height, np.ptp(x) / im.width, np.ptp(y) / im.height)]


salva(ritaglio(86), 'scudo', 96)
salva(ritaglio(87), 'vita', 96)
for numero, nome, misure in ((88, 'cornice-eroe', (300, 402)), (89, 'cornice-classifica', (120, 120)), (90, 'cornice-prossimo', (132, None))):
    im = ritaglio(numero)
    salva(im, nome, *misure)
    print(nome, 'apertura %:', apertura(im))
salva(ritaglio(91), 'zona-vendi', 500)
salva(ritaglio(92, 'magenta'), 'veleno', 48)
salva(ritaglio(93), 'rinascita', 48)
salva(ritaglio(94), 'doppio', 48)
