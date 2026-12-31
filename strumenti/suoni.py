"""Prepara i suoni e le musiche del gioco in public/suoni.

Uso: python3 strumenti/suoni.py CARTELLA_KENNEY
CARTELLA_KENNEY contiene i pacchetti CC0 kenney_rpgaudio, kenney_casinoaudio, kenney_impactsounds e
kenney_interfacesounds (fonti e licenze in docs/CREDITI.md). Le campanelle e le due musiche sono invece
calcolate qui, nota per nota: sono originali. Servono numpy e ffmpeg."""
import pathlib, subprocess, sys
import numpy as np

R = pathlib.Path(__file__).resolve().parents[1]
FUORI = R / "public" / "suoni"; FUORI.mkdir(parents=True, exist_ok=True)
KENNEY = pathlib.Path(sys.argv[1])
SR = 32000
caso = np.random.default_rng(7)

def leggi(nome):
    pacco, file = nome.split("/")
    cartella = {"rpg": "rpgaudio", "casino": "casinoaudio", "interface": "interfacesounds"}.get(pacco, pacco)
    p = KENNEY / f"kenney_{cartella}" / "Audio" / f"{file}.ogg"
    dati = subprocess.run(["ffmpeg", "-v", "error", "-i", str(p), "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"],
                          check=True, capture_output=True).stdout
    x = np.frombuffer(dati, np.float32).astype(np.float64)
    # via il silenzio prima e dopo: il suono deve partire insieme al gesto
    su = np.flatnonzero(np.abs(x) > 0.012 * np.abs(x).max())
    return x[max(0, su[0] - 40): su[-1] + 200]

def scrivi(nome, x, volume, banda="56k"):
    x = x / max(1e-9, np.abs(x).max()) * volume
    n = min(len(x) // 2, int(SR * 0.008))
    x[-n:] *= np.linspace(1, 0, n)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-",
                    "-codec:a", "libmp3lame", "-b:a", banda, "-map_metadata", "-1", str(FUORI / f"{nome}.mp3")],
                   input=x.astype(np.float32).tobytes(), check=True)

def monta(*pezzi):
    """Ogni pezzo è (ritardo in secondi, segnale, peso)."""
    fine = max(int(r * SR) + len(s) for r, s, _ in pezzi)
    x = np.zeros(fine)
    for r, s, peso in pezzi:
        i = int(r * SR)
        x[i:i + len(s)] += s / max(1e-9, np.abs(s).max()) * peso
    return x

# ——— Strumenti calcolati ———
nota = lambda n: 440 * 2 ** ((n - 69) / 12)  # numero MIDI -> Hz
tempo = lambda d: np.arange(int(d * SR)) / SR

def campana(n, d=0.9):
    t = tempo(d); f = nota(n)
    x = sum(a * np.sin(2 * np.pi * f * k * t) * np.exp(-t * v) for k, a, v in [(1, 1, 4), (2.76, .42, 7), (5.4, .18, 11), (2, .2, 6)])
    return x * np.minimum(1, t / 0.004)

def corda(n, d=1.6, chiara=0.5):
    """Corda pizzicata (Karplus-Strong), per liuto e arpa."""
    f = nota(n); p = int(round(SR / f)); tot = int(d * SR)
    anello = caso.uniform(-1, 1, p)
    for _ in range(int((1 - chiara) * 6)):
        anello = (anello + np.roll(anello, 1)) / 2
    x = np.zeros(tot)
    x[:p] = anello
    decadi = 0.996
    for i in range(p, tot, p):
        pezzo = anello = decadi * (anello + np.roll(anello, -1)) / 2
        x[i:i + p] = pezzo[:tot - i]
    return x

def tappeto(note, d):
    t = tempo(d)
    x = sum(np.sin(2 * np.pi * nota(n) * s * t + caso.uniform(0, 6)) for n in note for s in (0.997, 1, 1.004))
    x += 0.25 * sum(np.sin(2 * np.pi * nota(n) * 2 * t) for n in note)
    a = min(1.2, d / 3)
    return x * np.minimum(1, t / a) * np.minimum(1, (d - t) / a)

def flauto(n, d):
    t = tempo(d); f = nota(n)
    fase = 2 * np.pi * f * t + 0.12 * np.sin(2 * np.pi * 5 * t) * np.minimum(1, t / 0.4) * f / 110
    x = np.sin(fase) + 0.18 * np.sin(2 * fase) + 0.05 * np.sin(3 * fase)
    return x * np.minimum(1, t / 0.09) * np.minimum(1, (d - t) / 0.18)

def legnetto(d=0.09, f=820):
    t = tempo(d)
    return (np.sin(2 * np.pi * f * t) + 0.5 * caso.uniform(-1, 1, len(t))) * np.exp(-t * 70)

def salita(da, a, d, soffio=0.0):
    t = tempo(d)
    f = da * (a / da) ** (t / d)
    x = np.sin(2 * np.pi * np.cumsum(f) / SR)
    x = (1 - soffio) * x + soffio * caso.uniform(-1, 1, len(t))
    return x * np.sin(np.pi * t / d) ** 2

def eco(x, d=1.2, quanto=0.28):
    t = tempo(d)
    coda = caso.uniform(-1, 1, len(t)) * np.exp(-t * 4.5)
    coda = np.convolve(coda, np.ones(6) / 6, "same")
    n = len(x) + len(coda)
    y = np.fft.irfft(np.fft.rfft(x, n) * np.fft.rfft(coda, n), n)
    return np.concatenate([x, np.zeros(len(coda))]) + quanto * y / max(1e-9, np.abs(y).max()) * np.abs(x).max()

# ——— Effetti ———
k = leggi
EFFETTI = {
    # comandi
    "tocco": (monta((0, k("interface/click_002"), 1), (0, legnetto(.05, 620), .5)), .45),
    "no": (k("interface/error_004"), .35),
    "tic": (monta((0, k("interface/tick_001"), 1), (0, legnetto(.04, 1150), .7)), .4),
    "rullo": (legnetto(.035, 480), .25),
    # reclutamento
    "compra": (monta((0, k("rpg/handleCoins2"), 1), (.09, k("casino/cardSlide1"), .7)), .8),
    "vendi": (monta((0, k("casino/chipsHandle1"), .8), (.06, k("rpg/handleCoins2"), 1)), .8),
    "monete": (monta((0, k("casino/chipsStack1"), 1), (.08, campana(88, .4), .35)), .65),
    "potenzia": (eco(monta((0, k("impactsounds/impactMetal_light_000"), .5), (0, salita(180, 720, .45), .5), (.22, campana(72), .8), (.34, campana(79), .9)), .8), .8),
    "ricambia": (monta((0, k("casino/cardFan1"), 1), (.12, k("casino/cardShove1"), .7)), .7),
    "congela": (eco(monta((0, k("impactsounds/impactGlass_light_000"), .9), (0, salita(2400, 900, .5, .5), .25), (.06, campana(96, .5), .5), (.14, campana(91, .6), .45)), .9), .65),
    "scongela": (monta((0, k("interface/glass_006"), 1), (.05, salita(700, 1700, .25), .3)), .5),
    "gioca": (monta((0, k("impactsounds/impactPlank_medium_000"), .9), (0, k("impactsounds/impactSoft_heavy_000"), .8), (.02, k("casino/cardPlace1"), .5)), .8),
    "potenziata": (monta((0, campana(84, .5), 1), (.07, campana(91, .6), .8)), .35),
    "tripla": (eco(monta(*[(i * .11, campana(n, .8), .8) for i, n in enumerate([72, 76, 79, 84, 88])], (.55, campana(96, 1.2), .6), (0, salita(200, 1400, .6, .15), .3))), .85),
    "dorata": (eco(monta((0, k("impactsounds/impactBell_heavy_000"), .5), *[(.05 + i * .06, campana(n, 1.1), .6) for i, n in enumerate([67, 74, 79, 83, 86, 91])])), .85),
    "magia": (eco(monta((0, salita(320, 1900, .5, .2), .5), *[(.1 + i * .05, campana(n, .5), .55) for i, n in enumerate([81, 88, 85, 93])])), .7),
    # combattimento
    "battaglia": (eco(monta((0, k("impactsounds/impactBell_heavy_000"), 1), (0, k("impactsounds/impactPlank_medium_000"), .7), (.18, k("impactsounds/impactWood_heavy_000"), .8))), .8),
    "carica": (monta((0, salita(160, 520, .22, .75), 1)), .4),
    "colpo": (monta((0, k("impactsounds/impactPunch_medium_000"), 1), (0, k("impactsounds/impactWood_heavy_000"), .4)), .85),
    "scudo": (k("impactsounds/impactGlass_medium_000"), .7),
    "veleno": (monta(*[(i * .07, salita(f, f * 2.2, .09), .8) for i, f in enumerate([260, 340, 220, 400, 300])]), .5),
    "morte": (monta((0, k("impactsounds/impactSoft_heavy_000"), 1), (.03, salita(420, 90, .35, .35), .5)), .6),
    "evoca": (monta((0, k("interface/drop_002"), 1), (.02, campana(79, .4), .5)), .55),
    "rinascita": (eco(monta((0, salita(220, 880, .5), .7), (.3, campana(84), .8)), .9), .6),
    "colpo-eroe": (monta((0, k("impactsounds/impactPunch_heavy_000"), 1), (0, k("impactsounds/impactWood_heavy_000"), .7), (0, salita(130, 45, .4), .9)), .95),
    # esiti
    "turno-vinto": (eco(monta(*[(i * .12, campana(n, .7), .8) for i, n in enumerate([72, 76, 79])])), .6),
    "turno-perso": (eco(monta((0, corda(55, .9), 1), (.22, corda(51, 1.1), .9))), .6),
    "vittoria": (eco(monta(*[(r, flauto(n, d), .5) for r, n, d in [(0, 72, .18), (.18, 72, .18), (.36, 72, .18), (.54, 76, .42), (.96, 74, .2), (1.16, 76, .2), (1.36, 79, 1.1)]],
                           *[(r, campana(n, 1.2), .5) for r, n in [(.54, 84), (1.36, 88), (1.5, 91), (1.64, 96)]],
                           *[(r, corda(n, 1.4), .7) for r, n in [(0, 48), (.54, 52), (.96, 55), (1.36, 48), (1.38, 55), (1.4, 64)]]), 1.6), .85),
    "sconfitta": (eco(monta(*[(r, flauto(n, d), .5) for r, n, d in [(0, 67, .45), (.5, 65, .45), (1.0, 63, .45), (1.5, 60, 1.2)]],
                            *[(r, corda(n, 1.6, .25), .7) for r, n in [(0, 48), (.5, 46), (1.0, 44), (1.5, 36)]]), 1.6), .75),
}
for nome, (x, volume) in EFFETTI.items():
    scrivi(nome, np.copy(x), volume)

# ——— Musiche ———
# Sono cicli: ciò che sborda dalla fine rientra dall'inizio (anche l'eco), così non si sente la giuntura.
# Il file contiene un secondo in più prima e dopo: il gioco ripete solo la parte centrale (MARGINE in audio.ts).
MARGINE = 1.0

def ciclo(durata, pezzi, coda=2.2, quanto=0.3):
    n = int(durata * SR); x = np.zeros(n)
    for r, s, peso in pezzi:
        s = s / max(1e-9, np.abs(s).max()) * peso
        i = int(r * SR) % n
        idx = (i + np.arange(len(s))) % n
        np.add.at(x, idx, s)
    t = tempo(coda)
    stanza = np.zeros(n)
    stanza[:len(t)] = np.convolve(caso.uniform(-1, 1, len(t)) * np.exp(-t * 3), np.ones(9) / 9, "same")
    y = np.fft.irfft(np.fft.rfft(x) * np.fft.rfft(stanza), n)
    x = x + quanto * y / np.abs(y).max() * np.abs(x).max()
    m = int(MARGINE * SR)
    return np.concatenate([x[-m:], x, x[:m]])

def musica(nome, x, volume):
    x = x / np.abs(x).max() * volume
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-",
                    "-codec:a", "libmp3lame", "-b:a", "64k", "-map_metadata", "-1", str(FUORI / f"{nome}.mp3")],
                   input=x.astype(np.float32).tobytes(), check=True)
    print(f"{nome}: ciclo di {len(x) / SR - 2 * MARGINE:.3f} s")

# Menu, «La lanterna sul sentiero»: lenta, arpa e flauto, in re dorico. 16 battute di 3/4.
bt = 60 / 76; battuta = 3 * bt
accordi = [(50, 57, 62, 65), (48, 55, 60, 64), (43, 55, 59, 62), (50, 57, 62, 65),
           (53, 57, 60, 65), (48, 55, 60, 64), (43, 55, 59, 62), (45, 57, 60, 64)] * 2
pezzi = []
for b, (basso, *voci) in enumerate(accordi):
    t0 = b * battuta
    pezzi.append((t0, tappeto(voci, battuta * 1.35), .16))
    pezzi.append((t0, corda(basso, 2.6, .25), .5))
    for i, n in enumerate([voci[0], voci[1], voci[2], voci[1] + 12, voci[2], voci[1]]):
        pezzi.append((t0 + i * bt / 2, corda(n + 12 if b >= 8 and i == 3 else n, 1.5), .28 if i else .36))
melodia = [(8, 0, 74, 2), (8, 2, 77, 1), (9, 0, 76, 3), (10, 0, 74, 1), (10, 1, 71, 2), (11, 0, 69, 3),
           (12, 0, 77, 2), (12, 2, 81, 1), (13, 0, 79, 2), (13, 2, 76, 1), (14, 0, 74, 1.5), (14, 1.5, 71, 1.5), (15, 0, 76, 3),
           (4, 0, 69, 3), (6, 0, 67, 1.5), (7, 0, 64, 2.5)]
pezzi += [(b * battuta + q * bt, flauto(n, l * bt * 1.05), .2) for b, q, n, l in melodia]
musica("musica-menu", ciclo(16 * battuta, pezzi), .6)

# Tavolo, «Sera alla taverna»: un liuto quieto con un passo leggero, in la minore. 16 battute di 4/4.
bt = 60 / 92; battuta = 4 * bt
giro = [(45, 57, 60, 64), (41, 57, 60, 65), (48, 55, 60, 64), (43, 55, 59, 62),
        (45, 57, 60, 64), (50, 57, 62, 65), (40, 56, 59, 64), (45, 57, 60, 64)]
pezzi = []
temi = [[(0, 76), (1.5, 72), (2, 74), (3, 72)], [(0, 69), (2, 72), (3.5, 74)], [(0, 76), (1, 79), (2.5, 76)], [(0, 74), (1.5, 71), (3, 67)],
        [(0, 69), (.5, 72), (2, 76)], [(0, 77), (1.5, 74), (3, 69)], [(0, 71), (2, 68), (3, 71)], [(0, 69)]]
for b in range(16):
    basso, *voci = giro[b % 8]
    t0 = b * battuta
    pezzi.append((t0, tappeto(voci, battuta * 1.3), .09))
    for q, n, peso in [(0, basso, .55), (2, basso + 7, .4)]:
        pezzi.append((t0 + q * bt, corda(n, 1.4, .2), peso))
    for q in (1, 3):
        pezzi += [(t0 + q * bt + i * .014, corda(n, .8, .4), .12) for i, n in enumerate(voci)]
    for q in (0, 1.5, 2, 3):
        pezzi.append((t0 + q * bt, legnetto(.08, 300 if q in (0, 2) else 520), .07))
    if b % 8 >= 4 or b >= 8:
        pezzi += [(t0 + q * bt, corda(n, 1.3, .65), .26) for q, n in temi[b % 8]]
musica("musica-tavolo", ciclo(16 * battuta, pezzi, 1.6, .22), .55)
print(f"{len(EFFETTI)} effetti, {sum(f.stat().st_size for f in FUORI.glob('*.mp3')) // 1024} KB in tutto")
