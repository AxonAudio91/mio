"""Monta le immagini delle fazioni e degli eroi nuovi (voci 102-111 tranne 101, 117-188).
Uso: python3 strumenti/fazioni-immagini.py CARTELLA_ORIGINALI
Gli originali vengono solo letti. I nomi possono avere spazi davanti o doppia estensione."""
import json, re, sys
from pathlib import Path
import numpy as np
from PIL import Image
from scontorno import scontorna

R = Path(__file__).resolve().parents[1]
SRC = Path(sys.argv[1])
OUT = R / 'public' / 'immagini'
ELENCO = {v['n']: v for v in json.loads((R / 'immagini-ia' / 'elenco.json').read_text())}


def trova(n):
    c = [f for f in SRC.iterdir() if re.match(rf'\s*{n}-', f.name)]
    assert len(c) == 1, f'{n}: {len(c)} file'
    return c[0]


def salva(im, percorso, q=82):
    p = OUT / percorso
    p.parent.mkdir(parents=True, exist_ok=True)
    im.save(p, 'WEBP', quality=q, alpha_quality=92, method=6)


def ritagliata(n):
    im = scontorna(np.asarray(Image.open(trova(n)).convert('RGB'), dtype=np.float32), 'verde')
    return im.crop(im.getchannel('A').point(lambda v: 255 if v > 12 else 0).getbbox())


def ridotta(im, largo):
    return im.convert('RGBa').resize((largo, round(largo * im.height / im.width)), Image.LANCZOS).convert('RGBA')


def quadrata(im, lato):
    m = max(im.size)
    q = Image.new('RGBA', (m, m))
    q.paste(im, ((m - im.width) // 2, (m - im.height) // 2))
    return ridotta(q, lato)


# creature, gettoni ed eroi: stesso formato delle illustrazioni di prima
for n in range(121, 189):
    nome = ELENCO[n]['file'].split('.')[0].split('-', 2)[2]
    salva(Image.open(trova(n)).convert('RGB').resize((360, 480), Image.LANCZOS), f'arte/{nome}.webp', 80)
# icone dei poteri e del menu
for n in [*range(105, 112), *range(117, 121)]:
    nome = ELENCO[n]['file'].split('.')[0].split('-', 2)[2]
    cartella = 'poteri' if n < 112 else 'menu'
    nome = 'conto' if n == 111 else nome.removeprefix('potere-')
    salva(quadrata(ritagliata(n), 192), f'{cartella}/{nome}.webp', 90)
salva(ridotta(ritagliata(102), 480), 'interfaccia/targhetta.webp', 90)
salva(ridotta(ritagliata(103), 360), 'interfaccia/casella.webp', 90)
salva(Image.open(trova(104)).convert('RGB').resize((1280, 720), Image.LANCZOS), 'fondi/sala.webp', 80)
