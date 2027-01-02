"""Monta l'icona dell'app (immagine 112, quadrata) in public/icone.
Uso: python3 strumenti/icone.py icona-gioco.jpg

Android ritaglia l'icona «maschera» anche a cerchio: tutto ciò che conta deve stare entro il 40% del lato
dal centro. Perciò lì il disegno è rimpicciolito e il cielo intorno prolungato. L'iPhone arrotonda solo
gli angoli: basta un piccolo margine. Per il computer e la scheda del browser il disegno resta intero."""
import sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageFilter, ImageOps

OUT = Path(__file__).resolve().parents[1] / 'public' / 'icone'
LATO = 1024


def con_margine(im, scala):
    """Il disegno rimpicciolito di `scala`, col cielo prolungato dai bordi e sfumato senza stacco."""
    piccolo = round(LATO * scala)
    p = im.resize((piccolo, piccolo), Image.LANCZOS)
    m = (LATO - piccolo) // 2
    resto = LATO - piccolo - m
    sotto = Image.fromarray(np.pad(np.asarray(p), ((m, resto), (m, resto), (0, 0)), 'edge'))
    sotto = sotto.filter(ImageFilter.GaussianBlur(28))
    rampa = np.clip(np.minimum(np.arange(piccolo), np.arange(piccolo)[::-1]) / 50, 0, 1)
    alfa = Image.fromarray((np.minimum(rampa[None, :], rampa[:, None]) * 255).astype(np.uint8))
    sotto.paste(p, (m, m), alfa)
    return sotto


if __name__ == '__main__':
    im = ImageOps.exif_transpose(Image.open(sys.argv[1])).convert('RGB').resize((LATO, LATO), Image.LANCZOS)
    for nome, lato, scala in [('icona-192', 192, 1), ('icona-512', 512, 1), ('icona-maschera-512', 512, .70), ('icona-apple-180', 180, .93)]:
        tela = im if scala == 1 else con_margine(im, scala)
        tela.resize((lato, lato), Image.LANCZOS).save(OUT / f'{nome}.png', optimize=True)
