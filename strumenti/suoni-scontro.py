"""Prepara i suoni di prova dello scontro (compito 8C) in public/prova-scontro.

Uso: python3 strumenti/suoni-scontro.py CARTELLA_KENNEY CARTELLA_VCSL
CARTELLA_KENNEY contiene kenney_impactsounds e kenney_rpgaudio; CARTELLA_VCSL è la raccolta
Versilian Community Sample Library. Tutto CC0: fonti in docs/CREDITI.md. I sibili sono calcolati qui.
Servono numpy e ffmpeg."""
import pathlib, subprocess, sys
import numpy as np

R = pathlib.Path(__file__).resolve().parents[1]
FUORI = R / "public" / "prova-scontro"; FUORI.mkdir(parents=True, exist_ok=True)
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

def scrivi(nome, x, volume, spinta=1.6):
    x = filtro(x, 45)
    x = x / max(1e-9, np.abs(x).max())
    x = np.tanh(spinta * x) / np.tanh(spinta) * volume  # il colpo suona pieno senza distorcere
    forti = np.flatnonzero(np.abs(x) > 0.006)  # via la coda che non si sente
    x = x[: forti[-1] + int(SR * 0.03)]
    n = min(len(x) // 2, int(SR * 0.08))
    x[-n:] *= np.linspace(1, 0, n)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-",
                    "-codec:a", "libmp3lame", "-b:a", "80k", "-map_metadata", "-1", str(FUORI / f"{nome}.mp3")],
                   input=x.astype(np.float32).tobytes(), check=True)

# ——— A: scudo contro scudo (legno, ferro della borchia, peso) ———
for i, (legno, asse, piastra, c, passo) in enumerate([(0, 1, 0, (5, 1), 1.0), (1, 3, 2, (5, 2), .94),
                                                      (2, 0, 3, (7, 1), 1.05), (4, 2, 4, (5, 1), .9)], 1):
    x = monta((0, tono(k("impactWood_heavy", legno), .82 * passo), 1),
              (0, tono(k("impactPlank_medium", asse), .75 * passo), .8),
              (.004, smorza(tono(k("impactPlate_heavy", piastra), .8 * passo), .09), .75),
              (0, smorza(tono(ceppo("BrakeDrum2_Hammer1_v2"), .62 * passo), .05), .45),
              (0, cassa(*c), .85),
              (.05, k("impactWood_medium", legno), .18))
    scrivi(f"a-colpo-{i}", stanza(x, .45, .2, i), .97, 2.8)

# ——— B: ferro contro ferro (incudine vera, smorzata) ———
for i, (h, v, metallo, pugno, passo) in enumerate([(1, 3, 0, 0, .72), (2, 3, 1, 2, .66),
                                                   (3, 3, 3, 1, .76), (2, 2, 4, 3, .6)], 1):
    x = monta((0, smorza(tono(incudine(h, v), passo), .13), 1),
              (0, tono(k("impactMetal_heavy", metallo), .85), .9),
              (0, tono(k("impactPunch_heavy", pugno), .8), .8),
              (.002, smorza(tono(ceppo("BrakeDrum2_Hammer3_v2"), passo), .1), .45),
              (0, cassa(3, 1 + i % 2), .55),
              (.07, smorza(tono(incudine(h, 1), passo * 1.12), .08), .16))
    scrivi(f"b-colpo-{i}", stanza(x, .6, .22, 10 + i, 5500), .93)

# ——— C: cupo e brutale (tanto peso, poco squillo) ———
for i, (c, legno, pugno, piastra, passo) in enumerate([((7, 1), 0, 0, 1, 1.0), ((7, 2), 3, 1, 0, .93),
                                                       ((5, 2), 2, 4, 2, 1.06), ((7, 1), 4, 2, 3, .88)], 1):
    x = monta((0, cassa(*c), 1),
              (0, tono(k("impactPunch_heavy", pugno), .68 * passo), 1),
              (0, tono(k("impactWood_heavy", legno), .6 * passo), .8),
              (0, tono(k("chop", pacco="rpgaudio"), .7 * passo), .5),
              (.006, filtro(smorza(tono(k("impactPlate_heavy", piastra), .58 * passo), .11), 0, 4000), .65),
              (0, smorza(tono(ceppo("BrakeDrum1_Hammer_v3"), .55 * passo), .04), .35))
    scrivi(f"c-colpo-{i}", stanza(x, .75, .28, 20 + i, 2200), .97, 2.2)

# ——— I sibili, tre per versione ———
for i in range(1, 4):
    v = [1.0, .9, 1.1][i - 1]
    scrivi(f"a-sibilo-{i}", sibilo(.26, 500 * v, 3200 * v, 1.6, 30 + i, corpo=.35), .5, 1.0)
    scrivi(f"b-sibilo-{i}", monta((0, sibilo(.28, 1100 * v, 6500 * v, 2.2, 40 + i, filo=.025), 1),
                                  (.02, tono(k("drawKnife%d" % i, pacco="rpgaudio"), .9)[: int(.24 * SR)], .22)), .5, 1.0)
    scrivi(f"c-sibilo-{i}", sibilo(.34, 220 * v, 1600 * v, 1.2, 50 + i, corpo=.5), .6, 1.0)

# ——— La caduta di chi muore, una per versione ———
for lettera, passo, peso, seme in [("a", 1.0, .8, 60), ("b", 1.15, .6, 61), ("c", .8, 1.0, 62)]:
    x = monta((0, tono(k("impactWood_heavy", 2), .6 * passo), 1),
              (.03, tono(k("impactPlank_medium", 4), .55 * passo), .7),
              (.09, tono(k("impactWood_medium", 1), .7 * passo), .45),
              (.02, smorza(tono(k("impactPlate_heavy", 1), .55 * passo), .14), .5),
              (.22, tono(k("impactSoft_heavy", 0), .7 * passo), .8),
              (.22, cassa(7, 2), peso),
              (.31, smorza(tono(k("impactMetal_light", 2), .7 * passo), .12), .25),
              (.42, smorza(tono(k("impactMetal_light", 4), .6 * passo), .1), .15))
    scrivi(f"{lettera}-morte", stanza(x, .8, .25, seme, 2500), .85)

print(len(list(FUORI.glob("*.mp3"))), "suoni,", sum(p.stat().st_size for p in FUORI.glob("*.mp3")) // 1024, "KB")
