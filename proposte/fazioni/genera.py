# python3 genera.py  ->  index.html (pagina da telefono) e docs/FAZIONI_NUOVE.md
import html, re
from pathlib import Path
from dati import FAZIONI, EROI, GETTONI_PROPOSTI

QUI = Path(__file__).parent
e = lambda t: html.escape(t, quote=False)

def carta(liv, nome, a, s, testo, oro, aspetto, gettone=False):
    liv_t = "Gettone" if gettone else "Livello %d %s" % (liv, "★" * liv)
    oro_t = e(oro) if oro else "Stesso effetto, numeri doppi sopra."
    return f'''<article><p class="liv">{liv_t}</p><h3>{e(nome)}</h3>
<p class="num"><span class="atk">Attacco {a}</span><span class="sal">Salute {s}</span></p>
<p class="testo">{e(testo)}</p><p class="oro"><b>Dorata {a*2}/{s*2}.</b> {oro_t}</p>
<p class="asp">{e(aspetto)}</p></article>'''

def proposta(f):
    p = GETTONI_PROPOSTI.get(f["id"])
    if not p:
        return ""
    vecchia = next(c for c in f["creature"] if c[1] == p["carta"])
    na, ns, nt, no = p["nuova"]
    oro = p["oro"] or ("Stesso effetto, numeri doppi." if p["testo"] != "Nessun effetto." else "")
    regola = f'<p class="testo2">{p["regola"]}</p>' if p["regola"] else ""
    return f'''<div class="proposta"><p class="liv">Nuovo gettone, da approvare</p><h3>{e(p["nome"])}</h3>
<p class="num"><span class="atk">Attacco {p["att"]}</span><span class="sal">Salute {p["sal"]}</span></p>
<p class="testo">{e(p["testo"])}</p><p class="oro"><b>Dorata {p["att"]*2}/{p["sal"]*2}.</b> {e(oro)}</p>
<p class="asp">{e(p["aspetto"])}</p>
<p class="testo2"><b>Lo evoca: {e(p["carta"])}.</b> {e(p["perche"])}</p>
<p class="prima"><b>Oggi</b> {vecchia[2]}/{vecchia[3]}. {e(vecchia[4])}</p>
<p class="dopo"><b>Diventerebbe</b> {na}/{ns}. {e(nt)}<br>Dorata {na*2}/{ns*2}. {e(no)}</p>{regola}
<p>Per dire sì scrivi in chat:</p><p class="frase">Sì al gettone {e(f["nome"])}</p></div>'''

def sezione(f):
    nuovo = "".join(f"<li>{n}</li>" for n in f["nuovo"]) or "<li>Nessuna regola nuova.</li>"
    carte = "".join(carta(*c) for c in f["creature"]) + "".join(carta(*c, gettone=True) for c in f["gettoni"])
    return f'''<section id="{f['id']}" style="--fz:{f['colore']}"><h2>{e(f['nome'])}</h2>
<p class="motto">«{e(f['motto'])}»</p><p>{e(f['gioco'])}</p><p class="storia">{e(f['storia'])}</p>
{proposta(f)}<div class="nuovo"><b>Cose nuove per il gioco</b><ul>{nuovo}</ul></div>{carte}
<div class="rispondi"><p>Fazione approvata. I gettoni nuovi si approvano a parte; per tutti insieme scrivi:</p><p class="frase">Sì a tutti i gettoni</p></div></section>'''

def sezione_eroi():
    righe = "".join(f'''<article><p class="liv">{e(x['fazione'])}</p><h3>{e(x['nome'])}</h3>
<p class="num"><span class="atk">{'Sempre attivo' if x['costo'] is None else 'Costa %d' % x['costo']}</span><span class="sal">Armatura {x['armatura']}</span></p>
<p class="testo"><b>{e(x['potere'])}.</b> {e(x['testo'])}</p><p class="asp">{e(x['aspetto'])}</p></article>''' for x in EROI)
    return f'''<section id="eroi" style="--fz:#ffd58a"><h2>8 eroi nuovi</h2>
<p>Tutti con 30 di salute. Un eroe legato a una fazione compare solo nelle partite in cui quella fazione è sorteggiata.</p>{righe}
<div class="rispondi"><p>Per rispondere scrivi in chat, per esempio:</p><p class="frase">Approvo gli eroi</p><p>oppure il nome dell'eroe e cosa vuoi cambiare.</p></div></section>'''

voci = [(f["id"], f["nome"]) for f in FAZIONI] + ([("eroi", "Eroi")] if EROI else [])
corpo = "".join(map(sezione, FAZIONI)) + (sezione_eroi() if EROI else "")
nav = "".join(f'<a href="#{i}" data-id="{i}">{e(n)}</a>' for i, n in voci)
pagina = f'''<!DOCTYPE html>
<html lang="it"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Mestolune: fazioni nuove</title>
<meta name="claude:search" content="Progetto delle nuove fazioni di un gioco di carte fantasy, da leggere sul telefono. Una fazione alla volta, con motto, modo di giocare, regole nuove e carte con numeri, effetto, versione dorata e aspetto.">
<style>
:root{{--bg:#0b0e2e;--box:#070a2c;--tx:#e6f1ff;--bordo:#7fb0e855;--luce:#7ff0ff;--ambra:#ffd58a;color-scheme:dark}}
*{{box-sizing:border-box;margin:0;padding:0}}
body{{background:var(--bg);color:var(--tx);font:17px/1.45 Georgia,serif;padding:0 14px 40px}}
nav,main{{max-width:620px;margin:0 auto}}
nav{{position:sticky;top:0;z-index:2;background:var(--bg);display:flex;flex-wrap:wrap;gap:6px;padding:10px 0;border-bottom:1px solid var(--bordo)}}
nav a{{flex:1 1 22%;min-height:44px;line-height:1.15;display:flex;align-items:center;justify-content:center;text-align:center;border:1px solid var(--bordo);border-radius:12px;color:var(--tx);text-decoration:none;font-size:13px;padding:4px}}
nav a[aria-current]{{background:var(--luce);color:#050722}}
h2{{font-size:26px;font-weight:400;color:var(--fz);margin:18px 0 2px}}
.motto{{font-style:italic;margin-bottom:8px}}.storia{{opacity:.75;font-size:15px;margin-top:6px}}
.nuovo,.rispondi{{border:1px dashed var(--ambra);border-radius:12px;padding:10px 12px;margin:14px 0}}
.nuovo ul{{padding-left:18px}}
article{{background:var(--box);border:1px solid var(--bordo);border-left:5px solid var(--fz);border-radius:12px;padding:12px;margin-bottom:10px}}
.liv{{font-size:13px;color:var(--ambra)}}h3{{font-size:20px;font-weight:400}}
.num{{display:flex;gap:8px;margin:6px 0;font-size:15px}}
.num span{{border-radius:8px;padding:2px 10px}}.atk{{background:#5a3b0c}}.sal{{background:#5c1426}}
.testo{{font-size:18px}}.oro{{font-size:15px;color:var(--ambra);margin-top:6px}}.asp{{font-size:14px;opacity:.7;margin-top:6px}}
.proposta{{border:2px solid var(--ambra);border-radius:12px;padding:12px;margin:14px 0;background:var(--box)}}
.testo2{{margin:10px 0}}.prima{{opacity:.7;font-size:15px}}.dopo{{margin:6px 0 10px}}
.frase{{font-size:20px;color:var(--luce);margin:4px 0}}
</style></head><body>
<nav aria-label="Fazioni">{nav}</nav><main>{corpo}</main>
<script>
const s=[...document.querySelectorAll('section')],a=[...document.querySelectorAll('nav a')];
function mostra(){{const id=s.some(x=>x.id===location.hash.slice(1))?location.hash.slice(1):s[0].id;
s.forEach(x=>x.hidden=x.id!==id);a.forEach(x=>x.dataset.id===id?x.setAttribute('aria-current','page'):x.removeAttribute('aria-current'));scrollTo(0,0)}}
addEventListener('hashchange',mostra);mostra();
</script></body></html>'''
(QUI / "index.html").write_text(pagina, encoding="utf8")

md = ["# Fazioni ed eroi nuovi (compito 10A: solo progetto)", "",
      "Creato da `proposte/fazioni/genera.py` partendo da `proposte/fazioni/dati.py`. **Il gioco non usa questi dati.** Approvato dall'utente il 02/01/2027. Numeri di partenza, da provare con le simulazioni.", "",
      "In ogni partita si sorteggiano 5 fazioni; gli Avventori ci sono sempre."]
pulisci = lambda t: re.sub(r"</?b>", "**", t)
for f in FAZIONI:
    md += ["", f"## {f['nome']}", "", f"*{f['motto']}*", "", f["gioco"], "", f["storia"], "", "Novità:", ""]
    md += [f"- {pulisci(n)}" for n in f["nuovo"]] or ["- Nessuna regola nuova."]
    md += ["", "| Liv. | Carta | Att/Sal (dorata) | Effetto | Dorata | Aspetto |", "|---|---|---|---|---|---|"]
    for liv, nome, a, s, testo, oro, asp in f["creature"] + f["gettoni"]:
        md.append(f"| {liv} | {nome} | {a}/{s} ({a*2}/{s*2}) | {testo} | {oro or 'Uguale'} | {asp} |")
if EROI:
    md += ["", "## Eroi", "", "| Eroe | Fazione | Potere | Costo | Armatura | Effetto | Aspetto |", "|---|---|---|---|---|---|---|"]
    for x in EROI:
        md.append(f"| {x['nome']} | {x['fazione']} | {x['potere']} | {'passivo' if x['costo'] is None else x['costo']} | {x['armatura']} | {x['testo']} | {x['aspetto']} |")
md += ["", "## Gettoni proposti (da approvare)", "", "Le carte qui sopra restano quelle approvate finché l'utente non dice sì. Vermi di Brace ha già il Vermetto.", "",
       "| Fazione | Gettone | Att/Sal (dorata) | Effetto | Lo evoca | Carta dopo la modifica |", "|---|---|---|---|---|---|"]
for f in FAZIONI:
    p = GETTONI_PROPOSTI.get(f["id"])
    if p:
        na, ns, nt, _ = p["nuova"]
        md.append(f"| {f['nome']} | {p['nome']} | {p['att']}/{p['sal']} ({p['att']*2}/{p['sal']*2}) | {p['testo']} | {p['carta']} | {na}/{ns}. {nt} |")
(QUI / "../../docs/FAZIONI_NUOVE.md").write_text("\n".join(md) + "\n", encoding="utf8")
