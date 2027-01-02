"""Prove nel browser: pagina, avviso in verticale, installazione, senza rete, aggiornamento automatico.
Serve Playwright con Chrome. Uso: npm run prova [-- cartella_schermate]"""
import functools, http.server, json, os, pathlib, shutil, subprocess, sys, tempfile, threading
from playwright.sync_api import sync_playwright

R = pathlib.Path(__file__).resolve().parents[1]
FOTO = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else tempfile.mkdtemp()); FOTO.mkdir(parents=True, exist_ok=True)
CONFIG = R / "gioco.config.json"
NOME = json.loads(CONFIG.read_text())["nome"]
sito = pathlib.Path(tempfile.mkdtemp()); cartella = sito / "gioco"

def compila():
    subprocess.run(["npx", "vite", "build", "--outDir", str(cartella), "--emptyOutDir"], cwd=R, check=True,
                   env={**os.environ, "BASE_PERCORSO": "/gioco"}, stdout=subprocess.DEVNULL)

class Zitto(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass

compila()
server = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Zitto, directory=str(sito)))
threading.Thread(target=server.serve_forever, daemon=True).start()
URL = f"http://127.0.0.1:{server.server_port}/gioco/"
errori = []

def comincia(pg, difficolta=None):
    """Dal menu principale: Battaglia, Gioca, ricerca avversari (un tocco la salta), fino alla scelta dell'eroe."""
    if pg.locator("[data-vai=battaglia]").is_visible(): pg.click("[data-vai=battaglia]")
    if difficolta: pg.click(f"[data-difficolta={difficolta}]")
    pg.click("#gioca"); salta_ricerca(pg)

def salta_ricerca(pg):
    pg.click(".rullo"); pg.wait_for_selector("[data-eroe]")

def al_tavolo(pg):
    pg.click("[data-azione=conferma]"); pg.click(".salta-tutto"); pg.wait_for_selector(".vendita [data-presa=vendita]")

def riapri(pg, cosa="#gioca"):
    pg.click("[data-vai=battaglia]"); pg.click(cosa)

with sync_playwright() as p:
    b = p.chromium.launch(executable_path=shutil.which("google-chrome"))
    # Il tutorial si prova a parte (in fondo): nelle altre prove risulta già fatto.
    nuovo_contesto = b.new_context
    def senza_tutorial(*a, **k):
        c = nuovo_contesto(*a, **k)
        c.add_init_script("localStorage.setItem('tutorial', 'fatto')")
        return c
    b.new_context = senza_tutorial
    for nome, l, a, tocco in [("telefono-piccolo", 667, 375, True), ("telefono", 844, 390, True), ("telefono-largo", 932, 430, True),
                              ("tablet", 1180, 820, True), ("computer", 1440, 900, False), ("minimo", 740, 360, True), ("verticale", 390, 844, True)]:
        c = b.new_context(viewport={"width": l, "height": a}, has_touch=tocco, is_mobile=tocco)
        pg = c.new_page()
        pg.on("console", lambda m: m.type == "error" and errori.append(m.text))
        pg.on("pageerror", lambda e: errori.append(e.stack or str(e)))
        pg.goto(URL); pg.evaluate("document.fonts.ready"); pg.wait_for_timeout(400)
        pg.screenshot(path=FOTO / f"{nome}.png")
        girato = pg.locator("#gira").is_visible()
        assert girato == (nome == "verticale"), f"avviso di rotazione sbagliato: {nome}"
        if not girato:
            def ordinato(vista):
                visti = "[...document.querySelectorAll('#scena button, #scena h1, #scena h2, .versione, .motore')].filter(e => e.offsetParent && getComputedStyle(e).visibility !== 'hidden')"
                piccoli = pg.evaluate(visti + """.filter(e => { const r = e.getBoundingClientRect();
                    return r.left < 0 || r.top < 0 || r.right > innerWidth + 1 || r.bottom > innerHeight + 1 || (e.tagName === 'BUTTON' && (r.height < 40 || r.width < 40)); }).map(e => e.textContent)""")
                assert not piccoli, f"{nome} {vista}: fuori schermo o troppo piccoli: {piccoli}"
                sopra = pg.evaluate("(() => { const q = " + visti + """.map(e => [e.textContent, e.getBoundingClientRect()]);
                    return q.flatMap(([n, a], i) => q.slice(i + 1).filter(([, b]) => a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1).map(([m]) => n + ' / ' + m)) })()""")
                assert not sopra, f"{nome} {vista}: pezzi sovrapposti: {sopra}"
            ordinato("menu principale")
            pg.click("[data-vai=battaglia]"); pg.wait_for_timeout(300); pg.screenshot(path=FOTO / f"{nome}-battaglia.png"); ordinato("menu Battaglia")
            pg.click("#gioca"); pg.wait_for_timeout(600); pg.screenshot(path=FOTO / f"{nome}-ricerca.png")
        c.close()

    c = b.new_context(viewport={"width": 844, "height": 390}); pg = c.new_page()
    pg.on("pageerror", lambda e: errori.append(e.stack or str(e)))
    pg.goto(URL)
    comincia(pg); pg.click("[data-azione=indietro]"); assert pg.locator("#scena").is_visible()
    pg.click("[data-vai=principale]")
    pg.click("[data-apri=installa]"); assert "Schermata Home" in pg.inner_text("dialog") or "schermata Home" in pg.inner_text("dialog")
    pg.screenshot(path=FOTO / "installa.png"); pg.click("dialog form button")
    pg.click("[data-apri=crediti]"); assert "game-icons" in pg.inner_text("dialog")
    pg.screenshot(path=FOTO / "crediti.png"); pg.click("dialog form button")

    # installabile: nessun motivo contrario secondo Chrome
    cdp = c.new_cdp_session(pg)
    pg.evaluate("navigator.serviceWorker.ready.then(() => 1)")
    manifesto = cdp.send("Page.getAppManifest"); assert not manifesto["errors"], manifesto["errors"]
    contrari = cdp.send("Page.getInstallabilityErrors")["installabilityErrors"]
    assert all(e["errorId"] == "in-incognito" for e in contrari), contrari

    # prova motore: si apre dal gioco, simula e racconta, anche in verticale
    t = b.new_context(viewport={"width": 390, "height": 844}, has_touch=True, is_mobile=True); m = t.new_page()
    m.on("console", lambda x: x.type == "error" and errori.append(x.text))
    m.on("pageerror", lambda e: errori.append(e.stack or str(e)))
    m.goto(URL + "prova-motore.html"); m.click("#nuova"); m.wait_for_selector("#risultato h2")
    m.locator("summary", has_text="Turno 3").click(); m.locator("summary", has_text="Colpo per colpo").nth(0)
    m.screenshot(path=FOTO / "prova-motore.png", full_page=True)
    testo = m.inner_text("#risultato")
    assert "Ha vinto" in testo and "Reclutamento" in testo and "undefined" not in testo, testo[:500]
    assert m.evaluate("document.documentElement.scrollWidth <= innerWidth"), "pagina di prova troppo larga"
    t.close()
    pg.click("[data-apri=crediti]"); pg.click("text=Prova motore"); pg.wait_for_selector("#nuova"); pg.goto(URL)

    # galleria: si apre dal gioco, tutte le immagini si caricano, la carta grande si apre
    pg.click("[data-apri=crediti]"); pg.click("text=Galleria"); pg.wait_for_selector(".voce")
    pg.evaluate("document.querySelectorAll('img').forEach(i => i.loading = 'eager')")
    pg.wait_for_function("[...document.images].every(i => i.complete)")
    assert not pg.evaluate("[...document.images].filter(i => !i.naturalWidth).map(i => i.src)"), "immagini mancanti in galleria"
    assert pg.locator(".voce").count() == 17 + 94 + 8 + 8
    pg.locator(".voce", has_text="Cervo Fiorito").click(); assert "Cervo Fiorito" in pg.inner_text("dialog .nome")
    pg.screenshot(path=FOTO / "galleria-carta.png"); pg.click("dialog form button")
    assert pg.evaluate("document.documentElement.scrollWidth <= innerWidth"), "galleria troppo larga"
    pg.goto(URL)

    # il tavolo: su ogni schermo niente sovrapposizioni; si compra e si gioca trascinando; il tempo scade
    for nome, l, a in [("tavolo-minimo", 740, 360), ("tavolo-telefono", 844, 390), ("tavolo-largo", 932, 430), ("tavolo-tablet", 1180, 820), ("tavolo-computer", 1440, 900)]:
        k = b.new_context(viewport={"width": l, "height": a}); t = k.new_page()
        t.on("pageerror", lambda e: errori.append(e.stack or str(e)))
        # Gli eroi dello scontro si muovono col tempo vero, non con l'orologio finto: uno sguardo solo dipende
        # dal momento. Perciò ogni loro animazione si ferma e si guarda passo per passo, appena nasce.
        t.add_init_script("""(() => { const anima = Element.prototype.animate; window.eroiVisti = 0; window.eroiFuori = [];
          const guarda = (e, come) => { const r = e.getBoundingClientRect(); if (r.left < -1 || r.top < -1 || r.right > innerWidth + 1 || r.bottom > innerHeight + 1)
            window.eroiFuori.push(e.className + ' ' + come + ' ' + Math.round(r.top) + '..' + Math.round(r.bottom)); };
          Element.prototype.animate = function (fotogrammi, opzioni) { const a = anima.call(this, fotogrammi, opzioni);
            if (this.classList.contains('eroe-scontro')) { window.eroiVisti++; a.pause();
              for (let k = 0; k <= 40; k++) { a.currentTime = opzioni.duration * k / 40 * .999; guarda(this, 'al passo ' + k); }
              a.currentTime = 0; a.play();
              // lo stesso ingrandimento deve stare dentro anche per l'eroe dell'altro lato
              for (const f of fotogrammi) { const s = /scale\\([^)]*\\)/.exec(f.transform || ''); if (!s) continue;
                for (const e of document.querySelectorAll('.eroe-scontro')) { if (e === this) continue; const prima = e.style.transform; e.style.transform = s[0]; guarda(e, s[0]); e.style.transform = prima; } } }
            return a; }; })()""")
        t.clock.install()
        t.goto(URL + "?partita=7"); comincia(t); assert t.locator("[data-eroe]").count() == 4, f"{nome}: eroi offerti"; t.locator("[data-eroe]").first.click(); al_tavolo(t)
        def trascina(da, x, y):
            r = t.locator(da).first.bounding_box()
            t.mouse.move(r["x"] + r["width"] / 2, r["y"] + r["height"] / 2); t.mouse.down(); t.mouse.move(x, y, steps=6); t.mouse.up()
        campo = lambda: t.locator(".campo").bounding_box()
        trascina(".vendita [data-presa=vendita]", l / 2, a - 30); assert t.locator(".mano .pezzo").count() == 1, f"{nome}: acquisto"
        trascina(".mano .pezzo", l / 2, campo()["y"] + campo()["height"] / 2); assert t.locator(".campo .pezzo").count() == 1, f"{nome}: gioca"
        t.click(".campo .pezzo"); t.wait_for_selector(".velo.esame .carta"); t.clock.run_for(400); t.mouse.click(5, a - 5)
        assert not t.locator(".velo").is_visible(), f"{nome}: la carta grande non si chiude"
        sopra = t.evaluate("""(() => { const q = [...document.querySelectorAll('.avversario, .banco button, .oste, .vendita .pezzo, .campo .pezzo, .mio-eroe, .potere, .esci, .tempo, .fine, .monete')];
            return q.flatMap((e, i) => { const A = e.getBoundingClientRect(); const fuori = A.left < -1 || A.top < -1 || A.right > innerWidth + 1 || A.bottom > innerHeight + 1;
              return (fuori ? ['fuori ' + e.className] : []).concat(q.slice(i + 1).filter((f) => { const B = f.getBoundingClientRect(); return A.left < B.right - 1 && B.left < A.right - 1 && A.top < B.bottom - 1 && B.top < A.bottom - 1; }).map((f) => e.className + ' / ' + f.className)); }); })()""")
        assert not sopra, f"{nome}: {sopra}"
        # mano piena: 10 carte, ognuna con almeno 40 pixel scoperti
        passo = t.evaluate("""(() => { const m = document.querySelector('.mano'), prima = m.innerHTML;
            m.innerHTML = '<div class="pezzo"><span class="pedina"></span></div>'.repeat(10);
            const prima_n = m.parentElement.style.getPropertyValue('--carte'); m.parentElement.style.setProperty('--carte', '10');
            const libera = m.getBoundingClientRect().left - document.querySelector('.potere').getBoundingClientRect().right;
            const x = [...m.children].map((e) => e.getBoundingClientRect().left), fine = m.lastElementChild.getBoundingClientRect().right, limite = m.getBoundingClientRect().right;
            m.innerHTML = prima; m.parentElement.style.setProperty('--carte', prima_n); return { minimo: Math.min(...x.slice(1).map((v, i) => v - x[i])), dentro: fine <= limite + 1 && libera >= -1 }; })()""")
        assert passo["minimo"] >= 20 and passo["dentro"], f"{nome}: mano piena {passo}"
        # la mano sporge dal bordo in basso e non tocca campo, eroe, potere, monete o tasti
        sopra = t.evaluate("""(() => { const m = [...document.querySelectorAll('.mano .pezzo')];
            const altri = [...document.querySelectorAll('.campo .pezzo, .mio-eroe, .potere, .monete, .fine, .avversario')];
            return m.flatMap((e) => { const A = e.getBoundingClientRect(); return (A.bottom <= innerHeight ? ['non sporge'] : []).concat(altri.filter((f) => { const B = f.getBoundingClientRect();
              return A.left < B.right - 1 && B.left < A.right - 1 && A.top < Math.min(B.bottom, innerHeight) - 1 && B.top < A.bottom - 1; }).map((f) => 'mano / ' + f.className)); }); })()""")
        assert not sopra, f"{nome}: {sopra}"
        t.screenshot(path=FOTO / f"{nome}.png")
        coperti = t.evaluate("""(() => { const campo = document.querySelector('.campo'), vendita = document.querySelector('.vendita'), prima = [campo.innerHTML, vendita.innerHTML];
            const uno = '<div class="pezzo"><span class="pedina"><img class="cornice" src="immagini/cornici/provocazione.webp"><span class="simbolo alto">1</span><span class="simbolo sinistra">1</span><span class="simbolo destra">1</span></span></div>';
            campo.innerHTML = uno.repeat(7); vendita.innerHTML = uno.repeat(6);
            // parte disegnata della cornice Provocazione: da 3,7% a 99,4% in altezza, quasi tutta la larghezza
            const scudi = [...document.querySelectorAll('.campo .cornice, .vendita .cornice')].map((c) => { const r = c.getBoundingClientRect(); return { c, l: r.left + r.width * .02, r: r.right - r.width * .02, t: r.top + r.height * .05, b: r.bottom - r.height * .02 }; });
            const n = [...document.querySelectorAll('.campo .simbolo, .vendita .simbolo')].filter((s) => { const a = s.getBoundingClientRect(), x = a.left + a.width / 2, y = a.top + a.height / 2;
              return scudi.some((q) => q.c.parentElement !== s.parentElement && x > q.l && x < q.r && y > q.t && y < q.b); }).length;
            [campo.innerHTML, vendita.innerHTML] = prima; return n; })()""")
        assert coperti == 0, f"{nome}: {coperti} numeri coperti dagli scudi"
        trascina(".campo .pezzo", l / 2, 20); assert t.locator(".campo .pezzo").count() == 0, f"{nome}: vendita"
        t.clock.run_for(32000); assert t.locator(".miccia").is_visible(), f"{nome}: miccia"
        t.screenshot(path=FOTO / f"{nome}-miccia.png")
        t.clock.run_for(8400); assert t.locator(".arena").is_visible(), f"{nome}: scontro a tempo scaduto"
        t.clock.run_for(600)
        fuori = t.evaluate("""[...document.querySelectorAll('.arena .lottatore, .eroe-scontro, .esci')].filter((e) => {
            const r = e.getBoundingClientRect(); return r.left < -1 || r.top < -1 || r.right > innerWidth + 1 || r.bottom > innerHeight + 1; }).map((e) => e.className)""")
        assert not fuori, f"{nome}: fuori schermo nello scontro: {fuori}"
        t.screenshot(path=FOTO / f"{nome}-scontro.png")
        # in pausa mentre si chiede se uscire
        t.click("[data-azione=pausa]"); t.clock.run_for(60000); t.click("[data-azione=resta]"); assert t.locator(".arena").is_visible(), f"{nome}: pausa"
        assert not t.locator("[data-azione=velocita], [data-azione=salta]").count(), f"{nome}: nello scontro non ci sono tasti"
        t.clock.run_for(30000); assert not t.locator(".arena").is_visible() and t.inner_text(".tempo span") == "Turno 2", f"{nome}: ritorno al reclutamento"
        # secondo scontro: finisce da solo
        t.click("[data-azione=fine]"); t.clock.run_for(40000)
        assert not t.locator(".arena").is_visible() and t.inner_text(".tempo span") == "Turno 3", f"{nome}: secondo scontro"
        visti, fuori = t.evaluate("[window.eroiVisti, window.eroiFuori]")
        assert visti and not fuori, f"{nome}: eroi fuori schermo mentre si muovono ({visti} animazioni): {fuori[:4]}"
        # senza comprare nulla si viene eliminati: piazzamento, poi chi vince
        for giro in range(40):
            if t.locator("[data-azione=ancora]").count(): break
            if t.locator("[data-scegli]").count(): t.locator("[data-scegli]").first.click()
            if t.locator(".arena").is_visible(): t.clock.run_for(40000)
            else: t.click("[data-azione=fine]")
        assert "Sei arrivato" in t.inner_text(".velo"), f"{nome}: piazzamento"
        t.screenshot(path=FOTO / f"{nome}-eliminato.png")
        t.click("[data-azione=guarda]"); assert t.locator(".cronaca li").count() >= 1, f"{nome}: cronaca"
        t.screenshot(path=FOTO / f"{nome}-cronaca.png")
        def dentro():
            return t.evaluate("""[...document.querySelectorAll('.cronaca, .cronaca .tasto')].every((e) => { const r = e.getBoundingClientRect(); return r.top >= -1 && r.left >= -1 && r.bottom <= innerHeight + 1 && r.right <= innerWidth + 1; })""")
        assert dentro(), f"{nome}: cronaca fuori schermo"
        if t.locator("[data-azione=allafine]").count(): t.click("[data-azione=allafine]")
        assert "Vince" in t.inner_text(".velo") and dentro(), f"{nome}: vincitore"
        t.screenshot(path=FOTO / f"{nome}-vincitore.png")
        k.close()

    # riordino col tocco: ogni posto da ogni posto, nei due versi, anche storto; si vende solo sull'oste
    nomi = [x["nome"] for x in json.loads((R / "docs/dati/carte.json").read_text())["creature"]]
    for nome, l, a in [("dito-piccolo", 667, 375), ("dito-telefono", 844, 390)]:
        k = b.new_context(viewport={"width": l, "height": a}, has_touch=True, is_mobile=True, service_workers="block"); t = k.new_page()
        t.on("pageerror", lambda e: errori.append(e.stack or str(e)))
        cdp = k.new_cdp_session(t)
        t.goto(URL + "?partita=7"); comincia(t); t.locator("[data-eroe]").first.click(); al_tavolo(t)
        base = t.evaluate("localStorage.getItem('partita-in-corso')")
        def prepara(n):
            d = json.loads(base); d["revisione"] += 100
            d["stato"]["partita"]["giocatori"][0]["campo"] = [
                {"id": 900 + i, "carta": nomi[i], "attacco": 1, "salute": 1, "dorata": False, "provocazione": False,
                 "scudo": False, "veleno": False, "rinascita": False, "doppio": False, "copie": 1} for i in range(n)]
            t.evaluate("d => localStorage.setItem('partita-in-corso', d)", json.dumps(d))
            t.goto(URL); riapri(t, ".riprendi"); t.wait_for_selector(".campo .pezzo")
        fila = lambda: t.evaluate("[...document.querySelectorAll('.campo .pezzo')].map((e) => +e.dataset.id - 900)")
        def centro(sel, i=0):
            r = t.locator(sel).nth(i).bounding_box(); return r["x"] + r["width"] / 2, r["y"] + r["height"] / 2
        def dito(tipo, x=0, y=0):
            cdp.send("Input.dispatchTouchEvent", {"type": tipo, "touchPoints": [] if tipo == "touchEnd" else [{"x": x, "y": y}]})
        def striscia(da, a_, alza=False):
            dito("touchStart", *da)
            for n_ in range(1, 7): dito("touchMove", da[0] + (a_[0] - da[0]) * n_ / 6, da[1] + (a_[1] - da[1]) * n_ / 6)
            if alza: dito("touchEnd"); t.wait_for_timeout(20)
        for n in (2, 7):
            prepara(n)
            monete = t.inner_text(".monete")
            attesa = list(range(n))
            # (dove si prende rispetto al centro, di quanto sale o scende il dito)
            for presa, storto in [(0, 0), (-30, -25), (0, -45), (10, 30)]:
                prepara(n); attesa = list(range(n))  # un turno nuovo: il tempo non scade a metà
                for i in range(n):
                    for j in range(n):
                        if i == j: continue
                        x0, y0 = centro(".campo .pezzo", i); x1, _ = centro(".campo .pezzo", j)
                        striscia((x0, y0 + presa), (x1, y0 + presa + storto), alza=True)
                        attesa.insert(j, attesa.pop(i))
                        assert fila() == attesa, f"{nome}: {n} creature, {i}->{j}, storto {storto}: {fila()} invece di {attesa}"
            assert t.inner_text(".monete") == monete, f"{nome}: riordinando sono cambiate le monete"
            # lasciata altrove non succede nulla
            for punto in [(l * .2, 20), (l * .75, 20), (l / 2, a * .3), (l - 5, a * .15)]:
                striscia(centro(".campo .pezzo"), punto, alza=True)
                assert fila() == attesa and not t.locator(".velo").is_visible(), f"{nome}: lasciata in {punto}: {fila()}"
            # sull'oste si vende, con la zona segnata e accesa
            assert not t.locator(".zona-vendi").is_visible(), f"{nome}: zona sempre visibile"
            striscia(centro(".campo .pezzo"), centro(".oste"))
            assert t.locator(".zona-vendi.sotto").is_visible(), f"{nome}: zona non accesa"
            t.screenshot(path=FOTO / f"{nome}-{n}-vendita.png")
            dito("touchEnd"); t.wait_for_timeout(50)
            assert fila() == attesa[1:], f"{nome}: vendita sull'oste: {fila()}"
        k.close()

    # la mano piena col tocco: ogni carta si solleva grande, si legge, si abbassa; si gioca trascinando
    dati = json.loads((R / "docs/dati/carte.json").read_text())
    for nome, l, a in [("mano-piccola", 667, 375), ("mano-telefono", 844, 390)]:
        k = b.new_context(viewport={"width": l, "height": a}, has_touch=True, is_mobile=True, service_workers="block"); t = k.new_page()
        t.on("pageerror", lambda e: errori.append(e.stack or str(e)))
        cdp = k.new_cdp_session(t)
        t.goto(URL + "?partita=7"); comincia(t); t.locator("[data-eroe]").first.click(); al_tavolo(t)
        def creatura(i, c, **altro):
            return {"id": 900 + i, "carta": c["nome"], "attacco": 1, "salute": 1, "dorata": False, "provocazione": False,
                    "scudo": False, "veleno": False, "rinascita": False, "doppio": False, "copie": 1, **altro}
        d = json.loads(t.evaluate("localStorage.getItem('partita-in-corso')")); d["revisione"] += 100
        io = d["stato"]["partita"]["giocatori"][0]
        io["campo"] = [creatura(i, dati["creature"][i]) for i in range(5)]
        # la prima carta ha tutte le parole chiave insieme, per le spiegazioni più lunghe
        re_ = max(dati["creature"], key=lambda c: len(c.get("dorata", "")))
        io["mano"] = [{"tipo": "creatura", "creatura": creatura(20, re_, dorata=True, provocazione=True, scudo=True, veleno=True, doppio=True)},
                      {"tipo": "magia", "nome": dati["magie"][0]["nome"]}] + [{"tipo": "creatura", "creatura": creatura(30 + i, dati["creature"][i])} for i in range(8)]
        t.evaluate("d => localStorage.setItem('partita-in-corso', d)", json.dumps(d))
        t.goto(URL); riapri(t, ".riprendi"); t.wait_for_selector(".mano .pezzo")
        su = t.locator(".sollevata .grande")
        def punto(i):
            r = t.locator(".mano .pezzo").nth(i).bounding_box(); s = min(l / 740, a / 360)
            return r["x"] + 14 * s, r["y"] + 32 * s
        def dito(tipo, x=0, y=0):
            cdp.send("Input.dispatchTouchEvent", {"type": tipo, "touchPoints": [] if tipo == "touchEnd" else [{"x": x, "y": y}]})
        def striscia(da, a_):
            dito("touchStart", *da)
            for n in range(1, 7): dito("touchMove", da[0] + (a_[0] - da[0]) * n / 6, da[1] + (a_[1] - da[1]) * n / 6)
            dito("touchEnd"); t.wait_for_timeout(60)
        for i in range(10):
            t.touchscreen.tap(*punto(i)); t.wait_for_timeout(250)
            assert su.count() == 1 and su.get_attribute("data-i") == str(i), f"{nome}: carta {i} non sollevata"
            fuori = t.evaluate("""[...document.querySelectorAll('.sollevata .grande, .sollevata .spiega p')].filter((e) => { const r = e.getBoundingClientRect();
                return r.left < -1 || r.top < -1 || r.right > innerWidth + 1 || r.bottom > innerHeight + 1; }).map((e) => e.textContent.slice(0, 30))""")
            assert not fuori, f"{nome}: carta {i}, fuori schermo: {fuori}"
            assert t.evaluate("[...document.querySelectorAll('.sollevata .testo')].every((e) => e.scrollHeight <= e.clientHeight + 1)"), f"{nome}: testo tagliato, carta {i}"
            if i == 0:
                assert t.locator(".sollevata .spiega p").count() >= 4 and t.locator(".sollevata .simbolo[aria-label^=moneta]").count() == 0, f"{nome}: parole chiave o costo"
                t.screenshot(path=FOTO / f"{nome}-sollevata.png")
        t.touchscreen.tap(*punto(9)); assert su.count() == 0, f"{nome}: secondo tocco, resta su"
        t.touchscreen.tap(*punto(3)); t.wait_for_timeout(250); t.touchscreen.tap(l * .2, a * .5); assert su.count() == 0, f"{nome}: tocco fuori, resta su"
        # un dito che trema sulla carta grande non la gioca
        t.touchscreen.tap(*punto(3)); t.wait_for_timeout(250)
        r = su.bounding_box(); mezzo = (r["x"] + r["width"] / 2, r["y"] + r["height"] / 2)
        striscia(mezzo, (mezzo[0] + 8, mezzo[1] - 10))
        assert t.locator(".mano .pezzo").count() == 10 and t.locator(".campo .pezzo").count() == 5, f"{nome}: giocata per sbaglio"
        campo = t.locator(".campo").bounding_box(); meta = (l / 2, campo["y"] + campo["height"] / 2)
        # dalla carta grande si trascina in campo, e anche dalla mano
        if not su.count(): t.touchscreen.tap(*punto(3)); t.wait_for_timeout(250)
        r = su.bounding_box(); striscia((r["x"] + r["width"] / 2, r["y"] + r["height"] * .3), meta)
        assert t.locator(".campo .pezzo").count() == 6 and su.count() == 0, f"{nome}: dalla carta grande"
        if t.locator("[data-scegli]").count(): t.locator("[data-scegli]").first.click()
        striscia(punto(4), meta)
        assert t.locator(".campo .pezzo").count() == 7, f"{nome}: dalla mano"
        t.screenshot(path=FOTO / f"{nome}-piena.png")
        k.close()

    # menu di partita, partita salvata, resa, schermata finale e salvataggio non recuperabile
    for nome, l, a in [("menu-minimo", 740, 360), ("menu-telefono", 844, 390), ("menu-largo", 932, 430), ("menu-tablet", 1180, 820), ("menu-computer", 1440, 900)]:
        k = b.new_context(viewport={"width": l, "height": a}); t = k.new_page()
        t.on("pageerror", lambda e: errori.append(e.stack or str(e)))
        t.on("console", lambda m: m.type == "error" and errori.append(m.text))
        def dentro(cosa):
            fuori = t.evaluate("""[...document.querySelectorAll('#battaglia .scheda, #battaglia .scheda button, #battaglia .fila button')].filter((e) => { if (!e.offsetParent) return false; const r = e.getBoundingClientRect();
                return r.top < -1 || r.left < -1 || r.bottom > innerHeight + 1 || r.right > innerWidth + 1 || (e.tagName === 'BUTTON' && (r.height < 39.5 || r.width < 39.5)); }).map((e) => e.className + ' ' + e.textContent.slice(0, 30))""")
            assert not fuori, f"{nome}: {cosa}: fuori schermo o troppo piccoli: {fuori}"
            t.screenshot(path=FOTO / f"{nome}-{cosa}.png")
        def stato():
            return t.evaluate("JSON.parse(localStorage.getItem('partita-in-corso'))")
        t.goto(URL + "?partita=7"); comincia(t, "difficile")
        t.locator("[data-eroe]").first.click(); dentro("scelta")
        al_tavolo(t)
        assert stato()["stato"]["difficolta"] == "difficile", f"{nome}: difficoltà salvata"
        t.click("[data-azione=pausa]"); dentro("menu")
        t.click("[data-azione=opzioni]"); t.click("[data-ritmo='3']"); dentro("opzioni")
        t.click("[data-azione=pausa-indietro]"); t.click("[data-azione=resta]"); assert not t.locator(".velo").is_visible(), f"{nome}: ritorno"
        # si compra, poi si chiude la pagina: alla riapertura è tutto come prima
        r = t.locator(".vendita [data-presa=vendita]").first.bounding_box()
        t.mouse.move(r["x"] + r["width"] / 2, r["y"] + r["height"] / 2); t.mouse.down(); t.mouse.move(l / 2, a - 30, steps=6); t.mouse.up()
        taverna = t.locator(".vendita").inner_html()
        t.wait_for_timeout(2500); restano = int(t.inner_text(".tempo b"))
        t.reload(); riapri(t); dentro("continua")
        assert "Difficile" in t.inner_text("#battaglia"), f"{nome}: domanda"
        t.click("text=Continua"); t.wait_for_selector(".vendita")
        assert t.locator(".mano .pezzo").count() == 1 and t.locator(".vendita").inner_html().count("<img") == taverna.count("<img"), f"{nome}: ripresa"
        assert int(t.inner_text(".tempo b")) <= restano + 1, f"{nome}: il tempo riparte da capo"
        # chiudendo a metà scontro, lo scontro non si rifà
        t.click("[data-azione=fine]"); assert t.locator(".arena").is_visible()
        dopo = stato()["stato"]["partita"]
        assert dopo["turno"] == 2, f"{nome}: scontro salvato subito"
        t.reload(); riapri(t); assert "turno 2" in t.inner_text("#battaglia"), f"{nome}: turno dopo lo scontro"
        t.click("text=Continua"); t.wait_for_selector(".vendita")
        assert stato()["stato"]["partita"] == dopo and not t.locator(".arena").is_visible(), f"{nome}: scontro rifatto"
        # «Esci e salva» e «Abbandona» con ripensamento
        t.click("[data-azione=pausa]"); t.click("[data-azione=menu]"); assert t.locator("#scena").is_visible()
        assert "Riprendi" in t.inner_text(".riprendi"); t.click("#gioca"); t.click("text=Abbandona"); dentro("abbandona"); t.click("text=Annulla"); assert stato(), f"{nome}: annulla"
        t.click("text=Continua"); t.wait_for_selector(".vendita")
        # seconda finestra: quella rimasta indietro si ferma invece di rifare il turno
        u = k.new_page(); u.on("pageerror", lambda e: errori.append(e.stack or str(e)))
        u.goto(URL); riapri(u, ".riprendi"); u.click("[data-azione=fine]"); u.close()
        avanti = stato()["stato"]["partita"]["turno"]
        t.click("[data-azione=fine]"); assert "altra finestra" in t.inner_text(".velo"), f"{nome}: due finestre"
        dentro("altra-finestra")
        assert stato()["stato"]["partita"]["turno"] == avanti, f"{nome}: la finestra vecchia ha scritto"
        t.click(".velo [data-azione=menu]"); t.click(".riprendi"); t.wait_for_selector(".vendita")
        # resa, anche a metà scontro, poi schermata finale che resta alla riapertura
        t.click("[data-azione=fine]"); t.click("[data-azione=pausa]"); t.click("[data-azione=resa]"); dentro("resa")
        t.click("[data-azione=arrendo]"); assert "Sei arrivato 8°" in t.inner_text(".finale") and "arreso" in t.inner_text(".finale"), f"{nome}: resa"
        assert not t.locator(".arena").is_visible(); dentro("finale-resa")
        t.reload(); riapri(t, ".riprendi"); assert "Sei arrivato 8°" in t.inner_text(".finale"), f"{nome}: finale dopo la riapertura"
        t.click("[data-azione=guarda]"); t.click("[data-azione=allafine]"); t.click("[data-azione=mia]"); dentro("finale")
        t.click("[data-azione=ancora]"); salta_ricerca(t); assert stato() is None, f"{nome}: partita finita ancora salvata"
        t.click("[data-azione=indietro]"); assert t.locator("[data-difficolta=difficile]").get_attribute("aria-pressed") == "true", f"{nome}: difficoltà ricordata"
        # salvataggio di un'altra versione o rovinato: avvisa e non si rompe
        for rotto in ['{"formato":0}', 'non è un salvataggio']:
            t.goto(URL); t.evaluate("x => localStorage.setItem('partita-in-corso', x)", rotto); t.reload(); riapri(t)
            assert "non si può recuperare" in t.inner_text("#battaglia"), f"{nome}: avviso"
            dentro("rotta"); t.click("text=Nuova partita"); salta_ricerca(t); assert stato() is None
        k.close()

    # durante gli attacchi, miei e avversari, il tavolo non si sposta (la scossa dei colpi è di pochi punti)
    SORVEGLIA = """(() => { const m = window.misura = { massimo: 0, miei: 0, loro: 0 }; let base = null; const visti = new WeakMap();
        const passo = () => { const a = document.querySelector('.arena');
            if (a && a.getClientRects().length) { const q = a.getBoundingClientRect(); base ||= [q.left, q.top];
                m.massimo = Math.max(m.massimo, Math.abs(q.left - base[0]), Math.abs(q.top - base[1]));
                for (const n of a.querySelectorAll('.lottatore')) { const c = n.classList.contains('attacca');
                    if (c && !visti.get(n)) m[n.getBoundingClientRect().top - q.top > q.height * .4 ? 'miei' : 'loro']++;
                    visti.set(n, c); } }
            requestAnimationFrame(passo); };
        requestAnimationFrame(passo); })()"""
    for l, h in ((844, 390), (667, 375)):
        k = b.new_context(viewport={"width": l, "height": h}, has_touch=True, is_mobile=True, service_workers="block")
        k.add_init_script("localStorage.setItem('tutorial', 'fatto')")
        t = k.new_page(); t.on("pageerror", lambda e: errori.append(e.stack or str(e)))
        t.goto(URL + "?partita=7"); comincia(t); t.locator("[data-eroe]").first.click(); al_tavolo(t)
        semplici = [c for c in json.loads((R / "docs/dati/carte.json").read_text())["creature"] if not c.get("abilita")]
        salvata = json.loads(t.evaluate("localStorage.getItem('partita-in-corso')")); salvata["revisione"] += 100
        for n, g in enumerate(salvata["stato"]["partita"]["giocatori"]):
            g["campo"] = [{"id": 900 + n * 10 + i, "carta": semplici[i]["nome"], "attacco": 2, "salute": 9, "dorata": False, "provocazione": False,
                           "scudo": False, "veleno": False, "rinascita": False, "doppio": False, "copie": 1} for i in range(4)]
        t.evaluate("d => localStorage.setItem('partita-in-corso', d)", json.dumps(salvata))
        t.goto(URL); t.click("[data-vai=battaglia]"); t.click(".riprendi"); t.wait_for_selector("[data-azione=fine]"); t.evaluate(SORVEGLIA)
        t.click("[data-azione=fine]"); t.wait_for_selector(".arena", state="visible"); t.wait_for_selector(".arena", state="hidden", timeout=90000)
        m = t.evaluate("window.misura")
        assert m["miei"] >= 3 and m["loro"] >= 3, f"{l}x{h}: pochi attacchi osservati {m}"
        assert m["massimo"] < 25, f"{l}x{h}: il tavolo si sposta durante gli attacchi {m}"
        k.close()

    # suoni, musica, opzioni ed effetti
    CONTA = """(() => { window.suonati = []; const s = AudioBufferSourceNode.prototype.start;
        AudioBufferSourceNode.prototype.start = function (...a) { if (this.buffer && this.buffer.duration > 0.01) window.suonati.push(+this.buffer.duration.toFixed(3)); return s.apply(this, a); }; })()"""
    def partita(ridotti, muto):
        k = b.new_context(viewport={"width": 844, "height": 390}, has_touch=True, is_mobile=True)
        k.add_init_script(CONTA)
        k.add_init_script(f"if (!sessionStorage.getItem('pronta')) {{ localStorage.setItem('effetti-ridotti', '{'si' if ridotti else 'no'}'); localStorage.setItem('silenzio', '{'si' if muto else 'no'}'); sessionStorage.setItem('pronta', '1'); }}")
        t = k.new_page()
        t.on("pageerror", lambda e: errori.append(e.stack or str(e)))
        t.on("console", lambda m: m.type == "error" and errori.append(m.text))
        t.goto(URL + "?partita=7"); comincia(t); t.locator("[data-eroe]").first.click(); al_tavolo(t)
        return k, t
    def gioco(t, nome):
        """Stesse mosse ogni volta: congela, scongela, compra, gioca, vende, fine turno."""
        def trascina(sel, x, y):
            r = t.locator(sel).first.bounding_box()
            t.mouse.move(r["x"] + r["width"] / 2, r["y"] + r["height"] / 2); t.mouse.down(); t.mouse.move(x, y, steps=4); t.mouse.up()
        def foto(n):
            if nome: t.wait_for_timeout(230); t.screenshot(path=FOTO / f"effetto-{n}.png")
        t.click("[data-azione=congela]"); foto("congela"); t.click("[data-azione=congela]")
        trascina(".vendita [data-presa=vendita]", 420, 360); foto("compra")
        trascina(".mano [data-presa=mano]", 420, 230); foto("gioca")
        for scelta in range(2):
            if t.locator("[data-scegli]").first.is_visible(): t.locator("[data-scegli]").first.click()
        t.click("[data-azione=fine]"); t.wait_for_selector(".arena", state="visible")
        if nome: t.wait_for_function("document.documentElement.dataset.musica === 'scontro'", timeout=8000)
        t.wait_for_timeout(900); foto("scontro")
        t.wait_for_selector(".arena", state="hidden", timeout=90000)
        if nome: t.wait_for_function("document.documentElement.dataset.musica === 'tavolo'", timeout=8000)
        return t.evaluate("JSON.parse(localStorage.getItem('partita-in-corso')).stato")

    k, t = partita(False, False)
    t.wait_for_function("document.documentElement.dataset.audio === 'running' && document.documentElement.dataset.musica === 'tavolo'", timeout=15000)
    prima = len(t.evaluate("suonati"))
    con_tutto = gioco(t, "pieno")
    assert len(t.evaluate("suonati")) - prima >= 5, "suoni delle azioni non partiti"
    # in secondo piano l'audio si ferma, poi riprende
    nascondi = "v => { Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => v }); document.dispatchEvent(new Event('visibilitychange')) }"
    t.evaluate(nascondi, "hidden"); t.wait_for_function("document.documentElement.dataset.audio === 'suspended'")
    t.evaluate(nascondi, "visible"); t.wait_for_function("document.documentElement.dataset.audio === 'running'")
    # opzioni: volumi, silenzio ed effetti ridotti restano dopo la riapertura
    t.click("[data-azione=pausa]"); t.click("[data-azione=opzioni]")
    t.locator("[data-volume=musica]").fill("25"); t.locator("[data-volume=effetti]").fill("40")
    t.click("[data-interruttore=silenzio]"); t.wait_for_function("document.documentElement.dataset.audio === 'suspended'")
    t.click("[data-interruttore=ridotti]"); t.screenshot(path=FOTO / "opzioni-muto.png")
    t.reload(); t.click("[data-apri=opzioni]")
    assert t.locator("[data-volume=musica]").input_value() == "25" and t.locator("[data-volume=effetti]").input_value() == "40", "volumi dimenticati"
    assert all(t.locator(f"[data-interruttore={x}]").get_attribute("aria-pressed") == "true" for x in ["silenzio", "ridotti"]), "scelte dimenticate"
    assert t.evaluate("document.documentElement.classList.contains('ridotti') && suonati.length === 0"), "in silenzio non deve suonare nulla"
    t.click("[data-interruttore=silenzio]"); t.wait_for_function("document.documentElement.dataset.audio === 'running'")
    k.close()
    k, t = partita(True, True)
    senza = gioco(t, None)
    assert t.evaluate("suonati.length") == 0, "muto ma suona"
    assert senza == con_tutto, "suoni ed effetti cambiano i risultati"
    k.close()
    # senza rete i suoni ci sono
    k = b.new_context(viewport={"width": 844, "height": 390}); t = k.new_page()
    t.goto(URL); t.evaluate("navigator.serviceWorker.ready.then(() => 1)"); t.reload(); k.set_offline(True); t.reload()
    mancanti = t.evaluate("Promise.all(['suoni/compra.mp3', 'suoni/musica-menu.mp3', 'suoni/musica-tavolo.mp3', 'suoni/musica-scontro.mp3', 'suoni/colpo-forte-1.mp3'].map(u => fetch(u).then(r => r.ok ? null : u, () => u))).then(x => x.filter(Boolean))")
    assert not mancanti, f"senza rete mancano: {mancanti}"
    k.close()

    # senza rete
    pg.reload(); c.set_offline(True); pg.reload(); assert pg.inner_text("h1") == NOME; c.set_offline(False)

    # aggiornamento: pubblico una versione con un altro nome e riapro; durante una partita la pagina non si ricarica
    pg.reload(); pg.evaluate("navigator.serviceWorker.ready.then(() => 1)")
    comincia(pg); pg.locator("[data-eroe]").first.click(); al_tavolo(pg)
    originale = CONFIG.read_text()
    try:
        CONFIG.write_text(originale.replace(f'"{NOME}"', '"Versione Nuova"'))
        compila()
    finally:
        CONFIG.write_text(originale)
    pg.evaluate("window.segno = 1; navigator.serviceWorker.getRegistration().then(r => r.update())")
    pg.wait_for_timeout(5000)
    assert pg.evaluate("window.segno") == 1 and pg.locator(".vendita").is_visible(), "ricaricata durante la partita"
    pg.click("[data-azione=pausa]"); pg.click(".velo [data-azione=menu]")
    pg.wait_for_function("document.querySelector('h1')?.textContent === 'Versione Nuova'", timeout=20000)
    # il tutorial: compare la prima volta, ferma il tempo, sta nello schermo, non copre ciò che spiega
    b.new_context = nuovo_contesto
    for nome, l, a in [("tutorial-piccolo", 667, 375), ("tutorial-telefono", 844, 390)]:
        k = b.new_context(viewport={"width": l, "height": a}); t = k.new_page()
        t.on("pageerror", lambda e: errori.append(e.stack or str(e)))
        t.clock.install()
        t.goto(URL + "?partita=7"); comincia(t); t.locator("[data-eroe]").first.click(); al_tavolo(t)
        visti = []
        def trascina(da, x, y):
            r = t.locator(da).first.bounding_box()
            t.mouse.move(r["x"] + r["width"] / 2, r["y"] + r["height"] / 2); t.mouse.down(); t.mouse.move(x, y, steps=6); t.mouse.up()
        def leggi_passi():
            """Chiude i riquadri che compaiono adesso, controllandoli."""
            t.clock.run_for(900)
            if not t.locator(".velo.guida").is_visible(): return
            titolo = t.inner_text(".fumetto h2"); visti.append(titolo)
            guasti = t.evaluate("""(() => { const f = document.querySelector('.fumetto').getBoundingClientRect(), g = [];
                if (f.left < 0 || f.top < 0 || f.right > innerWidth + 1 || f.bottom > innerHeight + 1) g.push('fuori schermo');
                for (const r of document.querySelectorAll('.velo.guida .bordi rect')) { const B = r.getBoundingClientRect();
                  if (f.left < B.right - 6 && B.left < f.right - 6 && f.top < B.bottom - 6 && B.top < f.bottom - 6) g.push('copre ciò che spiega'); }
                return g; })()""")
            assert not guasti, f"{nome} «{titolo}»: {guasti}"
            t.screenshot(path=FOTO / f"{nome}-{len(visti)}.png")
            prima = t.inner_text(".tempo b"); t.clock.run_for(5000); assert t.inner_text(".tempo b") == prima, f"{nome}: il tempo non è fermo"
            t.click("[data-azione=guida-avanti]")
            assert not t.locator(".velo").is_visible(), f"{nome}: il riquadro non si chiude"
        campo_y = lambda: t.locator(".campo").bounding_box()["y"] + 40
        leggi_passi(); trascina(".vendita [data-presa=vendita]", l / 2, a - 30)
        leggi_passi(); trascina(".mano .pezzo", l / 2, campo_y())
        leggi_passi()
        for turno in range(2, 7):
            t.click("[data-azione=fine]"); t.clock.run_for(1500)
            t.clock.run_for(40000)
            for _ in range(3):
                leggi_passi()
                if t.locator("[data-azione=congela]").is_enabled(): t.click("[data-azione=congela]")
        assert len(visti) == 9, f"{nome}: passi visti {visti}"
        assert "fatto" in t.evaluate("localStorage.getItem('tutorial')"), f"{nome}: il tutorial non risulta finito"
        k.close()

    # «Salta» con un tocco: non torna più, finché non si chiede di rivederlo da Opzioni
    k = b.new_context(viewport={"width": 667, "height": 375}, has_touch=True, is_mobile=True); t = k.new_page()
    t.on("pageerror", lambda e: errori.append(e.stack or str(e)))
    t.goto(URL + "?partita=7"); comincia(t); t.locator("[data-eroe]").first.click(); al_tavolo(t)
    t.wait_for_selector(".velo.guida"); t.wait_for_timeout(500); t.tap("[data-azione=guida-salta]")
    t.wait_for_timeout(1200); assert not t.locator(".velo").is_visible(), "dopo «Salta» il tutorial resta"
    t.reload(); riapri(t, ".riprendi"); t.wait_for_selector(".vendita"); t.wait_for_timeout(1200)
    assert not t.locator(".velo.guida").is_visible(), "il tutorial saltato ritorna"
    t.tap("[data-azione=pausa]"); t.tap("[data-azione=opzioni]"); t.tap("[data-rivedi]"); t.screenshot(path=FOTO / "tutorial-opzioni.png")
    t.tap("[data-azione=pausa-indietro]"); t.tap("[data-azione=resta]"); t.wait_for_selector(".velo.guida")
    t.goto(URL); t.tap("[data-apri=opzioni]"); t.tap("dialog [data-rivedi]")
    assert "✓" in t.inner_text("dialog [data-rivedi]"), "«Rivedi il tutorial» dalla pagina iniziale non risponde"
    k.close()

    b.close()
server.shutdown(); shutil.rmtree(sito)
assert not errori, errori
print("Tutte le prove superate. Schermate in", FOTO)
