"""Monta i pezzi del compito 5C (fondo verde): Finestra, Tassello e icona della Mestolata.
Uso: python3 strumenti/coerenza-immagini.py finestra.jpg tassello.jpg potere-mestolata.jpg
Finestra e Tassello si allungano a nove pezzi: gli angoli restano interi e le strisce in mezzo sono
ricavate da un tratto pulito, così allungandole non si deforma nulla."""
import sys
from pathlib import Path
import numpy as np
from PIL import Image
from scipy import ndimage
from scontorno import scontorna

OUT = Path(__file__).resolve().parents[1] / 'public' / 'immagini'


def apri(file):
    im = scontorna(np.asarray(Image.open(file).convert('RGB'), dtype=np.float32), 'verde')
    return im.crop(im.getchannel('A').point(lambda v: 255 if v > 12 else 0).getbbox())


def liscia(im, dentro):
    """Toglie venature e crepe dal fondo scuro del tassello (dentro il filo d'argento, `dentro` punti
    dal bordo): allungate si vedrebbero deformate, e dietro una scritta disturbano."""
    px = np.array(im).astype(np.float32)
    H, W = px.shape[:2]
    scuro = np.zeros((H, W), bool)
    scuro[dentro:H - dentro, dentro:W - dentro] = True
    scuro &= px[..., :3].max(2) < 118
    tinta = np.median(px[scuro][:, :3], axis=0)
    m = ndimage.gaussian_filter(ndimage.binary_opening(scuro, iterations=1).astype(np.float32), 1.5)[..., None]
    px[..., :3] = px[..., :3] * (1 - m) + tinta * m
    return Image.fromarray(px.round().astype(np.uint8), 'RGBA')


def nove(im, angolo, tratto, mezzo):
    """Angoli interi e, in mezzo, un tratto pulito lungo `mezzo` preso a partire da `tratto` (x, y)."""
    W, H = im.size
    xs = [(0, angolo), (tratto[0], tratto[0] + mezzo), (W - angolo, W)]
    ys = [(0, angolo), (tratto[1], tratto[1] + mezzo), (H - angolo, H)]
    out = Image.new('RGBA', (2 * angolo + mezzo, 2 * angolo + mezzo))
    dove = [0, angolo, angolo + mezzo]
    for i, (x0, x1) in enumerate(xs):
        for j, (y0, y1) in enumerate(ys):
            out.paste(im.crop((x0, y0, x1, y1)), (dove[i], dove[j]))
    # il centro è la tinta media del fondo: si può allungare quanto si vuole
    tinta = np.median(np.asarray(im.crop((angolo, angolo, W - angolo, H - angolo))).reshape(-1, 4), axis=0)
    centro = Image.new('RGBA', (mezzo, mezzo), tuple(int(v) for v in tinta))
    # sfumatura di 12 punti verso le strisce, perché non si veda lo stacco
    a = np.ones((mezzo, mezzo), np.float32)
    rampa = np.clip((np.arange(mezzo) + 1) / 12, 0, 1)
    rampa = np.minimum(rampa, rampa[::-1])
    a *= np.minimum(rampa[None, :], rampa[:, None])
    sotto = out.crop((angolo, angolo, angolo + mezzo, angolo + mezzo))
    centro.putalpha(Image.fromarray((a * 255).astype(np.uint8)))
    sotto.alpha_composite(centro)
    out.paste(sotto, (angolo, angolo))
    return out, tuple(int(v) for v in tinta)


def salva(im, percorso, largo):
    p = OUT / percorso
    p.parent.mkdir(parents=True, exist_ok=True)
    im.convert('RGBa').resize((largo, round(largo * im.height / im.width)), Image.LANCZOS).convert('RGBA').save(
        p, 'WEBP', quality=90, alpha_quality=95, method=6)
    print(percorso, im.size, '->', largo, p.stat().st_size // 1024, 'KB')


if __name__ == '__main__':
    finestra, tassello, mestolata = sys.argv[1:4]
    f, tinta = nove(apri(finestra), 150, (400, 300), 100)
    print('finestra', f.size, tinta)
    salva(f, 'interfaccia/finestra.webp', 300)  # tre quarti: angolo 112 punti
    t, tinta = nove(liscia(apri(tassello), 66), 240, (330, 470), 60)
    print('tassello', t.size, tinta)
    salva(t, 'interfaccia/tassello.webp', 180)  # un terzo: angolo 80 punti su 180
    icona = apri(mestolata)
    lato = max(icona.size)
    q = Image.new('RGBA', (lato, lato))
    q.paste(icona, ((lato - icona.width) // 2, (lato - icona.height) // 2))
    salva(q, 'poteri/mestolata.webp', 192)
