"""Monta le immagini IA (compito 4B-2): dagli originali alle versioni leggere in public/immagini.

Uso: python3 strumenti/immagini.py CARTELLA_ORIGINALI [CARTELLA_CONTROLLO]
Servono Pillow, numpy, scipy, opencv. Gli originali vengono solo letti.
Se nella cartella ci sono file con "scenario-bosco" e "scenario-taverna" nel nome, vanno dietro i soggetti
magenta; altrimenti se ne ricava uno provvisorio dagli sfondi delle altre immagini.
"""
import json, re, sys, unicodedata
from pathlib import Path
import cv2
import numpy as np
from PIL import Image, ImageDraw, ImageEnhance
from scipy import ndimage

R = Path(__file__).resolve().parents[1]
SRC = Path(sys.argv[1])
CONTROLLO = Path(sys.argv[2]) if len(sys.argv) > 2 else None
OUT = R / 'public' / 'immagini'
ELENCO = json.loads((R / 'immagini-ia' / 'elenco.json').read_text())
RIUSATE = {1: 'riferimento-cornice', 6: 'riferimento-pulsante', 34: 'riferimento-topo'}


def trova():
    """numero -> file. Tollera spazi iniziali, doppia estensione e zeri mancanti; l'originale non si tocca."""
    per_nome = {}
    for f in SRC.iterdir():
        if f.name.startswith('.'):
            continue
        chiave = f.name.strip().split('.')[0]
        chiave = re.sub(r'^(\d)-', r'0\1-', chiave)
        per_nome.setdefault(chiave, []).append(f)
    trovati = {}
    for v in ELENCO:
        nome = v['file'].split('.')[0]
        c = per_nome.get(nome, [])
        if not c and v['n'] in RIUSATE:
            c = per_nome.get(RIUSATE[v['n']], [])
        if not c:  # numero scritto male (9- per 69-): si cerca il resto del nome
            coda = nome.split('-', 1)[1]
            c = [f for k, fs in per_nome.items() if k.split('-', 1)[-1] == coda for f in fs]
        assert len(c) == 1, f'{nome}: {len(c)} file'
        trovati[v['n']] = c[0]
    return trovati


FILE = trova()


def leggi(n):
    return np.asarray(Image.open(FILE[n]).convert('RGB'), dtype=np.float32)


# ---------- fondi a tinta unita ----------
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


def salva(im, percorso, q=82):
    p = OUT / percorso
    p.parent.mkdir(parents=True, exist_ok=True)
    im.save(p, 'WEBP', quality=q, alpha_quality=90, method=6)


def slug(nome):
    s = unicodedata.normalize('NFKD', nome).encode('ascii', 'ignore').decode().lower()
    return re.sub(r'[^a-z0-9]+', '-', s).strip('-')


# ---------- cornici: stessa tela, ovale nello stesso punto ----------
def foro(im):
    """Riquadro (x0, y0, x1, y1) della zona trasparente chiusa che sta nella parte alta, al centro."""
    a = np.asarray(im)[..., 3]
    zone, _ = ndimage.label(a < 128)
    H, W = a.shape
    z = zone[int(H * .35), W // 2]
    assert z and z != zone[0, 0], 'ovale non trovato'
    ys, xs = np.nonzero(zone == z)
    return xs.min(), ys.min(), xs.max() + 1, ys.max() + 1


def allinea(im, ovale, tela):
    """Scala (uguale nei due versi) e sposta finché l'ovale di `im` coincide con `ovale`."""
    x0, y0, x1, y1 = foro(im)
    X0, Y0, X1, Y1 = ovale
    s = ((X1 - X0) / (x1 - x0) * (Y1 - Y0) / (y1 - y0)) ** .5
    grande = im.convert('RGBa').resize((round(im.width * s), round(im.height * s)), Image.LANCZOS)
    out = Image.new('RGBa', tela)
    out.paste(grande, (round((X0 + X1) / 2 - s * (x0 + x1) / 2), round((Y0 + Y1) / 2 - s * (y0 + y1) / 2)))
    return out.convert('RGBA')


def ridotta(im, largo):
    return im.convert('RGBa').resize((largo, round(largo * im.height / im.width)), Image.LANCZOS).convert('RGBA')


def cornici(numeri, nomi, largo, cartella):
    pezzi = [scontorna(leggi(n), 'verde') for n in numeri]
    base = pezzi[0]
    ovale = foro(base)
    # tela comune: la prima immagine più un margine che contenga tutte le altre una volta allineate
    M = 80
    tela = (base.width + 2 * M, base.height + 2 * M)
    X0, Y0, X1, Y1 = (ovale[0] + M, ovale[1] + M, ovale[2] + M, ovale[3] + M)
    messi = [allinea(p, (X0, Y0, X1, Y1), tela) for p in pezzi]
    q = [m.getchannel('A').point(lambda v: 255 if v > 12 else 0).getbbox() for m in messi]
    cx = (X0 + X1) / 2
    meta = max(max(cx - b[0], b[2] - cx) for b in q) + 4
    taglio = (int(cx - meta), min(b[1] for b in q) - 4, int(cx + meta + .5), max(b[3] for b in q) + 4)
    for m, nome in zip(messi, nomi):
        salva(ridotta(m.crop(taglio), largo), f'{cartella}/{nome}.webp', 86)
    W, H = taglio[2] - taglio[0], taglio[3] - taglio[1]
    fori = []
    for m in messi:
        f = foro(m)
        fori.append([(f[0] - taglio[0]) / W, (f[1] - taglio[1]) / H, (f[2] - f[0]) / W, (f[3] - f[1]) / H])
    return {'proporzione': W / H, 'ovale': [round(float(v), 4) for v in np.mean(fori, axis=0)],
            'scarto': round(float(np.ptp(np.array(fori), axis=0).max()), 4)}


# ---------- scenari per i soggetti magenta ----------
def scenario(tipo):
    pronti = [f for f in SRC.iterdir() if f'scenario-{tipo}' in f.name.lower()]
    if pronti:
        return Image.open(pronti[0]).convert('RGB').resize((864, 1152), Image.LANCZOS), False
    # provvisorio: sfondo di un'immagine col soggetto sottile (cucchiaino / eroina col colapasta),
    # soggetto cancellato riempiendo dai lati, poi tutto sfocato
    n, ovali = {'bosco': (31, [(270, 140, 620, 1070), (220, 440, 660, 840), (130, 400, 460, 920)]),
                'taverna': (27, [(120, 90, 864, 1250), (170, 60, 720, 620)])}[tipo]
    px = leggi(n).astype(np.uint8)
    m = Image.new('L', (864, 1152))
    d = ImageDraw.Draw(m)
    for o in ovali:
        d.ellipse(o, fill=255)
    piccolo = cv2.resize(px, (216, 288), interpolation=cv2.INTER_AREA)
    mp = cv2.resize(np.asarray(m), (216, 288), interpolation=cv2.INTER_NEAREST)
    pieno = cv2.inpaint(piccolo, mp, 12, cv2.INPAINT_TELEA)
    pieno = cv2.GaussianBlur(pieno, (0, 0), 4)
    return Image.fromarray(cv2.resize(pieno, (864, 1152), interpolation=cv2.INTER_CUBIC)), True


def illustrazione(n, v):
    nome = v['file'].split('.')[0].split('-', 2)[2]
    if v['fondo'] == 'magenta':
        soggetto = scontorna(leggi(n), 'magenta')
        # Rosalinda e il cervo finiscono con un taglio in basso: si ingrandisce perché resti fuori dall'ovale
        ingrandisci, giu = {23: (1.22, 70), 48: (1.2, 95)}.get(n, (1, 0))
        s = soggetto.convert('RGBa').resize((round(864 * ingrandisci), round(1152 * ingrandisci)), Image.LANCZOS).convert('RGBA')
        dietro = scenario('taverna' if v['gruppo'] == 'Eroi e oste' else 'bosco')[0].convert('RGBA')
        strato = Image.new('RGBA', dietro.size)
        strato.paste(s, ((864 - s.width) // 2, (1152 - s.height) // 2 + giu))
        im = Image.alpha_composite(dietro, strato).convert('RGB')
    else:
        im = Image.open(FILE[n]).convert('RGB')
    if n == 34:  # il topo della prova ha un altro formato: taglio 3:4, un po' a destra per tenere il mestolo
        largo = round(im.height * 3 / 4)
        x = min(max(515 - largo // 2, 0), im.width - largo)
        im = im.crop((x, 0, x + largo, im.height))
    salva(im.resize((360, 480), Image.LANCZOS), f'arte/{nome}.webp', 80)


# ---------- pulsanti ----------
def premuto(im):
    rgb = ImageEnhance.Brightness(im.convert('RGB')).enhance(.78).convert('RGBA')
    rgb.putalpha(im.getchannel('A'))
    # più piccolo di poco e abbassato: sembra affondato
    s = ridotta(rgb, round(im.width * .965))
    out = Image.new('RGBA', im.size)
    out.paste(s, ((im.width - s.width) // 2, (im.height - s.height) // 2 + max(2, im.height // 60)))
    return out


def spento(im):
    grigio = ImageEnhance.Color(im.convert('RGB')).enhance(.08)
    grigio = ImageEnhance.Contrast(ImageEnhance.Brightness(grigio).enhance(.66)).enhance(.85).convert('RGBA')
    grigio.putalpha(im.getchannel('A'))
    return grigio


def ritaglia(im):
    return im.crop(im.getchannel('A').point(lambda v: 255 if v > 12 else 0).getbbox())


def pulsanti():
    dati = {}
    for n, nome, largo in [(6, 'menu', 480), (8, 'potenzia', 480), (9, 'ricambia', 480), (10, 'congela', 480),
                           (7, 'gioca', 360), (11, 'potere', 240)]:
        im = ridotta(ritaglia(scontorna(leggi(n), 'verde')), largo)
        for stato, f in [('normale', lambda x: x), ('premuto', premuto), ('spento', spento)]:
            salva(f(im), f'pulsanti/{nome}-{stato}.webp', 86)
        dati[nome] = list(im.size)
    return dati


def main():
    for v in ELENCO:
        if v['gruppo'] not in ('Cornici', 'Pulsanti', 'Simboli', 'Carte grandi', 'Fondi'):
            illustrazione(v['n'], v)
    geometria = {
        'cornici': cornici([1, 2, 3, 4, 5], ['provocazione', 'normale', 'scudo', 'dorata', 'dorata-provocazione'], 360, 'cornici'),
        'carte': cornici([17, 18], ['normale', 'dorata'], 520, 'carte'),
        'pulsanti': pulsanti(),
    }
    for n, nome in [(12, 'attacco'), (13, 'salute'), (14, 'armatura'), (15, 'livello'), (16, 'moneta')]:
        im = ritaglia(scontorna(leggi(n), 'verde'))
        lato = max(im.size)
        quadro = Image.new('RGBA', (lato, lato))
        quadro.paste(im, ((lato - im.width) // 2, (lato - im.height) // 2))
        salva(ridotta(quadro, 128), f'simboli/{nome}.webp', 86)
    for n, nome in [(19, 'tavolo'), (20, 'menu')]:
        salva(Image.open(FILE[n]).convert('RGB').resize((1280, 720), Image.LANCZOS), f'fondi/{nome}.webp', 80)
    provvisori = [t for t in ('bosco', 'taverna') if scenario(t)[1]]
    (R / 'src' / 'dati' / 'immagini.json').write_text(json.dumps(geometria, indent=1) + '\n')
    print(json.dumps(geometria), 'scenari provvisori:', provvisori)
    tot = sum(f.stat().st_size for f in OUT.rglob('*.webp'))
    print(len(list(OUT.rglob("*.webp"))), 'file,', tot // 1024, 'KB')
    if CONTROLLO:
        CONTROLLO.mkdir(parents=True, exist_ok=True)
        for t in ('bosco', 'taverna'):
            scenario(t)[0].save(CONTROLLO / f'scenario-{t}.jpg')
        # fogli di controllo: i ritagli su fondo scuro e chiaro, per vedere gli aloni
        for gruppo in ('cornici', 'carte', 'pulsanti', 'simboli'):
            fs = sorted((OUT / gruppo).glob('*.webp'))
            fs = [f for f in fs if gruppo != 'pulsanti' or 'normale' in f.name or 'menu' in f.name or 'gioca' in f.name]
            for tono, c in [('scuro', (10, 11, 52)), ('chiaro', (225, 225, 225))]:
                foglio = Image.new('RGB', (380 * 4, 560 * ((len(fs) + 3) // 4)), c)
                for i, f in enumerate(fs):
                    im = Image.open(f).convert('RGBA')
                    im.thumbnail((370, 550))
                    foglio.paste(im, (380 * (i % 4) + 5, 560 * (i // 4) + 5), im)
                if gruppo in ('pulsanti', 'simboli'):
                    foglio = foglio.crop(foglio.point(lambda v: v).getbbox() or (0, 0, *foglio.size))
                foglio.save(CONTROLLO / f'{gruppo}-{tono}.jpg', quality=90)


main()
