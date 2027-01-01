"""Toglie il fondo a tinta unita (verde o magenta) dalle immagini IA."""
import numpy as np
from PIL import Image
from scipy import ndimage


def scontorna(px, tinta, togli=()):
    """Fondo verde o magenta -> trasparente. Si lavora solo vicino al fondo vero, così il viola e il
    verde dei soggetti restano interi; sul bordo si toglie il riflesso della tinta."""
    r, g, b = px[..., 0], px[..., 1], px[..., 2]
    quanta = g - np.maximum(r, b) if tinta == 'verde' else np.minimum(r, b) - g
    pieno = np.percentile(quanta, 99)
    fondo = np.median(px[quanta > pieno * .9], axis=0)
    seme = quanta > pieno * .6
    vicino = ndimage.binary_dilation(seme, iterations=4)
    a = 1 - np.clip((quanta - 20) / (pieno * .85 - 20), 0, 1)
    a[~vicino] = 1
    colore = (px - (1 - a[..., None]) * fondo) / np.maximum(a, .15)[..., None]
    colore = np.clip(colore, 0, 255)
    bordo = ndimage.binary_dilation(seme, iterations=7)
    if tinta == 'verde':
        limite = np.maximum(colore[..., 0], colore[..., 2])
        colore[..., 1] = np.where(bordo, np.minimum(colore[..., 1], limite), colore[..., 1])
    else:
        troppo = np.clip(np.minimum(colore[..., 0], colore[..., 2]) - colore[..., 1], 0, None) * bordo
        colore[..., 0] -= troppo
        colore[..., 2] -= troppo
    # un pixel di margine in meno: niente aloni della compressione
    a = (a + 2 * ndimage.minimum_filter(a, size=3)) / 3
    a[a < .08] = 0
    colore[a == 0] = 0
    return Image.fromarray(np.dstack([colore, a * 255]).round().astype(np.uint8), 'RGBA')
