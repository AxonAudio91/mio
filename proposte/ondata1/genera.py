# python3 genera.py  ->  index.html (pagina da telefono) e docs/ONDATA_1.md
import html, json, re
from pathlib import Path
from dati import FAZIONI
try:
    from extra import PARTITA
except ImportError:
    PARTITA = None

QUI = Path(__file__).parent
CARTE = json.loads((QUI / "../../docs/dati/carte.json").read_text())
e = lambda t: html.escape(t, quote=False)
pulisci = lambda t: re.sub(r"</?b>", "**", t)

def livelli(f):
    ora = [0]*6
    for c in CARTE["creature"]:
        if c["fazione"] == f["id"]: ora[c["livello"]-1] += 1
    dopo = ora[:]
    for c in f["creature"]: dopo[c[0]-1] += 1
    return ora, dopo

def carta(liv, nome, a, s, testo, oro, aspetto, gettone=False):
    liv_t = "Gettone (non si compra)" if gettone else "Livello %d %s" % (liv, "★"*liv)
    return f'''<article><p class="liv">{liv_t}</p><h3>{e(nome)}</h3>
<p class="num"><span class="atk">Attacco {a}</span><span class="sal">Salute {s}</span></p>
<p class="testo">{e(testo)}</p><p class="oro"><b>Dorata {a*2}/{s*2}.</b> {e(oro or "Uguale, numeri doppi sopra.")}</p>
<p class="asp">{e(aspetto)}</p></article>'''

def sezione(f):
    ora, dopo = livelli(f)
    tab = "".join(f"<span>Liv. {i+1}<b>{ora[i]} → {dopo[i]}</b></span>" for i in range(6))
    nuove = "".join(f"<li>{n}</li>" for n in f["nuovo"]) or "<li>Nessuna: usa solo regole che ci sono già.</li>"
    carte = "".join(carta(*c) for c in f["creature"]) + "".join(carta(*c, gettone=True) for c in f["gettoni"])
    return f'''<section id="{f['id']}" style="--fz:{f['colore']}"><h2>{e(f['nome'])}</h2>{'<p class="ok">✓ Approvata. I prompt per Gemini sono nella pagina delle immagini.</p>' if f.get('approvata') else ''}<p>{e(f['idea'])}</p>
<div class="liv6">{tab}</div><div class="nuovo"><b>Combinazioni nuove</b><ul>{"".join(f"<li>{c}</li>" for c in f["combo"])}</ul>
<b>Regole nuove</b><ul>{nuove}</ul></div>{carte}
<div class="rispondi"><p>Per rispondere scrivi in chat, per esempio:</p><p class="frase">Approvo {e(f['nome'])}</p><p>oppure il nome della carta e cosa vuoi cambiare.</p></div></section>'''

voci = [(f["id"], ("✓ " if f.get("approvata") else "") + f["nome"]) for f in FAZIONI]
corpo = "".join(map(sezione, FAZIONI))
if PARTITA:
    voci.append(("partita", "Come cambia la partita"))
    corpo += f'<section id="partita" style="--fz:#ffd58a"><h2>Come cambia la partita</h2>{PARTITA}</section>'
nav = "".join(f'<a href="#{i}" data-id="{i}">{e(n)}</a>' for i, n in voci)
vecchia = (QUI / "../fazioni/genera.py").read_text()
stile = vecchia.split("<style>\n")[1].split("</style>")[0].replace("{{", "{").replace("}}", "}")
stile += ".ok{color:#9df0a8}.liv6{display:grid;grid-template-columns:repeat(6,1fr);gap:4px;margin:12px 0;text-align:center;font-size:12px}.liv6 span{background:var(--box);border:1px solid var(--bordo);border-radius:8px;padding:4px 0}.liv6 b{display:block;font-size:15px;white-space:nowrap}section ul{padding-left:18px}section p{margin-bottom:4px}\n"
script = vecchia.split("<script>\n")[1].split("</script>")[0].replace("{{", "{").replace("}}", "}")
pagina = f'''<!DOCTYPE html>
<html lang="it"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Mestolune: carte nuove, ondata 1</title>
<meta name="claude:search" content="Carte nuove proposte per un gioco di carte fantasy, da leggere sul telefono. Una fazione alla volta, con numeri, effetti, versione dorata e aspetto delle creature.">
<style>
{stile}</style></head><body>
<nav aria-label="Fazioni">{nav}</nav><main>{corpo}</main>
<script>
{script}</script></body></html>'''
(QUI / "index.html").write_text(pagina, encoding="utf8")

md = ["# Carte nuove, prima ondata (compito 10E: solo progetto)", "",
      "Creato da `proposte/ondata1/genera.py` partendo da `proposte/ondata1/dati.py`. **Il gioco non usa questi dati.** Approvazione una fazione alla volta. Numeri di partenza, da provare con le simulazioni."]
for f in FAZIONI:
    ora, dopo = livelli(f)
    md += ["", f"## {f['nome']}" + (" (approvata il 02/01/2027)" if f.get("approvata") else ""), "", f["idea"], "", "Carte per livello (1-6), da → a: " + ", ".join(f"{a}→{b}" for a, b in zip(ora, dopo)) + ".", ""]
    md += [f"- {pulisci(c)}" for c in f["combo"]]
    md += [""] + ([f"- Regola nuova: {pulisci(n)}" for n in f["nuovo"]] or ["Regole nuove: nessuna."])
    md += ["", "| Liv. | Carta | Att/Sal (dorata) | Effetto | Dorata | Aspetto |", "|---|---|---|---|---|---|"]
    for liv, nome, a, s, testo, oro, asp in f["creature"]:
        md.append(f"| {liv} | {nome} | {a}/{s} ({a*2}/{s*2}) | {testo} | {oro or 'Uguale'} | {asp} |")
    for liv, nome, a, s, testo, oro, asp in f["gettoni"]:
        md.append(f"| Gettone | {nome} | {a}/{s} ({a*2}/{s*2}) | {testo} | {oro or 'Uguale'} | {asp} |")
if PARTITA:
    testo = re.sub(r"<li>", "\n- ", PARTITA); testo = re.sub(r"<h3>", "\n\n### ", testo); testo = re.sub(r"</h3>|<p[^>]*>", "\n\n", testo)
    md += ["", "## Come cambia la partita", re.sub(r"\n{3,}", "\n\n", re.sub(r"<[^>]+>", "", pulisci(testo))).rstrip()]
(QUI / "../../docs/ONDATA_1.md").write_text("\n".join(md) + "\n", encoding="utf8")
