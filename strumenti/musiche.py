"""Prepara le tre musiche del gioco in public/suoni partendo dai file originali (che non stanno nella repository).

Uso: python3 strumenti/musiche.py CARTELLA
CARTELLA contiene i file il cui nome finisce con Menu.mp3, Mentre_compri.mp3 e Scontro.mp3
(fonte e condizioni in docs/CREDITI.md). Da ogni brano si prende un giro che si richiude su se stesso,
si porta allo stesso volume degli altri e si salva leggero. Le etichette del file originale restano.
Servono numpy e ffmpeg."""
import pathlib, subprocess, sys
import numpy as np

FUORI = pathlib.Path(__file__).resolve().parents[1] / "public" / "suoni"
SR = 32000
MARGINE = 1.0        # come in src/audio/audio.ts
VOLUME = -20.0       # LUFS, uguale per i tre brani
BRANI = {"menu": "Menu.mp3", "tavolo": "Mentre_compri.mp3", "scontro": "Scontro.mp3"}
HOP, N = 512, 2048

def leggi(p):
    d = subprocess.run(["ffmpeg", "-v", "error", "-i", str(p), "-map", "0:a", "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"],
                       check=True, capture_output=True).stdout
    return np.frombuffer(d, np.float32).astype(np.float64)

def tratti(x):
    """Per ogni istante: quali note suonano, che colore ha il suono, quanto è forte."""
    w = np.hanning(N)
    S = np.abs(np.fft.rfft(np.lib.stride_tricks.sliding_window_view(x, N)[::HOP] * w, axis=1))
    f = np.fft.rfftfreq(N, 1 / SR)
    usa = (f > 65) & (f < 2000)
    classe = np.round(12 * np.log2(f[usa] / 440)).astype(int) % 12
    note = np.stack([S[:, usa][:, classe == c].sum(1) for c in range(12)], 1)
    note /= np.linalg.norm(note, axis=1, keepdims=True) + 1e-9
    bordi = np.geomspace(60, 14000, 25)
    bande = np.log1p(np.stack([S[:, (f >= a) & (f < b)].sum(1) for a, b in zip(bordi, bordi[1:])], 1))
    attacchi = np.maximum(0, np.diff(bande, axis=0, prepend=bande[:1])).sum(1)
    forza = 20 * np.log10(np.sqrt((S ** 2).mean(1)) + 1e-9)
    return note, bande, attacchi, forza

def cerca(x, minimo=70, massimo=110):
    """Inizio e fine del giro: i due punti in cui il brano si somiglia di più (due secondi prima e dopo)."""
    note, bande, attacchi, forza = tratti(x)
    b = (bande - bande.mean(0)) / (bande.std(0) + 1e-9)
    b /= np.linalg.norm(b, axis=1, keepdims=True) + 1e-9
    v = np.concatenate([note, 0.7 * b], 1)
    s = SR / HOP
    m = int(2 * s)                       # finestra di confronto
    passo = int(0.1 * s)
    piena = np.median(forza)
    meglio = None
    n = len(v)
    for a in range(int(4 * s), n - int(minimo * s) - m, passo):
        for lung in range(int(minimo * s), int(massimo * s), 2):
            z = a + lung
            if z + m > n - int(6 * s): break
            punti = np.einsum("ij,ij->", v[a - m:a + m], v[z - m:z + m]) / (2 * m * 1.49)
            punti -= 0.01 * abs(forza[a - m:a + m].mean() - forza[z - m:z + m].mean())
            punti -= 0.005 * max(0, piena - forza[a:z].mean())
            if meglio is None or punti > meglio[0]: meglio = (punti, a, lung)
    punti, a, lung = meglio
    # sul battito: si sposta la fine finché gli attacchi coincidono, poi al campione sulla forma d'onda
    att = attacchi - attacchi.mean()
    r = int(0.15 * s)
    d = max(range(-r, r + 1), key=lambda d: np.dot(att[a - m:a + m], att[a + lung + d - m:a + lung + d + m]))
    i, L = a * HOP, (lung + d) * HOP
    rif = x[i - SR // 4:i + SR // 4]
    dd = max(range(-HOP, HOP + 1), key=lambda k: np.dot(rif, x[i + L + k - SR // 4:i + L + k + SR // 4]))
    return i, L + dd, punti

def volume(x):
    r = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-",
                        "-af", "ebur128", "-f", "null", "-"], input=x.astype(np.float32).tobytes(), capture_output=True, check=True)
    return float(r.stderr.decode().rsplit("I:", 1)[1].split("LUFS")[0])

def main(cartella):
    for nome, fine in BRANI.items():
        fonte = next(p for p in sorted(pathlib.Path(cartella).iterdir()) if p.name.endswith(fine))
        x = leggi(fonte)
        i, L, punti = cerca(x)
        giro = x[i:i + L].copy()
        # la coda sfuma in ciò che precede l'inizio: la fine torna al principio senza stacco
        F = int(1.5 * SR)
        t = np.linspace(0, np.pi / 2, F)
        giro[-F:] = giro[-F:] * np.cos(t) + x[i - F:i] * np.sin(t)
        giro *= 10 ** ((VOLUME - volume(giro)) / 20)
        picco = np.abs(giro).max()
        assert picco < 0.95, f"{nome}: picco troppo alto ({picco:.2f})"
        m = int(MARGINE * SR)
        tutto = np.concatenate([giro[-m:], giro, giro[:m]])
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", "-i", str(fonte),
                        "-map", "0:a", "-map", "1:v?", "-map_metadata", "1", "-codec:a", "libmp3lame", "-b:a", "64k",
                        "-codec:v", "copy", "-disposition:v", "attached_pic", str(FUORI / f"musica-{nome}.mp3")],
                       input=tutto.astype(np.float32).tobytes(), check=True)
        print(f"{nome}: giro di {L / SR:.6f} s, da {i / SR:.1f} s, somiglianza {punti:.2f}, picco {picco:.2f}")

main(sys.argv[1])
