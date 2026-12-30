# Costruisce docs/MONDO.md, docs/CARTE.md e documento/index.html da docs/dati/carte.json.
# uso: python3 genera.py <cartella node_modules>   (serve solo a chi sviluppa)
import json, sys, base64, re, pathlib, html
R = pathlib.Path(__file__).resolve().parents[2]; NM = pathlib.Path(sys.argv[1])
D = json.loads((R/"docs/dati/carte.json").read_text(encoding="utf-8"))
FZ = {f["id"]:f for f in D["fazioni"]}
FZ["avventori"] = {"id":"avventori","nome":"Avventori","gioco":"Senza fazione: entrano in qualsiasi squadra."}
e = html.escape
costo = lambda h: "passivo" if h["costo"] is None else f"costo {h['costo']}"

# ---------- documenti
m = ["# Il mondo","","**Compito 2: da provare.** Il nome del gioco è ancora da scegliere: vedi [SCELTE.md](SCELTE.md).","","## La taverna",""]
for p in D["mondo"]: m += [p,""]
m += [f"**L'oste, {D['locandiere']['nome']}.** {D['locandiere']['testo']}","","## Le fazioni",""]
for f in D["fazioni"]: m += [f"### {f['nome']}","",f"*{f['motto']}*","",f["storia"],"",f"**Come si gioca:** {f['gioco']}",""]
m += ["Gli **Avventori** sono clienti senza fazione: entrano in qualsiasi squadra."]
(R/"docs/MONDO.md").write_text("\n".join(m)+"\n",encoding="utf-8")

v = lambda x: " **Soggetto verde: sfondo magenta.**" if x["verde"] else ""
m = ["# Eroi, creature e magie","","**Compito 2: da provare.** File generato da [`dati/carte.json`](dati/carte.json) con `documento/sorgenti/genera.py`: si cambiano i dati, non questo file. Le regole sono in [REGOLE_BATTAGLIA.md](REGOLE_BATTAGLIA.md).","","## Eroi","","Tutti hanno 30 salute.",""]
for h in D["eroi"]:
    m += [f"### {h['nome']}","",h["carattere"],"",f"- **{h['potere']}** ({costo(h)}): {h['testo']}",f"- Armatura: {h['armatura']}",f"- Immagine: {h['visivo']}{v(h)}",""]
m += ["## Creature",""]
for n in range(1,7):
    m += [f"### Livello {n}",""]
    for c in [c for c in D["creature"] if c["livello"]==n]:
        m += [f"#### {c['nome']}","",f"{FZ[c['fazione']]['nome']} · {c['attacco']}/{c['salute']} (dorata {c['attacco']*2}/{c['salute']*2}) · abilità: {', '.join(c['abilita']) or 'solo effetto scritto'}","",f"- Carta: {c['testo']}",f"- Dorata: {c['dorata']}",f"- Immagine: {c['visivo']}{v(c)}",""]
m += ["## Gettoni","","Non si comprano. Dorati hanno attacco e salute doppi.",""]
for c in D["gettoni"]: m += [f"- **{c['nome']}** ({FZ[c['fazione']]['nome']}) {c['attacco']}/{c['salute']}{' · Provocazione' if c['abilita'] else ''}. Immagine: {c['visivo']}"]
m += ["","## Magie della taverna",""]
for s in D["magie"]: m += [f"### {s['nome']}","",f"Livello {s['livello']} · costo {s['costo']}","",f"- Effetto: {s['testo']}",f"- Immagine: {s['visivo']}{v(s)}",""]
m += ["## L'oste","",f"- **{D['locandiere']['nome']}**. Immagine: {D['locandiere']['visivo']}"]
(R/"docs/CARTE.md").write_text("\n".join(m)+"\n",encoding="utf-8")

# ---------- pagina
def font(nome, pacco, peso=400):
    b = (NM/f"@fontsource/{pacco}/files/{pacco}-latin-{peso}-normal.woff2").read_bytes()
    return f"@font-face{{font-family:'{nome}';font-weight:{peso};font-display:swap;src:url(data:font/woff2;base64,{base64.b64encode(b).decode()}) format('woff2')}}"
CSSF = "".join([font("Philosopher","philosopher"),font("Philosopher","philosopher",700)]+[font(n,p) for n,p,_ in D["caratteri"]])
tav = re.search(r"\[data-p=c\]\{[^}]*?--tav:url\(([^)]+)\)", (R/"proposte/index.html").read_text()).group(1)
def num(cl,x,l): return f'<b class="n {cl}" aria-label="{l} {x}"><i>{x}</i></b>'
verde = lambda x: '<span class="verde">sfondo magenta</span>' if x["verde"] else ""
def img(x): return f'<details><summary>Immagine {verde(x)}</summary><p>{e(x["visivo"])}</p></details>'

eroi = "".join(f'''<article><h3>{e(h["nome"])}</h3><p class="sotto">{e(h["carattere"])}</p>
<p><strong>{e(h["potere"])}</strong> · {costo(h)}<br>{e(h["testo"])}</p><p class="sotto">Armatura {h["armatura"]} · salute 30</p>{img(h)}</article>''' for h in D["eroi"])
def carta(c, gett=False):
    return f'''<article class="c f-{c["fazione"]}" data-f="{c["fazione"]}" data-l="{c["livello"]}">
<header>{num("liv",c["livello"],"livello")}<div><h3>{e(c["nome"])}</h3><p class="sotto">{e(FZ[c["fazione"]]["nome"])}{" · gettone" if gett else ""}</p></div></header>
<p>{e(c.get("testo") or (", ".join(c["abilita"]) or "Nessuna abilità."))}</p>
<div class="val">{num("att",c["attacco"],"attacco")}<p class="oro">{"" if gett else f'<strong>Dorata {c["attacco"]*2}/{c["salute"]*2}.</strong> {e(c["dorata"])}'}</p>{num("sal",c["salute"],"salute")}</div>{img(c)}</article>'''
creature = "".join(carta(c) for c in sorted(D["creature"],key=lambda c:(c["livello"],list(FZ).index(c["fazione"]))))
gettoni = "".join(carta(c,True) for c in D["gettoni"])
magie = "".join(f'''<article><header><b class="n mon" aria-label="costo {s["costo"]}"><i>{s["costo"]}</i></b><div><h3>{e(s["nome"])}</h3><p class="sotto">Magia di livello {s["livello"]} · costa {s["costo"]}</p></div></header><p>{e(s["testo"])}</p>{img(s)}</article>''' for s in D["magie"])
fazioni = "".join(f'<article class="f-{f["id"]}"><h3>{e(f["nome"])}</h3><p class="sotto">{e(f["motto"])}</p><p>{e(f["storia"])}</p><p><strong>Come si gioca:</strong> {e(f["gioco"])}</p></article>' for f in D["fazioni"])
nomi = "".join(f'<article class="nome"><h3>{i}. {e(n)}{" <span class=consiglio>consigliato</span>" if i==1 else ""}</h3><p>{e(t)}</p></article>' for i,(n,t) in enumerate(D["nomi"],1))
car = "".join(f'''<article><p class="sotto"><strong>{e(n)}</strong>. {e(t)}</p><div style="font-family:'{n}'"><p class="prova">Zuppa Bollente</p><p class="prova2">Guardiana di Ghisa · Potenzia uva uvuv</p></div>
<button data-font="{n}" aria-pressed="{str(i==0).lower()}">Prova sui titoli</button></article>''' for i,(n,_,t) in enumerate(D["caratteri"]))
def chips(attr, voci): return f'<div class="chips" role="group">' + "".join(f'<button data-{attr}="{k}" aria-pressed="{str(k=="").lower()}">{t}</button>' for k,t in voci) + '</div>'
F = chips("ff", [("","Tutte"),("dispensa","Dispensa"),("muschio","Muschio"),("lanterne","Lanterne"),("gazze","Gazze"),("avventori","Avventori")])
L = chips("fl", [("","Tutti i livelli")]+[(str(i),str(i)) for i in range(1,7)])
scelte = [("Il nome","Mestolune: inventato, corto, si ricorda."),("Il carattere dei titoli","MedievalSharp: la «u» è chiara e le punte richiamano i cristalli."),("Le dorate","Raddoppiano anche i numeri scritti nell'effetto: la terza copia si sente davvero e la regola non ha eccezioni."),("Mestolata","Costo 1: +1 salute alla creatura più a sinistra, +1 attacco a quella più a destra. È piccola e insegna che il posto conta.")]
sc = "".join(f"<li><strong>{a}</strong><br>Consiglio: {e(b)}</li>" for a,b in scelte)
CSS = """
*{box-sizing:border-box;margin:0;padding:0}
html{-webkit-text-size-adjust:100%;text-size-adjust:100%;background:#141228;scroll-behavior:smooth;scroll-padding-top:64px}
body{color:#e6f1ff;font:16px/1.45 'Philosopher',Georgia,serif;padding:0 max(12px,env(safe-area-inset-right)) 60px max(12px,env(safe-area-inset-left))}
body::before{content:"";position:fixed;inset:0;z-index:-1;background:#141228 url(TAV) center/cover}
main{max-width:720px;margin:0 auto}
h1,h2,h3{font-family:var(--ft,'Metamorphous'),serif;font-weight:400;line-height:1.2;text-shadow:0 0 8px #050722}
h1{font-size:26px;text-align:center;padding:20px 0 4px}h2{font-size:22px;margin:30px 0 12px;color:#7ff0ff}h3{font-size:18px}
nav{position:sticky;top:0;z-index:2;background:#070a2cf2;margin:8px -12px 0;padding:8px 12px;display:flex;gap:6px;overflow-x:auto}
nav a,button{flex:none;min-height:40px;min-width:40px;display:inline-flex;align-items:center;justify-content:center;padding:0 14px;border-radius:20px;border:1px solid #7fb0e8;background:#070a2ce6;color:#e6f1ff;font:15px 'Philosopher',serif;text-decoration:none;cursor:pointer}
button[aria-pressed=true]{background:#7ff0ff;color:#050722}
article,.box{background:#070a2ce0;border:1px solid #7fb0e8;border-radius:12px;padding:12px;margin-bottom:10px}
article p,.box p{margin-top:6px}ol{padding-left:22px}li{margin-bottom:8px}
.sotto{color:#a9c4ee;font-size:14px}.consiglio,.verde{font:13px 'Philosopher',serif;border-radius:10px;padding:1px 8px;background:#7ff0ff;color:#050722;white-space:nowrap}
.verde{background:#e02fa0;color:#fff}
header{display:flex;gap:10px;align-items:center}header p{margin-top:0}
.n{flex:none;display:grid;place-items:center;width:40px;height:40px;font-size:19px;color:#fff;text-shadow:0 0 3px #050722,0 1px 2px #050722;position:relative;isolation:isolate}
.n i{font-style:normal}.n::before{content:"";position:absolute;inset:0;z-index:-1}
.liv::before{background:linear-gradient(#8fd8ff,#2a5fb8);clip-path:polygon(50% 0,100% 25%,100% 75%,50% 100%,0 75%,0 25%)}
.att::before{background:linear-gradient(#ffd27a,#b86a10);clip-path:polygon(50% 0,100% 50%,50% 100%,0 50%)}
.sal::before{background:linear-gradient(#ff7a96,#a3102e);clip-path:polygon(50% 100%,4% 52%,0 28%,14% 8%,34% 6%,50% 22%,66% 6%,86% 8%,100% 28%,96% 52%)}
.mon::before{border-radius:50%;background:linear-gradient(#cfe4ff,#56709c)}
.val{display:flex;gap:10px;align-items:center;margin-top:8px}.val .oro{flex:1;margin:0;font-size:13px;color:#ffe2a0;text-align:center}
summary{min-height:40px;display:flex;align-items:center;gap:8px;color:#7ff0ff;cursor:pointer}
.f-dispensa{border-left:5px solid #e0a15a}.f-muschio{border-left:5px solid #b58cff}.f-lanterne{border-left:5px solid #7ff0ff}.f-gazze{border-left:5px solid #ff7a96}.f-avventori{border-left:5px solid #9aa4bd}
.chips{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:8px}
.prova{font-size:30px;margin:8px 0 0}.prova2{font-size:18px;margin-bottom:8px}
[hidden]{display:none!important}
@media (prefers-reduced-motion:reduce){html{scroll-behavior:auto}}
""".replace("TAV",tav)
JS = """
const tutti=s=>[...document.querySelectorAll(s)];let ff='',fl='';
function filtra(){let n=0;tutti('#lista article').forEach(a=>{const si=(!ff||a.dataset.f===ff)&&(!fl||a.dataset.l===fl);a.hidden=!si;n+=si});
document.getElementById('conta').textContent=n===1?'1 creatura':n+' creature';document.getElementById('vuoto').hidden=n>0}
tutti('[data-ff],[data-fl]').forEach(b=>b.onclick=()=>{const k='ff' in b.dataset?'ff':'fl';if(k==='ff')ff=b.dataset.ff;else fl=b.dataset.fl;tutti('[data-'+k+']').forEach(x=>x.setAttribute('aria-pressed',x===b));filtra()});
tutti('[data-font]').forEach(b=>b.onclick=()=>{document.documentElement.style.setProperty('--ft',"'"+b.dataset.font+"'");tutti('[data-font]').forEach(x=>x.setAttribute('aria-pressed',x===b))});
"""
H = f"""<!DOCTYPE html>
<html lang="it">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>Documento di gioco</title>
<meta name="claude:search" content="Documento di gioco di un gioco di carte fantasy ambientato in una taverna: nomi proposti, mondo, fazioni, eroi, creature e magie. Le creature si filtrano per fazione e livello e si possono confrontare i caratteri dei titoli. Stile notturno, in italiano, per telefono.">
<!-- Caratteri SIL OFL 1.1: Philosopher, Metamorphous, MedievalSharp, Berkshire Swash, Fondamento. Tavolo: disegno originale dalle proposte. -->
<style>{CSSF}{CSS}</style>
</head>
<body>
<main>
<h1>Documento di gioco</h1>
<p class="sotto" style="text-align:center">Compito 2, da provare · stile Notte Incantata</p>
<nav><a href="#scelte">Da scegliere</a><a href="#nomi">Nomi</a><a href="#mondo">Mondo</a><a href="#eroi">Eroi</a><a href="#creature">Creature</a><a href="#magie">Magie</a><a href="#caratteri">Caratteri</a></nav>
<section id="scelte"><h2>Da scegliere</h2><div class="box"><ol>{sc}</ol></div></section>
<section id="nomi"><h2>Cinque nomi</h2>{nomi}<p class="sotto">Nella ricerca sul web non ho trovato giochi con questi nomi. Non è un controllo sui marchi registrati.</p></section>
<section id="mondo"><h2>La taverna</h2><div class="box">{"".join(f"<p>{e(p)}</p>" for p in D["mondo"])}<p><strong>{e(D["locandiere"]["nome"])}.</strong> {e(D["locandiere"]["testo"])}</p></div><h2>Le fazioni</h2>{fazioni}</section>
<section id="eroi"><h2>Gli otto eroi</h2>{eroi}</section>
<section id="creature"><h2>Le creature</h2>{F}{L}<p class="sotto" id="conta" aria-live="polite">40 creature</p><div id="lista">{creature}</div><p id="vuoto" class="box" hidden>Nessuna creatura con questi filtri.</p><h2>Gettoni evocati</h2>{gettoni}</section>
<section id="magie"><h2>Magie della taverna</h2>{magie}</section>
<section id="caratteri"><h2>Carattere dei titoli</h2>{car}</section>
</main>
<script>{JS}</script>
</body>
</html>
"""
(R/"documento/index.html").write_text(H,encoding="utf-8"); print(len(H)//1024,"KB")
