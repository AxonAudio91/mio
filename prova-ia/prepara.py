# Costruisce index.html (pagina di prova del compito 1B) dalle immagini in originali/.
# Toglie il verde, poi mette tutto in un file solo. Serve solo a chi sviluppa: python3 prepara.py
import base64, io, re
from pathlib import Path
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage

QUI = Path(__file__).parent
PROPOSTE = (QUI.parent / 'proposte' / 'index.html').read_text()


def scontorna(nome):
    """Verde -> trasparente. L'opacità segue quanto verde resta nel pixel; il riflesso verde sui bordi si toglie."""
    px = np.asarray(Image.open(QUI / 'originali' / nome).convert('RGB'), dtype=np.float32)
    fondo = np.median(np.concatenate([px[:20].reshape(-1, 3), px[-20:].reshape(-1, 3)]), axis=0)
    verde = px[..., 1] - np.maximum(px[..., 0], px[..., 2])
    pieno = fondo[1] - max(fondo[0], fondo[2])
    a = 1 - np.clip((verde - 8) / (pieno - 40), 0, 1)
    colore = (px - (1 - a[..., None]) * fondo) / np.maximum(a, .05)[..., None]
    colore = np.clip(colore, 0, 255)
    colore[..., 1] = np.minimum(colore[..., 1], np.maximum(colore[..., 0], colore[..., 2]))
    # mezzo pixel di margine in meno, per non lasciare aloni
    stretto = ndimage.minimum_filter(a, size=3)
    a = (a + stretto) / 2
    a[a < .04] = 0
    colore[a == 0] = 0
    return Image.fromarray(np.dstack([colore, a * 255]).round().astype(np.uint8), 'RGBA')


def uri(im, q=90):
    b = io.BytesIO()
    im.save(b, 'WEBP', quality=q, alpha_quality=100, method=6)
    return 'data:image/webp;base64,' + base64.b64encode(b.getvalue()).decode()


def dalle_proposte(nome):
    # nel file le tre proposte sono in ordine: la terza è lo stile scelto
    return re.findall(r'--%s:url\((data:image/webp;base64,[^)]+)\)' % nome, PROPOSTE)[2]


pulsante = scontorna('pulsante.webp')
pulsante = pulsante.crop(pulsante.getbbox())

cornice = scontorna('cornice-provocazione.webp')
cornice = cornice.crop(cornice.getbbox())
W, H = cornice.size
# il foro: la zona trasparente che contiene il centro
zone, _ = ndimage.label(np.asarray(cornice)[..., 3] < 128)
foro = zone == zone[H // 2, W // 2]
ys, xs = np.nonzero(foro)
x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1
# la creatura sta sotto la cornice, ritagliata sul foro allargato di qualche pixel
maschera = Image.fromarray((foro * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(13))
x0, y0, x1, y1 = x0 - 6, y0 - 6, x1 + 6, y1 + 6
crea = Image.open(QUI / 'originali' / 'creatura.webp').convert('RGB')
alto = crea.height - 10
largo = round(alto * (x1 - x0) / (y1 - y0))
sx = min(max(515 - largo // 2, 0), crea.width - largo)   # 515: un po' a destra del muso, per tenere il mestolo
dentro = crea.crop((sx, 10, sx + largo, crea.height)).resize((x1 - x0, y1 - y0), Image.LANCZOS)
pezzo = Image.new('RGBA', (W, H))
pezzo.paste(dentro, (x0, y0))
pezzo.putalpha(maschera)
pezzo.alpha_composite(cornice)

font = ''.join(re.findall(r"@font-face\{font-family:'(?:Philosopher|Metamorphous)'[^}]*\}", PROPOSTE))
html = (QUI / 'modello.html').read_text()
for chiave, valore in {
    'CARATTERI': font,
    'PULSANTE': uri(pulsante), 'PW': str(pulsante.width), 'PH': str(pulsante.height),
    'CORNICE': uri(cornice.resize((600, round(600 * H / W)), Image.LANCZOS)),
    'PEZZO': uri(pezzo.resize((600, round(600 * H / W)), Image.LANCZOS)),
    'CW': str(W), 'CH': str(H),
    'TAVOLO': dalle_proposte('tav'), 'ATT': dalle_proposte('att'), 'SAL': dalle_proposte('sal'), 'LIV': dalle_proposte('liv'),
}.items():
    html = html.replace('%%' + chiave + '%%', valore)
assert '%%' not in html.replace('100%%', '')
(QUI / 'index.html').write_text(html)
print('index.html', len(html) // 1024, 'KB', 'pulsante', pulsante.size, 'cornice', (W, H), 'foro', (x0, y0, x1, y1))
