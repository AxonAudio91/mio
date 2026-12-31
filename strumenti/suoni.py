"""Prepara i suoni e le musiche del gioco in public/suoni.

Uso: python3 strumenti/suoni.py CARTELLA_KENNEY
CARTELLA_KENNEY contiene i pacchetti CC0 kenney_rpgaudio, kenney_casinoaudio, kenney_impactsounds e
kenney_interfacesounds (fonti e licenze in docs/CREDITI.md). Gli strumenti d'epoca, le fanfare e le tre musiche sono invece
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

# ——— Strumenti d'epoca ———
def filtro(x, basso=0.0, alto=16000.0):
    """Tiene le frequenze tra `basso` e `alto`, con bordi morbidi."""
    fr = np.fft.rfftfreq(len(x), 1 / SR)
    g = 1 / (1 + (fr / alto) ** 4)
    if basso: g *= 1 - 1 / (1 + (fr / basso) ** 4)
    return np.fft.irfft(np.fft.rfft(x) * g, len(x))

def corno(n, d=0.8):
    """Corno da guerra: ricco di armoniche, con l'attacco che sale."""
    t = tempo(d); f = nota(n) * (1 - 0.06 * np.exp(-t * 18))
    fase = 2 * np.pi * np.cumsum(f * (1 + 0.004 * np.sin(2 * np.pi * 4.5 * t))) / SR
    x = sum(np.sin(k * fase) / k for k in range(1, 12))
    return filtro(x, 80, 1500) * np.minimum(1, t / 0.07) * np.minimum(1, (d - t) / 0.2)

def tamburo(f=72, d=0.7):
    """Tamburo a cornice: pelle che scende di tono, con il colpo della mazza."""
    t = tempo(d)
    fase = 2 * np.pi * np.cumsum(f * (1 + 0.9 * np.exp(-t * 28))) / SR
    pelle = np.sin(fase) + 0.4 * np.sin(1.59 * fase) * np.exp(-t * 9)
    mazza = filtro(caso.uniform(-1, 1, len(t)), 0, 900) * np.exp(-t * 45)
    return pelle * np.exp(-t * 6) + 1.5 * mazza

def sonaglio(d=0.14):
    t = tempo(d)
    return filtro(caso.uniform(-1, 1, len(t)), 5000) * np.exp(-t * 30)

def bordone(note, d):
    """La nota tenuta delle ghironde."""
    t = tempo(d)
    x = sum(np.sin(2 * np.pi * nota(n) * s * k * t + caso.uniform(0, 6)) / k ** 1.3
            for n in note for s in (0.998, 1.002) for k in range(1, 9))
    a = min(1.0, d / 4)
    return filtro(x, 0, 900) * (1 + 0.12 * np.sin(2 * np.pi * 0.35 * t)) * np.minimum(1, t / a) * np.minimum(1, (d - t) / a)

def rintocco(n, d=4.0):
    """Campana di torre, lontana."""
    t = tempo(d); f = nota(n)
    x = sum(a * np.sin(2 * np.pi * f * k * t) * np.exp(-t * v)
            for k, a, v in [(.5, .6, .7), (1, 1, 1.1), (1.19, .7, 1.5), (1.5, .4, 2), (2, .5, 2.2), (2.74, .25, 3.5)])
    return x * np.minimum(1, t / 0.006)

def gufo():
    def hu(d, f):
        t = tempo(d)
        fase = 2 * np.pi * np.cumsum(f * (1 - 0.07 * t / d)) / SR
        return (np.sin(fase) + 0.12 * np.sin(2 * fase)) * np.sin(np.pi * t / d) ** 1.5
    return monta((0, hu(.28, 390), .7), (.5, hu(.16, 370), .6), (.72, hu(.6, 385), 1))

def grilli(d=1.1):
    t = tempo(d)
    trillo = (np.sin(2 * np.pi * 34 * t) > 0.2) * ((t % 0.55) < 0.28)
    return np.sin(2 * np.pi * 4300 * t) * filtro(trillo.astype(float), 0, 200) * np.sin(np.pi * t / d)

def lama(d=0.26):
    """Il sibilo del fendente."""
    t = tempo(d)
    return filtro(caso.uniform(-1, 1, len(t)), 1400, 7000) * np.sin(np.pi * (t / d) ** 2) ** 2

def liuto(n, d=1.6):
    return corda(n, d, .45)

# ——— Effetti ———
k = leggi
EFFETTI = {
    # comandi: legno e pergamena
    "tocco": (monta((0, k("impactsounds/impactWood_light_000"), .8), (0, k("rpg/bookPlace1"), .3)), .42),
    "no": (monta((0, tamburo(95, .3), 1), (.11, tamburo(80, .35), 1)), .45),
    "tic": (monta((0, legnetto(.07, 900), 1), (0, k("interface/tick_001"), .4)), .42),
    "rullo": (monta((0, legnetto(.04, 430), 1), (0, sonaglio(.04), .2)), .25),
    # reclutamento
    "compra": (monta((0, k("rpg/handleCoins2"), 1), (.05, liuto(69, .8), .45), (.13, liuto(76, .9), .45)), .8),
    "vendi": (monta((0, k("rpg/dropLeather"), .6), (.03, k("rpg/handleCoins"), 1), (.1, liuto(57, .7), .35)), .8),
    "monete": (monta((0, k("casino/chipsStack1"), 1), (.08, campana(88, .4), .35)), .65),
    "potenzia": (eco(monta((0, tamburo(65), 1), (0, corno(50, .35), .7), (.3, corno(57, .7), .8), (.3, tamburo(75), .8), (.32, campana(81), .35))), .85),
    "ricambia": (monta((0, k("rpg/bookFlip2"), 1), (.1, k("rpg/bookFlip3"), .9), (.02, k("casino/cardFan1"), .5)), .7),
    "congela": (eco(monta((0, k("impactsounds/impactGlass_light_000"), .9), (0, salita(2400, 900, .5, .5), .25), (.06, campana(96, .6), .5), (.14, campana(91, .8), .45), (.22, campana(89, .9), .35)), 1.4, .4), .65),
    "scongela": (monta((0, k("interface/glass_006"), 1), (.05, salita(700, 1700, .25), .3)), .5),
    "gioca": (monta((0, k("impactsounds/impactPlank_medium_000"), .9), (0, tamburo(70, .5), .9), (.02, k("casino/cardPlace1"), .4)), .85),
    "potenziata": (monta((0, liuto(76, .6), .8), (.07, liuto(81, .7), .8), (.14, campana(93, .5), .4)), .45),
    "tripla": (eco(monta(*[(r, corno(n, d), .6) for r, n, d in [(0, 62, .2), (.17, 62, .2), (.34, 69, .8)]],
                         *[(r, tamburo(f), .8) for r, f in [(0, 80), (.17, 80), (.34, 60)]],
                         *[(.34 + i * .07, liuto(n, 1.2), .45) for i, n in enumerate([62, 66, 69, 74, 78])]), 1.4), .9),
    "dorata": (eco(monta((0, rintocco(62, 1.8), .8), (0, tamburo(55, 1), .9), *[(.1 + i * .07, campana(n, 1.1), .5) for i, n in enumerate([74, 78, 81, 86, 90])]), 1.6), .9),
    "magia": (eco(monta((0, salita(220, 1500, .6, .25), .5), (0, rintocco(57, 1.4), .35), *[(.12 + i * .07, campana(n, .6), .5) for i, n in enumerate([81, 84, 87, 92])]), 1.6, .4), .75),
    # combattimento
    "battaglia": (eco(monta((0, tamburo(55, 1), 1), (.2, tamburo(55, 1), .8), (.4, tamburo(48, 1.2), 1), (0, corno(50, .45), .7), (.42, corno(57, 1.0), .8), (.42, corno(45, 1.0), .5)), 1.6), .95),
    "carica": (monta((0, lama(.24), 1), (0, k("rpg/drawKnife2"), .5)), .6),
    "colpo": (eco(monta((0, k("impactsounds/impactPunch_medium_000"), .9), (0, k("rpg/chop"), .8), (0, k("impactsounds/impactMetal_medium_000"), .65), (0, tamburo(62, .5), 1)), .6, .22), .95),
    "colpo-forte": (eco(monta((0, k("impactsounds/impactPunch_heavy_000"), 1), (0, k("impactsounds/impactMetal_heavy_000"), .8), (0, k("impactsounds/impactPlate_heavy_000"), .6), (0, tamburo(45, .9), 1.2), (0, salita(110, 40, .45), .7)), 1.1, .3), .98),
    "scudo": (eco(monta((0, k("impactsounds/impactGlass_medium_000"), 1), (0, k("impactsounds/impactMetal_light_000"), .7), (.02, campana(95, .6), .3)), .8), .75),
    "veleno": (eco(monta(*[(i * .07, salita(f, f * 2.2, .09), .8) for i, f in enumerate([260, 340, 220, 400, 300])]), .7), .55),
    "morte": (eco(monta((0, k("impactsounds/impactSoft_heavy_000"), 1), (0, k("impactsounds/impactWood_medium_000"), .5), (.04, salita(520, 130, .6, .25), .45), (.1, liuto(45, .9), .5)), 1.2, .35), .7),
    "evoca": (monta((0, liuto(64, .5), .7), (.05, liuto(71, .6), .8), (.02, campana(83, .4), .4)), .55),
    "rinascita": (eco(monta((0, salita(220, 880, .5), .6), (.3, rintocco(69, 1.2), .7), (.35, campana(88), .5)), 1.4, .4), .65),
    "colpo-eroe": (eco(monta((0, k("impactsounds/impactPunch_heavy_000"), 1), (0, k("impactsounds/impactPlate_heavy_000"), .7), (0, tamburo(40, 1.2), 1.3), (0, salita(120, 38, .6), .9), (.03, rintocco(38, 1.6), .5)), 1.4), .98),
    # esiti
    "turno-vinto": (eco(monta((0, corno(62, .22), .7), (.2, corno(69, .7), .8), (.2, tamburo(70), .7), *[(.2 + i * .08, liuto(n, 1), .5) for i, n in enumerate([66, 69, 74])]), 1.3), .7),
    "turno-perso": (eco(monta((0, corno(50, .45), .8), (.4, corno(46, .9), .8), (.4, tamburo(50, 1), .7)), 1.5, .35), .7),
    "vittoria": (eco(monta(*[(r, corno(n, d), .55) for r, n, d in [(0, 62, .2), (.2, 62, .2), (.4, 62, .2), (.6, 69, .45), (1.05, 66, .22), (1.27, 69, .22), (1.5, 74, 1.4)]],
                           *[(r, tamburo(f), .7) for r, f in [(0, 80), (.2, 80), (.4, 80), (.6, 60), (1.05, 80), (1.27, 80), (1.5, 52)]],
                           *[(r, rintocco(n, 2.4), .35) for r, n in [(1.5, 74), (1.9, 81), (2.3, 78)]],
                           *[(1.5 + i * .07, liuto(n, 1.6), .5) for i, n in enumerate([50, 57, 62, 66, 69])]), 1.8), .92),
    "sconfitta": (eco(monta(*[(r, flauto(n, d), .5) for r, n, d in [(0, 69, .55), (.6, 65, .55), (1.2, 64, .55), (1.8, 62, 1.5)]],
                            *[(r, tamburo(48, 1), .6) for r in (0, 1.2)], (1.8, rintocco(50, 2.4), .6),
                            (0, bordone([38, 45], 3.4), .25)), 1.8, .35), .8),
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
                    "-codec:a", "libmp3lame", "-b:a", "48k", "-map_metadata", "-1", str(FUORI / f"{nome}.mp3")],
                   input=x.astype(np.float32).tobytes(), check=True)
    print(f"{nome}: ciclo di {len(x) / SR - 2 * MARGINE:.3f} s")

# Tutto in re dorico, in sei ottavi: liuto, flauto dolce, bordone di ghironda, tamburo a cornice.
def liutata(t0, note, passo, peso, ordine=(0, 1, 2, 3, 2, 1)):
    return [(t0 + i * passo, liuto(note[n], 1.7), peso * (1 if i in (0, 3) else .7)) for i, n in enumerate(ordine)]

def frasi(tema, battuta, ottavo, inizio=0):
    """Ogni frase: (battuta, ottavo di partenza, nota, durata in ottavi)."""
    return [((inizio + b) * battuta + q * ottavo, n, l * ottavo) for b, q, n, l in tema]

DM, C, F, G, AM = (50, 57, 62, 65), (48, 55, 60, 64), (41, 57, 60, 65), (43, 55, 59, 62), (45, 57, 60, 64)
TEMA_A = [(0, 0, 74, 3), (0, 3, 77, 2), (0, 5, 79, 1), (1, 0, 81, 6), (2, 0, 79, 2), (2, 2, 77, 1), (2, 3, 76, 3), (3, 0, 74, 6),
          (4, 0, 69, 3), (4, 3, 72, 3), (5, 0, 74, 4), (5, 4, 76, 2), (6, 0, 77, 3), (6, 3, 76, 2), (6, 5, 72, 1), (7, 0, 74, 6)]
TEMA_B = [(0, 0, 81, 2), (0, 2, 82, 1), (0, 3, 81, 3), (1, 0, 79, 3), (1, 3, 76, 3), (2, 0, 77, 2), (2, 2, 79, 1), (2, 3, 81, 3),
          (3, 0, 76, 6), (4, 0, 81, 3), (4, 3, 79, 3), (5, 0, 77, 3), (5, 3, 76, 3), (6, 0, 74, 2), (6, 2, 72, 1), (6, 3, 71, 3), (7, 0, 74, 6)]

# Menu, «La ronda della luna»: notturna e lenta, con grilli, gufo e la campana della torre.
ott = .36; battuta = 6 * ott
giro = [DM, DM, C, DM, F, C, G, DM] + [DM, C, F, AM, DM, F, G, DM] + [DM, C, G, DM]
pezzi = [(0, bordone([38, 45], len(giro) * battuta + 2), .2)]
for b, acc in enumerate(giro):
    t0 = b * battuta
    pezzi.append((t0, tappeto(acc[1:], battuta * 1.3), .07))
    pezzi += liutata(t0, acc, ott, .34)
    if b % 4 == 0: pezzi.append((t0, tamburo(62, 1.2), .2))
pezzi += [(t, flauto(n, d * 1.04), .2) for t, n, d in frasi(TEMA_A, battuta, ott, 4) + frasi(TEMA_B, battuta, ott, 12)]
pezzi += [(b * battuta, rintocco(62, 5), .16) for b in (0, 10)]
pezzi += [(b * battuta + 3 * ott, gufo(), .11) for b in (2, 17)]
pezzi += [(i * 1.9 + .4, grilli(), .022) for i in range(int(len(giro) * battuta / 1.9))]
musica("musica-menu", ciclo(len(giro) * battuta, pezzi, 2.8, .34), .62)

# Tavolo, «Veglia in taverna»: la stessa terra, con un passo di danza quieto.
ott = .27; battuta = 6 * ott
giro = [DM, DM, C, C, DM, F, G, DM] * 3
pezzi = [(0, bordone([38, 45], len(giro) * battuta + 2), .13)]
for b, acc in enumerate(giro):
    t0 = b * battuta
    pezzi += liutata(t0, acc, ott, .3, (0, 2, 3, 1, 2, 3))
    pezzi.append((t0, tamburo(70, .8), .3))
    pezzi.append((t0 + 3 * ott, tamburo(105, .4), .16))
    if b >= 8: pezzi += [(t0 + q * ott, sonaglio(), .05 if q % 3 else .09) for q in (2, 3, 5)]
pezzi += [(t, liuto(n, 1.4), .34) for t, n, d in frasi(TEMA_A, battuta, ott, 8)]
pezzi += [(t, flauto(n - 12, d * 1.04), .17) for t, n, d in frasi(TEMA_B, battuta, ott, 16)]
pezzi += [(i * 3.1 + 1, grilli(), .013) for i in range(int(len(giro) * battuta / 3.1))]
musica("musica-tavolo", ciclo(len(giro) * battuta, pezzi, 1.8, .26), .56)

# Scontro, «Lame al chiaro di luna»: tamburi, bordone e corni.
ott = .19; battuta = 6 * ott
giro = [DM, DM, C, DM, DM, F, G, DM] * 2
pezzi = [(0, bordone([38, 45, 50], len(giro) * battuta + 2), .22)]
for b, acc in enumerate(giro):
    t0 = b * battuta
    pezzi += [(t0 + q * ott, tamburo(f, .6), p) for q, f, p in [(0, 58, .65), (2, 90, .25), (3, 66, .5), (5, 100, .28)]]
    pezzi += [(t0 + q * ott, sonaglio(), .09) for q in (1, 4)]
    pezzi += [(t0 + q * ott, liuto(acc[n], .7), .26) for q, n in [(0, 0), (1, 1), (2, 2), (3, 3), (4, 2), (5, 1)]]
    if b % 4 == 0: pezzi.append((t0, corno(acc[0], battuta * 1.6), .2))
pezzi += [(t, flauto(n, d), .15) for t, n, d in frasi(TEMA_B, battuta, ott, 8)]
musica("musica-scontro", ciclo(len(giro) * battuta, pezzi, 1.2, .2), .66)
print(f"{len(EFFETTI)} effetti, {sum(f.stat().st_size for f in FUORI.glob('*.mp3')) // 1024} KB in tutto")
