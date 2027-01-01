"""Monta le immagini della locanda e il tavolo (compito 5B): dagli originali alle versioni leggere in public/immagini/locanda e /tavolo.

Uso: python3 strumenti/locanda.py CARTELLA_ORIGINALI
Servono Pillow, numpy, scipy. Gli originali (80-locanda-nicchia … 94-segno-doppio) vengono solo letti.
"""
import sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageChops, ImageDraw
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

# La nicchia: restano arco, colonne e bancone. Tutto l'interno si apre, così l'oste si vede grande.
nicchia = leggi(80)
s = nicchia.width / 1408  # le misure sotto sono prese sull'originale largo 1408
dentro = Image.new('L', (nicchia.width * 4, nicchia.height * 4), 0)
d = ImageDraw.Draw(dentro)
P = lambda *v: [x * s * 4 for x in v]
d.ellipse(P(484, 134, 930, 590), fill=255)
d.rectangle(P(484, 362, 930, 593), fill=255)
dentro = dentro.resize(nicchia.size, Image.LANCZOS)
nicchia.putalpha(ImageChops.multiply(nicchia.getchannel('A'), ImageChops.invert(dentro)))
b = riquadro(nicchia)
taglio = nicchia.crop(b)
salva(taglio, 'nicchia', 300, round(300 * taglio.height / taglio.width / 1.1))  # appena più larga
# dove sta l'apertura, in parti della nicchia: serve al foglio di stile
print('apertura %:', [round(float(v) * 100, 1) for v in ((484 * s - b[0]) / taglio.width, (134 * s - b[1]) / taglio.height,
                                                         446 * s / taglio.width, 459 * s / taglio.height)])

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
