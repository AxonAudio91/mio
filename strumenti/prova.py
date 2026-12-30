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
    pg.click("#gioca"); assert "non è ancora pronta" in pg.inner_text("#avviso")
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

    # senza rete
    pg.reload(); c.set_offline(True); pg.reload(); assert pg.inner_text("h1") == NOME; c.set_offline(False)

    # aggiornamento: pubblico una versione con un altro nome e riapro
    originale = CONFIG.read_text()
    try:
        CONFIG.write_text(originale.replace(f'"{NOME}"', '"Versione Nuova"'))
        compila()
    finally:
        CONFIG.write_text(originale)
    pg.reload()
    pg.wait_for_function("document.querySelector('h1')?.textContent === 'Versione Nuova'", timeout=20000)
    b.close()
server.shutdown(); shutil.rmtree(sito)
assert not errori, errori
print("Tutte le prove superate. Schermate in", FOTO)
