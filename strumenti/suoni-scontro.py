"""Prepara i suoni dello scontro (compito 8C), in public/suoni. Le tre versioni fatte ascoltare
per la scelta (A, B, C) si calcolano in una cartella temporanea: la pagina di prova non c'è più.

Uso: python3 strumenti/suoni-scontro.py CARTELLA_KENNEY CARTELLA_VCSL
CARTELLA_KENNEY contiene kenney_impactsounds e kenney_rpgaudio; CARTELLA_VCSL è la raccolta
Versilian Community Sample Library. Tutto CC0: fonti in docs/CREDITI.md. I sibili sono calcolati qui.
Servono numpy e ffmpeg."""
import pathlib, subprocess, sys, tempfile
import numpy as np

R = pathlib.Path(__file__).resolve().parents[1]
FUORI = pathlib.Path(tempfile.mkdtemp())
KENNEY, VCSL = map(pathlib.Path, sys.argv[1:3])
SR = 44100

def leggi(percorso, durata=None):
    dati = subprocess.run(["ffmpeg", "-v", "error", "-i", str(percorso), "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"],
                          check=True, capture_output=True).stdout
    x = np.frombuffer(dati, np.float32).astype(np.float64)
    su = np.flatnonzero(np.abs(x) > 0.02 * np.abs(x).max())
    x = x[max(0, su[0] - 30):]
    return x[: int(durata * SR)] if durata else x

def k(nome, n=None, pacco="impactsounds"):
    return leggi(KENNEY / f"kenney_{pacco}" / "Audio" / (f"{nome}_{n:03d}.ogg" if n is not None else f"{nome}.ogg"))

STRUCK = "Idiophones/Struck Idiophones"
incudine = lambda h, v: leggi(VCSL / STRUCK / "Anvil" / f"Anvil_Hit{h}_v{v}_rr1_Mid.wav", 1.2)
ceppo = lambda nome: leggi(VCSL / STRUCK / "Brake Drum" / f"{nome}_rr1_Mid.wav", 1.2)
cassa = lambda v, r: leggi(VCSL / "Membranophones/Struck Membranophones/Bass Drum 1" / f"BDrumNew_hit_v{v}_rr{r}_Sum.wav", 1.1)

def tono(x, quanto):
    """Più basso (quanto < 1) o più alto, come un nastro rallentato."""
    return np.interp(np.arange(0, len(x) - 1, quanto), np.arange(len(x)), x)

def smorza(x, mezza_vita, tieni=0.012):
    """Spegne la coda: un colpo su uno scudo imbracciato non risuona come una campana."""
    t = np.maximum(0, np.arange(len(x)) / SR - tieni)
    return x * 0.5 ** (t / mezza_vita)

def filtro(x, basso=0.0, alto=20000.0):
    n = len(x) + SR // 4  # un margine, così la coda non rientra dall'altra parte
    fr = np.fft.rfftfreq(n, 1 / SR)
    g = 1 / (1 + (fr / alto) ** 4)
    if basso: g *= 1 - 1 / (1 + (fr / basso) ** 4)
    return np.fft.irfft(np.fft.rfft(x, n) * g, n)[: len(x)]

def monta(*pezzi):
    """Ogni pezzo è (ritardo in secondi, segnale, peso)."""
    x = np.zeros(max(int(r * SR) + len(s) for r, s, _ in pezzi))
    for r, s, peso in pezzi:
        i = int(r * SR)
        x[i:i + len(s)] += s / max(1e-9, np.abs(s).max()) * peso
    return x

def stanza(x, coda, quanto, seme, scuro=3500):
    """Un'eco corta di cortile di pietra."""
    caso = np.random.default_rng(seme)
    t = np.arange(int(coda * SR)) / SR
    risposta = filtro(caso.uniform(-1, 1, len(t)) * np.exp(-t * 6.9 / coda), 150, scuro)
    risposta[: int(0.012 * SR)] = 0
    n = len(x) + len(risposta)
    y = np.fft.irfft(np.fft.rfft(x, n) * np.fft.rfft(risposta, n), n)
    return np.concatenate([x, np.zeros(len(risposta))]) + quanto * y / max(1e-9, np.abs(y).max()) * np.abs(x).max()

def sibilo(d, da, a, q, seme, corpo=0.0, filo=0.0):
    """La lama che taglia l'aria: rumore in una banda che sale, con il picco poco prima del colpo."""
    caso = np.random.default_rng(seme)
    n = int(d * SR); t = np.arange(n) / SR
    rumore = caso.uniform(-1, 1, n)
    # banda mobile: si filtra a pezzetti sovrapposti
    x = np.zeros(n); passo = 256; largo = 1024
    finestra = np.hanning(largo)
    for i in range(-largo, n, passo):
        pezzo = np.zeros(largo)
        a0, a1 = max(0, i), min(n, i + largo)
        if a1 <= a0: continue
        pezzo[a0 - i:a1 - i] = rumore[a0:a1]
        avanti = min(1.0, max(0.0, (i + largo / 2) / n))
        centro = da * (a / da) ** avanti
        fr = np.fft.rfftfreq(largo, 1 / SR)
        g = np.exp(-0.5 * (np.log2(np.maximum(fr, 1) / centro) * q) ** 2)
        y = np.fft.irfft(np.fft.rfft(pezzo * finestra) * g, largo)
        x[a0:a1] += y[a0 - i:a1 - i]
    s = t / d
    forma = np.where(s < 0.78, (s / 0.78) ** 2.4, np.maximum(0, (1 - s) / 0.22) ** 1.5)
    x = x / np.abs(x).max()
    if corpo:  # lo spostamento d'aria dello scudo che viene avanti
        x = x + corpo * filtro(caso.uniform(-1, 1, n), 90, 420) / 0.35
    if filo:  # il fischio sottile del filo
        f = da * 2.2 * (a / da) ** s
        x = x + filo * np.sin(2 * np.pi * np.cumsum(f) / SR)
    return x * forma

def scrivi(nome, x, volume, spinta=1.6, dove=FUORI, banda="80k"):
    x = filtro(x, 45)
    x = x / max(1e-9, np.abs(x).max())
    x = np.tanh(spinta * x) / np.tanh(spinta) * volume  # il colpo suona pieno senza distorcere
    forti = np.flatnonzero(np.abs(x) > 0.006)  # via la coda che non si sente
    x = x[: forti[-1] + int(SR * 0.03)]
    n = min(len(x) // 2, int(SR * 0.08))
    x[-n:] *= np.linspace(1, 0, n)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-",
                    "-codec:a", "libmp3lame", "-b:a", banda, "-map_metadata", "-1", str(dove / f"{nome}.mp3")],
                   input=x.astype(np.float32).tobytes(), check=True)

# Seconda prova: «più legnosa, senza troppi fronzoli». Solo legno e pelle, niente ferro né squilli.
strumento = lambda gruppo, nome: leggi(VCSL / STRUCK / gruppo / f"{nome}.wav", .9)
cajon = lambda colpo, r: strumento("Cajon", f"Cajon_{colpo}_rr{r}")
tronco = lambda v: strumento("Slit Drum", f"LogDrumLo_MedM_v{v}_rr1_Sum")
frusta = lambda r: strumento("Slapstick", f"slapstick_rr{r}")
tamburello = lambda v, r: leggi(VCSL / "Membranophones/Struck Membranophones/Frame Drum" / f"HDrumL_HitMuted_v{v}_rr{r}_Sum.wav", .8)

# ——— A: legno secco ———
for i, (asse, legno, c, passo) in enumerate([(0, 1, ("hit1_f", 1), 1.0), (1, 3, ("hit1_f", 2), .93),
                                             (2, 0, ("hit2_f", 1), 1.06), (4, 2, ("hit2_f", 2), .9)], 1):
    x = monta((0, tono(k("impactPlank_medium", asse), .9 * passo), 1),
              (0, tono(k("impactWood_heavy", legno), .95 * passo), .7),
              (0, smorza(tono(cajon(*c), passo), .06), .7))
    scrivi(f"a-colpo-{i}", stanza(filtro(x, 150, 5500), .18, .08, i, 2500), .92, 1.8)

# ——— B: scudo di legno, pieno ———
for i, (legno, pugno, r, passo) in enumerate([(0, 0, 1, 1.0), (3, 2, 2, .94), (2, 4, 1, 1.06), (4, 1, 2, .9)], 1):
    x = monta((0, tono(k("impactWood_heavy", legno), .72 * passo), 1),
              (0, smorza(tono(cajon("hit1_fff", r), .85 * passo), .08), .9),
              (0, smorza(tono(tamburello(3, r), .9 * passo), .09), .6),
              (0, tono(k("impactPunch_medium", pugno), .8 * passo), .5))
    scrivi(f"b-colpo-{i}", stanza(filtro(x, 120, 4500), .25, .12, 10 + i, 2000), .96, 2.4)

# ——— C: legno cupo, come un tronco ———
for i, (v, legno, cv, passo) in enumerate([(3, 1, (7, 1), 1.0), (2, 4, (5, 1), .93), (3, 0, (5, 2), 1.07), (2, 2, (7, 2), .88)], 1):
    x = monta((0, smorza(tono(tronco(v), .7 * passo), .07), .75),
              (0, tono(k("impactWood_heavy", legno), .55 * passo), 1),
              (0, smorza(cassa(*cv), .12), .75),
              (0, tono(k("chop", pacco="rpgaudio"), .75 * passo), .35))
    scrivi(f"c-colpo-{i}", stanza(filtro(x, 100, 3000), .3, .12, 20 + i, 1500), .97, 2.2)

# ——— I sibili: solo aria, brevi ———
for i in range(1, 4):
    v = [1.0, .9, 1.1][i - 1]
    for lettera, da, a, seme in [("a", 450, 2400, 30), ("b", 320, 1800, 40), ("c", 220, 1300, 50)]:
        scrivi(f"{lettera}-sibilo-{i}", sibilo(.24, da * v, a * v, 1.5, seme + i, corpo=.25), .32, 1.0)

# ——— La caduta di chi muore: legno che si spacca ———
for lettera, passo, peso, seme in [("a", 1.0, .5, 60), ("b", .85, .75, 61), ("c", .7, .95, 62)]:
    x = monta((0, tono(frusta(1), .6 * passo), .7),
              (0, tono(k("impactWood_heavy", 2), .65 * passo), 1),
              (.05, tono(k("impactPlank_medium", 4), .6 * passo), .6),
              (.22, tono(k("impactSoft_heavy", 0), .7 * passo), .7),
              (.22, smorza(cassa(5, 1), .12), peso),
              (.36, tono(k("impactWood_light", 1), .7 * passo), .22))
    scrivi(f"{lettera}-morte", stanza(filtro(x, 50, 4000), .35, .12, seme, 1800), .82)

print(len(list(FUORI.glob("*.mp3"))), "suoni,", sum(p.stat().st_size for p in FUORI.glob("*.mp3")) // 1024, "KB")

# ——————————————— I suoni del gioco: la versione scelta il 01/01/2027, «Legno secco» ———————————————
GIOCO = R / "public" / "suoni"
def gioco(nome, x, volume, spinta=1.6):
    scrivi(nome, x, volume, spinta, GIOCO, "64k")

# Il colpo e il sibilo sono proprio quelli ascoltati per la scelta.
for i in range(1, 5):
    (GIOCO / f"colpo-{i}.mp3").write_bytes((FUORI / f"a-colpo-{i}.mp3").read_bytes())
for i in range(1, 4):
    (GIOCO / f"carica-{i}.mp3").write_bytes((FUORI / f"a-sibilo-{i}.mp3").read_bytes())

# Colpo forte: lo stesso legno, più basso, con la grancassa sotto.
for i, (asse, legno, passo) in enumerate([(0, 1, .72), (1, 3, .68), (4, 2, .76)], 1):
    x = monta((0, tono(k("impactPlank_medium", asse), passo), 1),
              (0, tono(k("impactWood_heavy", legno), passo * .95), 1),
              (0, smorza(tono(cajon("hit1_fff", 1 + i % 2), .8), .08), .8),
              (0, smorza(cassa(5, 1 + i % 2), .1), .6))
    gioco(f"colpo-forte-{i}", stanza(filtro(x, 100, 4500), .25, .1, 70 + i, 2200), .96, 2.2)

for i, (legno, passo) in enumerate([(2, 1.0), (0, .92), (4, 1.08)], 1):
    # Scudo che si rompe: il legno si spacca e le schegge cadono.
    x = monta((0, tono(frusta(1 + i % 3), .75 * passo), .9), (0, tono(k("impactWood_heavy", legno), .9 * passo), 1),
              (.045, tono(k("impactPlank_medium", legno), 1.15 * passo), .6),
              (.12, tono(k("impactWood_light", 1), passo), .3), (.19, tono(k("impactWood_light", 3), 1.1 * passo), .2))
    gioco(f"scudo-{i}", stanza(filtro(x, 130, 6000), .25, .1, 80 + i, 2800), .85)
    # Morte: la caduta della versione scelta.
    x = monta((0, tono(frusta(1), .6 * passo), .7), (0, tono(k("impactWood_heavy", legno), .65 * passo), 1),
              (.05, tono(k("impactPlank_medium", 4), .6 * passo), .6), (.22, tono(k("impactSoft_heavy", i - 1), .7 * passo), .7),
              (.22, smorza(cassa(5, 1), .12), .5), (.36, tono(k("impactWood_light", 1), .7 * passo), .22))
    gioco(f"morte-{i}", stanza(filtro(x, 100, 4000), .35, .12, 90 + i, 1800), .85)
    # Evocazione: due colpi di legno sul tavolo.
    x = monta((0, smorza(tono(cajon("hit2_mp", 1 + i % 2), passo), .06), .8), (.11, tono(k("impactPlank_medium", legno), .85 * passo), 1))
    gioco(f"evoca-{i}", stanza(filtro(x, 130, 5000), .2, .08, 100 + i, 2500), .7)

x = monta((0, tono(k("impactWood_medium", 0), .6), .6), (.2, tono(k("impactWood_medium", 2), .75), .8),
          (.4, tono(k("impactPlank_medium", 1), .8), 1), (.4, smorza(cassa(3, 1), .15), .7))
gioco("rinascita", stanza(filtro(x, 100, 4000), .5, .18, 110, 2000), .75)

for i, (pugno, passo) in enumerate([(0, 1.0), (2, .92)], 1):
    # Colpo all'eroe: un portone preso in pieno.
    x = monta((0, cassa(7, i), 1), (0, tono(k("impactWood_heavy", 1), .5 * passo), 1),
              (0, tono(k("impactPunch_heavy", pugno), .65 * passo), .9), (0, smorza(tono(tronco(3), .55 * passo), .09), .6),
              (.05, tono(k("impactPlank_medium", 3), .6 * passo), .5), (.18, tono(k("impactWood_light", 2), .8), .18))
    gioco(f"colpo-eroe-{i}", stanza(filtro(x, 80, 3800), .7, .22, 120 + i, 1600), .98, 2.4)

# Esiti: tamburi di guerra e, alla fine della partita, un corno basso. Niente campane né liuti.
pelle = lambda v, r: leggi(VCSL / "Membranophones/Struck Membranophones/Frame Drum" / f"HDrumL_Hit_v{v}_rr{r}_Sum.wav", 1.2)
def corno(nota, d):
    t = np.arange(int(d * SR)) / SR
    f = 440 * 2 ** ((nota - 69) / 12) * (1 - .05 * np.exp(-t * 14))
    fase = 2 * np.pi * np.cumsum(f * (1 + .003 * np.sin(2 * np.pi * 4.5 * t))) / SR
    x = sum(np.sin(k * fase) / k for k in range(1, 12))
    return filtro(x, 70, 1100) * np.minimum(1, t / .12) * np.minimum(1, (d - t) / .35)

x = monta((0, pelle(2, 1), .7), (.17, pelle(3, 1), 1), (.17, cassa(5, 1), .6))
gioco("turno-vinto", stanza(x, .7, .2, 130, 2500), .75)
x = monta((0, smorza(tono(pelle(3, 2), .75), .2), 1), (0, cassa(7, 1), .8))
gioco("turno-perso", stanza(x, .8, .22, 131, 1500), .75)
x = monta(*[(r, pelle(v, n), p) for r, v, n, p in [(0, 2, 1, .6), (.22, 2, 2, .65), (.44, 3, 1, .8), (.8, 3, 2, 1), (1.5, 3, 1, 1)]],
          (.8, cassa(7, 1), .8), (1.5, cassa(7, 2), .9), (.44, corno(50, .4), .45), (.8, corno(57, .65), .5),
          (1.5, corno(62, 1.5), .55), (1.5, corno(50, 1.5), .35))
gioco("vittoria", stanza(x, 1.2, .22, 132, 2500), .9)
x = monta((0, cassa(7, 1), .9), (0, tono(pelle(3, 1), .7), .7), (.75, cassa(5, 2), .7), (1.5, cassa(7, 2), 1), (1.5, tono(pelle(3, 2), .65), .6),
          (0, corno(53, .8), .4), (.75, corno(52, .8), .4), (1.5, corno(50, 1.8), .5), (1.5, corno(38, 1.8), .35))
gioco("sconfitta", stanza(x, 1.4, .25, 133, 1800), .82)
