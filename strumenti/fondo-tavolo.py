"""Taglia il tavolo disegnato con l'IA (1493x640) nei pezzi che il gioco ricompone senza deformarlo:
fascia alta e fascia bassa (trasparenti oltre il bordo di legno), fascia centrale e muri ai lati.
Uso: python3 strumenti/fondo-tavolo.py originale.jpg"""
import pathlib, sys
from PIL import Image, ImageChops, ImageDraw

R = pathlib.Path(__file__).resolve().parents[1] / "public/immagini/tavolo"
im = Image.open(sys.argv[1]).convert("RGBA").resize((1493, 640), Image.LANCZOS)

# Il contorno verso il centro di metà bordo (da sinistra alla mezzeria a x = 748); l'altra metà è allo specchio.
ALTO = [(0, 173), (532, 172), (557, 167), (595, 158), (625, 147), (655, 134), (668, 138), (681, 150), (683, 167), (748, 167)]
BASSO = [(0, 469), (535, 471), (570, 476), (607, 488), (645, 505), (660, 510), (681, 506), (695, 492), (699, 486), (715, 482), (735, 470), (748, 467)]
def intero(meta): return meta + [(1496 - x, y) for x, y in reversed(meta)]

def fascia(contorno, y1, y2, sopra):
    s = 4  # disegnata più grande e poi ridotta: il taglio resta liscio
    m = Image.new("L", (1493 * s, 640 * s), 0)
    bordo = [(x * s, y * s) for x, y in intero(contorno)]
    chiusa = [(1493 * s, 0), (0, 0)] if sopra else [(1493 * s, 640 * s), (0, 640 * s)]
    ImageDraw.Draw(m).polygon(bordo + chiusa, fill=255)
    f = im.copy(); f.putalpha(m.resize(im.size, Image.LANCZOS))
    return f.crop((0, y1, 1493, y2))

def salva(f, nome): f.save(R / f"{nome}.webp", quality=88, method=6)

for nome, f in [("alto", fascia(ALTO, 12, 176, True)), ("basso", fascia(BASSO, 464, 628, False))]:
    # I lati arrivano fin dove il bordo è dritto; il pezzo di mezzo, sopra, sfuma ai fianchi per non mostrare la giuntura.
    for pezzo, x1, x2 in [("sx", 0, 520), ("centro", 400, 1096), ("dx", 976, 1493), ("riempi", 158, 236)]:
        p = f.crop((x1, 0, x2, f.height))
        if pezzo == "centro":
            sfuma = Image.new("L", p.size, 255); d = ImageDraw.Draw(sfuma)
            for x in range(48):
                for c in (x, p.width - 1 - x): d.line([(c, 0), (c, p.height)], fill=round(255 * x / 47))
            p.putalpha(ImageChops.multiply(p.getchannel("A"), sfuma))
        salva(p, f"{nome}-{pezzo}")
salva(im.crop((20, 172, 1473, 470)).convert("RGB"), "mezzo")
salva(im.crop((0, 200, 22, 440)).convert("RGB"), "muro-sx")
salva(im.crop((1471, 200, 1493, 440)).convert("RGB"), "muro-dx")
