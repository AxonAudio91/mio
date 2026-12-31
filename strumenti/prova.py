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
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=shutil.which("google-chrome"))
    for nome, l, a, tocco in [("telefono-piccolo", 667, 375, True), ("telefono", 844, 390, True), ("telefono-largo", 932, 430, True),
                              ("tablet", 1180, 820, True), ("computer", 1440, 900, False), ("minimo", 740, 360, True), ("verticale", 390, 844, True)]:
        c = b.new_context(viewport={"width": l, "height": a}, has_touch=tocco, is_mobile=tocco)
        pg = c.new_page()
        pg.on("console", lambda m: m.type == "error" and errori.append(m.text))
        pg.on("pageerror", lambda e: errori.append(str(e)))
        pg.goto(URL); pg.evaluate("document.fonts.ready"); pg.wait_for_timeout(400)
        pg.screenshot(path=FOTO / f"{nome}.png")
        girato = pg.locator("#gira").is_visible()
        assert girato == (nome == "verticale"), f"avviso di rotazione sbagliato: {nome}"
        if not girato:
            piccoli = pg.evaluate("""[...document.querySelectorAll('#scena button, #scena h1, .versione, .motore')].filter(e => {
                const r = e.getBoundingClientRect();
                return r.left < 0 || r.top < 0 || r.right > innerWidth + 1 || r.bottom > innerHeight + 1 || (e.tagName === 'BUTTON' && (r.height < 40 || r.width < 40));
            }).map(e => e.textContent)""")
            assert not piccoli, f"{nome}: fuori schermo o troppo piccoli: {piccoli}"
            sopra = pg.evaluate("""(() => { const q = [...document.querySelectorAll('#scena button, #scena h1, .versione, .motore')].map(e => [e.textContent, e.getBoundingClientRect()]);
                return q.flatMap(([n, a], i) => q.slice(i + 1).filter(([, b]) => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom).map(([m]) => n + ' / ' + m)) })()""")
            assert not sopra, f"{nome}: pezzi sovrapposti: {sopra}"
        c.close()

    c = b.new_context(viewport={"width": 844, "height": 390}); pg = c.new_page()
    pg.on("pageerror", lambda e: errori.append(str(e)))
    pg.goto(URL)
    pg.click("#gioca"); pg.wait_for_selector("[data-eroe]"); pg.click("[data-azione=indietro]"); assert pg.locator("#scena").is_visible()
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
    m.on("pageerror", lambda e: errori.append(str(e)))
    m.goto(URL + "prova-motore.html"); m.click("#nuova"); m.wait_for_selector("#risultato h2")
    m.locator("summary", has_text="Turno 3").click(); m.locator("summary", has_text="Colpo per colpo").nth(0)
    m.screenshot(path=FOTO / "prova-motore.png", full_page=True)
    testo = m.inner_text("#risultato")
    assert "Ha vinto" in testo and "Reclutamento" in testo and "undefined" not in testo, testo[:500]
    assert m.evaluate("document.documentElement.scrollWidth <= innerWidth"), "pagina di prova troppo larga"
    t.close()
    pg.click("text=Prova motore"); pg.wait_for_selector("#nuova"); pg.goto(URL)

    # galleria: si apre dal gioco, tutte le immagini si caricano, la carta grande si apre
    pg.click("text=Galleria"); pg.wait_for_selector(".voce")
    pg.evaluate("document.querySelectorAll('img').forEach(i => i.loading = 'eager')")
    pg.wait_for_function("[...document.images].every(i => i.complete)")
    assert not pg.evaluate("[...document.images].filter(i => !i.naturalWidth).map(i => i.src)"), "immagini mancanti in galleria"
    assert pg.locator(".voce").count() == 9 + 40 + 2 + 8
    pg.locator(".voce", has_text="Cervo Fiorito").click(); assert "Cervo Fiorito" in pg.inner_text("dialog .nome")
    pg.screenshot(path=FOTO / "galleria-carta.png"); pg.click("dialog form button")
    assert pg.evaluate("document.documentElement.scrollWidth <= innerWidth"), "galleria troppo larga"
    pg.goto(URL)

    # il tavolo: su ogni schermo niente sovrapposizioni; si compra e si gioca trascinando; il tempo scade
    for nome, l, a in [("tavolo-minimo", 740, 360), ("tavolo-telefono", 844, 390), ("tavolo-largo", 932, 430), ("tavolo-tablet", 1180, 820), ("tavolo-computer", 1440, 900)]:
        k = b.new_context(viewport={"width": l, "height": a}); t = k.new_page()
        t.on("pageerror", lambda e: errori.append(str(e)))
        t.clock.install()
        t.goto(URL + "?partita=7"); t.click("#gioca"); assert t.locator("[data-eroe]").count() == 4, f"{nome}: eroi offerti"; t.locator("[data-eroe]").first.click(); t.click("[data-azione=conferma]")
        t.wait_for_selector(".vendita [data-presa=vendita]")
        def trascina(da, x, y):
            r = t.locator(da).first.bounding_box()
            t.mouse.move(r["x"] + r["width"] / 2, r["y"] + r["height"] / 2); t.mouse.down(); t.mouse.move(x, y, steps=6); t.mouse.up()
        campo = lambda: t.locator(".campo").bounding_box()
        trascina(".vendita [data-presa=vendita]", l / 2, a - 30); assert t.locator(".mano .pezzo").count() == 1, f"{nome}: acquisto"
        trascina(".mano .pezzo", l / 2, campo()["y"] + campo()["height"] / 2); assert t.locator(".campo .pezzo").count() == 1, f"{nome}: gioca"
        t.click(".campo .pezzo"); t.wait_for_selector(".velo.esame .carta"); t.clock.run_for(400); t.mouse.click(5, a - 5)
        assert not t.locator(".velo").is_visible(), f"{nome}: la carta grande non si chiude"
        sopra = t.evaluate("""(() => { const q = [...document.querySelectorAll('.avversario, .banco .tasto, .oste, .vendita .pezzo, .campo .pezzo, .mio-eroe, .potere, .esci, .tempo, .fine, .monete')];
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
        assert passo["minimo"] >= 40 and passo["dentro"], f"{nome}: mano piena {passo}"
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
        fuori = t.evaluate("""[...document.querySelectorAll('.arena .lottatore, .eroe-scontro, .comandi-scontro .tasto, .esci')].filter((e) => {
            const r = e.getBoundingClientRect(); return r.left < -1 || r.top < -1 || r.right > innerWidth + 1 || r.bottom > innerHeight + 1; }).map((e) => e.className)""")
        assert not fuori, f"{nome}: fuori schermo nello scontro: {fuori}"
        t.screenshot(path=FOTO / f"{nome}-scontro.png")
        # in pausa mentre si chiede se uscire
        t.click("[data-azione=pausa]"); t.clock.run_for(60000); t.click("[data-azione=resta]"); assert t.locator(".arena").is_visible(), f"{nome}: pausa"
        t.click("[data-azione=velocita]"); assert "×2" in t.inner_text("[data-azione=velocita]")
        t.clock.run_for(30000); assert not t.locator(".arena").is_visible() and t.inner_text(".tempo span") == "Turno 2", f"{nome}: ritorno al reclutamento"
        # secondo scontro: con «salta» (due tocchi) si torna subito
        t.click("[data-azione=fine]"); t.click("[data-azione=salta]"); t.click("[data-azione=salta]")
        assert not t.locator(".arena").is_visible() and t.inner_text(".tempo span") == "Turno 3", f"{nome}: salta"
        # senza comprare nulla si viene eliminati: piazzamento, poi chi vince
        for giro in range(40):
            if t.locator("[data-azione=ancora]").count(): break
            if t.locator("[data-scegli]").count(): t.locator("[data-scegli]").first.click()
            if t.locator(".arena").is_visible(): t.click("[data-azione=salta]"); t.clock.run_for(5000)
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

    # menu di partita, partita salvata, resa, schermata finale e salvataggio non recuperabile
    for nome, l, a in [("menu-minimo", 740, 360), ("menu-telefono", 844, 390), ("menu-largo", 932, 430), ("menu-tablet", 1180, 820), ("menu-computer", 1440, 900)]:
        k = b.new_context(viewport={"width": l, "height": a}); t = k.new_page()
        t.on("pageerror", lambda e: errori.append(str(e)))
        t.on("console", lambda m: m.type == "error" and errori.append(m.text))
        def dentro(cosa):
            fuori = t.evaluate("""[...document.querySelectorAll('#battaglia .scheda, #battaglia .scheda button, #battaglia .fila button')].filter((e) => { if (!e.offsetParent) return false; const r = e.getBoundingClientRect();
                return r.top < -1 || r.left < -1 || r.bottom > innerHeight + 1 || r.right > innerWidth + 1 || (e.tagName === 'BUTTON' && (r.height < 39.5 || r.width < 39.5)); }).map((e) => e.className + ' ' + e.textContent.slice(0, 30))""")
            assert not fuori, f"{nome}: {cosa}: fuori schermo o troppo piccoli: {fuori}"
            t.screenshot(path=FOTO / f"{nome}-{cosa}.png")
        def stato():
            return t.evaluate("JSON.parse(localStorage.getItem('partita-in-corso'))")
        t.goto(URL + "?partita=7"); t.click("#gioca")
        t.click("[data-difficolta=difficile]"); t.locator("[data-eroe]").first.click(); dentro("scelta")
        t.click("[data-azione=conferma]"); t.wait_for_selector(".vendita")
        assert stato()["stato"]["difficolta"] == "difficile", f"{nome}: difficoltà salvata"
        t.click("[data-azione=pausa]"); dentro("menu")
        t.click("[data-azione=opzioni]"); t.click("[data-ritmo='3']"); dentro("opzioni")
        t.click("[data-azione=pausa-indietro]"); t.click("[data-azione=resta]"); assert not t.locator(".velo").is_visible(), f"{nome}: ritorno"
        # si compra, poi si chiude la pagina: alla riapertura è tutto come prima
        r = t.locator(".vendita [data-presa=vendita]").first.bounding_box()
        t.mouse.move(r["x"] + r["width"] / 2, r["y"] + r["height"] / 2); t.mouse.down(); t.mouse.move(l / 2, a - 30, steps=6); t.mouse.up()
        taverna = t.locator(".vendita").inner_html()
        t.wait_for_timeout(2500); restano = int(t.inner_text(".tempo b"))
        t.reload(); t.click("#gioca"); dentro("continua")
        assert "Difficile" in t.inner_text("#battaglia"), f"{nome}: domanda"
        t.click("text=Continua"); t.wait_for_selector(".vendita")
        assert t.locator(".mano .pezzo").count() == 1 and t.locator(".vendita").inner_html().count("<img") == taverna.count("<img"), f"{nome}: ripresa"
        assert int(t.inner_text(".tempo b")) <= restano + 1, f"{nome}: il tempo riparte da capo"
        # chiudendo a metà scontro, lo scontro non si rifà
        t.click("[data-azione=fine]"); assert t.locator(".arena").is_visible()
        dopo = stato()["stato"]["partita"]
        assert dopo["turno"] == 2, f"{nome}: scontro salvato subito"
        t.reload(); t.click("#gioca"); assert "turno 2" in t.inner_text("#battaglia"), f"{nome}: turno dopo lo scontro"
        t.click("text=Continua"); t.wait_for_selector(".vendita")
        assert stato()["stato"]["partita"] == dopo and not t.locator(".arena").is_visible(), f"{nome}: scontro rifatto"
        # «Esci e salva» e «Abbandona» con ripensamento
        t.click("[data-azione=pausa]"); t.click("[data-azione=menu]"); assert t.locator("#scena").is_visible()
        t.click("#gioca"); t.click("text=Abbandona"); dentro("abbandona"); t.click("text=Annulla"); assert stato(), f"{nome}: annulla"
        t.click("text=Continua"); t.wait_for_selector(".vendita")
        # seconda finestra: quella rimasta indietro si ferma invece di rifare il turno
        u = k.new_page(); u.on("pageerror", lambda e: errori.append(str(e)))
        u.goto(URL); u.click("#gioca"); u.click("text=Continua"); u.click("[data-azione=fine]"); u.close()
        avanti = stato()["stato"]["partita"]["turno"]
        t.click("[data-azione=fine]"); assert "altra finestra" in t.inner_text(".velo"), f"{nome}: due finestre"
        dentro("altra-finestra")
        assert stato()["stato"]["partita"]["turno"] == avanti, f"{nome}: la finestra vecchia ha scritto"
        t.click(".velo [data-azione=menu]"); t.click("#gioca"); t.click("text=Continua"); t.wait_for_selector(".vendita")
        # resa, anche a metà scontro, poi schermata finale che resta alla riapertura
        t.click("[data-azione=fine]"); t.click("[data-azione=pausa]"); t.click("[data-azione=resa]"); dentro("resa")
        t.click("[data-azione=arrendo]"); assert "Sei arrivato 8°" in t.inner_text(".finale") and "arreso" in t.inner_text(".finale"), f"{nome}: resa"
        assert not t.locator(".arena").is_visible(); dentro("finale-resa")
        t.reload(); t.click("#gioca"); assert "Sei arrivato 8°" in t.inner_text(".finale"), f"{nome}: finale dopo la riapertura"
        t.click("[data-azione=guarda]"); t.click("[data-azione=allafine]"); t.click("[data-azione=mia]"); dentro("finale")
        t.click("[data-azione=ancora]"); t.wait_for_selector("[data-eroe]"); assert stato() is None, f"{nome}: partita finita ancora salvata"
        assert t.locator("[data-difficolta=difficile]").get_attribute("aria-pressed") == "true", f"{nome}: difficoltà ricordata"
        # salvataggio di un'altra versione o rovinato: avvisa e non si rompe
        for rotto in ['{"formato":0}', 'non è un salvataggio']:
            t.goto(URL); t.evaluate("x => localStorage.setItem('partita-in-corso', x)", rotto); t.click("#gioca")
            assert "non si può recuperare" in t.inner_text("#battaglia"), f"{nome}: avviso"
            dentro("rotta"); t.click("text=Nuova partita"); t.wait_for_selector("[data-eroe]"); assert stato() is None
        k.close()

    # senza rete
    pg.reload(); c.set_offline(True); pg.reload(); assert pg.inner_text("h1") == NOME; c.set_offline(False)

    # aggiornamento: pubblico una versione con un altro nome e riapro; durante una partita la pagina non si ricarica
    pg.reload(); pg.evaluate("navigator.serviceWorker.ready.then(() => 1)")
    pg.click("#gioca"); pg.locator("[data-eroe]").first.click(); pg.click("[data-azione=conferma]"); pg.wait_for_selector(".vendita")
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
    b.close()
server.shutdown(); shutil.rmtree(sito)
assert not errori, errori
print("Tutte le prove superate. Schermate in", FOTO)
