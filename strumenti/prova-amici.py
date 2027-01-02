"""Prove nel browser di accesso e amici, con il server vero acceso in locale: due telefoni, uno per il proprietario.
Uso: npm run prova [-- cartella_schermate]"""
import functools, http.server, json, os, pathlib, shutil, signal, socket, subprocess, sys, tempfile, threading, time, urllib.request
from playwright.sync_api import sync_playwright, expect

R = pathlib.Path(__file__).resolve().parents[1]
FOTO = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else tempfile.mkdtemp()); FOTO.mkdir(parents=True, exist_ok=True)
sito = pathlib.Path(tempfile.mkdtemp()); cartella = sito / "gioco"

class Zitto(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass

pagine = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Zitto, directory=str(sito)))
threading.Thread(target=pagine.serve_forever, daemon=True).start()
ORIGINE = f"http://127.0.0.1:{pagine.server_port}"
with socket.socket() as s:
    s.bind(("127.0.0.1", 0)); porta = s.getsockname()[1]
SERVER = f"http://127.0.0.1:{porta}"
CHIAVE = "chiave-solo-per-le-prove-0123456789"  # vale solo per il server acceso qui

subprocess.run(["npx", "vite", "build", "--outDir", str(cartella), "--emptyOutDir"], cwd=R, check=True, stdout=subprocess.DEVNULL,
               env={**os.environ, "BASE_PERCORSO": "/gioco", "VITE_SERVER": SERVER})
acceso = subprocess.Popen(["npx", "wrangler", "dev", "-c", "server/wrangler.jsonc", "--ip", "127.0.0.1", "--port", str(porta),
                           "--persist-to", tempfile.mkdtemp(), "--var", f"ORIGINE_GIOCO:{ORIGINE}", "--var", f"CHIAVE_PROPRIETARIO:{CHIAVE}"],
                          cwd=R, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, start_new_session=True,
                          env={**os.environ, "WRANGLER_SEND_METRICS": "false"})
errori = []
try:
    for _ in range(120):
        try:
            urllib.request.urlopen(SERVER + "/stato", timeout=1); break
        except OSError:
            time.sleep(0.5)
    else:
        raise AssertionError("il server di prova non si è acceso")

    with sync_playwright() as p:
        b = p.chromium.launch(executable_path=shutil.which("google-chrome"))

        def telefono(l=844, a=390):
            c = b.new_context(viewport={"width": l, "height": a}, has_touch=True, is_mobile=True)
            c.add_init_script("localStorage.setItem('tutorial', 'fatto')")  # il tutorial si prova in prova.py
            pg = c.new_page(); richieste = []
            pg.on("pageerror", lambda e: errori.append(e.stack or str(e)))
            pg.on("request", lambda r: r.url.startswith(SERVER) and richieste.append(r.url))
            pg.goto(ORIGINE + "/gioco/")
            return c, pg, richieste

        def amici(pg):
            pg.tap("[data-apri=amici]"); pg.wait_for_selector("dialog .amici h2")

        def chiudi(pg):
            pg.tap("dialog form[method=dialog] button")

        def foto(pg, nome):
            pg.screenshot(path=FOTO / f"amici-{nome}.png")

        def nello_schermo(pg):
            fuori = pg.evaluate("(() => { const d = document.querySelector('dialog'); const r = d.getBoundingClientRect(); return r.left < 0 || r.top < 0 || r.right > innerWidth + 1 || r.bottom > innerHeight + 1 || d.scrollWidth > d.clientWidth + 1 })()")
            assert not fuori, "la finestra Amici esce dallo schermo"
            piccoli = pg.eval_on_selector_all("dialog .amici button, dialog .amici input", "e => e.filter(x => x.getBoundingClientRect().height < 40).map(x => x.textContent || x.name)")
            assert not piccoli, f"tasti troppo piccoli: {piccoli}"

        # Senza conto il gioco non parla con il server.
        cc, capo, chieste = telefono()
        capo.wait_for_timeout(800)
        assert not chieste, f"richieste senza conto: {chieste}"

        amici(capo); nello_schermo(capo); foto(capo, "ingresso")
        capo.tap("[data-vista=capo]")
        capo.fill("input[name=chiave]", CHIAVE); capo.fill("input[name=soprannome]", "Capo"); capo.tap("form[data-modulo] button")
        capo.wait_for_selector(".codice"); nello_schermo(capo); foto(capo, "codice")
        capo.tap("[data-az=segnato]")
        capo.wait_for_selector("dialog [aria-busy]", state="detached"); capo.tap("[data-az=invito]"); capo.wait_for_selector(".invito-nuovo .codice")
        invito = capo.inner_text(".invito-nuovo .codice"); nello_schermo(capo); foto(capo, "invito")

        ca, amico, _ = telefono(667, 375)
        amici(amico); amico.fill("input[name=invito]", invito.lower()); amico.fill("input[name=soprannome]", "<b>Bea</b>")
        amico.tap("form[data-modulo] button"); expect(amico.locator(".esito")).not_to_be_empty()  # soprannome non ammesso
        amico.fill("input[name=soprannome]", "Bea"); amico.tap("form[data-modulo] button")
        amico.wait_for_selector(".codice"); recupero = amico.inner_text(".codice"); amico.tap("[data-az=segnato]")
        riga = lambda pg, nome: pg.locator(".lista-amici li", has_text=nome)
        expect(riga(amico, "Capo")).to_contain_text("collegato")
        expect(riga(amico, "Capo")).to_have_class("su")
        expect(riga(capo, "Bea")).to_have_class("su")
        assert amico.locator("[data-az^=rimuovi]").count() == 0, "l'amico non deve poter rimuovere"
        assert amico.locator("[data-az=invito]").count() == 0, "l'amico non deve poter invitare"
        nello_schermo(amico); foto(amico, "lista"); foto(capo, "lista-proprietario")

        # Il dispositivo resta collegato anche dopo aver chiuso il gioco.
        amico.close()
        expect(riga(capo, "Bea")).to_have_class("giu", timeout=15000)
        amico = ca.new_page(); amico.on("pageerror", lambda e: errori.append(e.stack or str(e))); amico.goto(ORIGINE + "/gioco/")
        expect(riga(capo, "Bea")).to_have_class("su", timeout=15000)

        # Telefono nuovo con il codice di recupero: il vecchio si scollega.
        amici(amico)
        cn, nuovo, _ = telefono()
        amici(nuovo); nuovo.tap("[data-vista=recupero]"); nuovo.fill("input[name=codice]", recupero); nuovo.tap("form[data-modulo] button")
        nuovo.wait_for_selector(".codice"); assert nuovo.inner_text(".codice") != recupero; nuovo.tap("[data-az=segnato]")
        expect(riga(nuovo, "Capo")).to_have_class("su")
        expect(amico.locator("[data-vista=recupero]")).to_be_visible(timeout=15000)

        # Il proprietario rimuove il giocatore, con conferma.
        riga(capo, "Bea").locator("[data-az^=rimuovi]").tap(); foto(capo, "rimuovi")
        riga(capo, "Bea").locator("[data-az^=via]").tap()
        expect(riga(capo, "Bea")).to_have_count(0)
        expect(nuovo.locator("[data-vista=recupero]")).to_be_visible(timeout=15000)
        assert nuovo.evaluate("localStorage.getItem('conto')") is None

        # Server irraggiungibile e rete assente: gli amici avvisano, la partita contro il computer parte.
        cc.route(SERVER + "/**", lambda r: r.abort())
        capo.reload(); amici(capo); expect(capo.locator(".esito")).to_contain_text("non risponde"); foto(capo, "senza-server"); chiudi(capo)
        capo.evaluate("navigator.serviceWorker.ready.then(() => 1)"); capo.wait_for_timeout(500)
        for contesto, pg in [(cc, capo), (cn, nuovo)]:  # con conto e senza
            pg.evaluate("navigator.serviceWorker.ready.then(() => 1)")
            contesto.set_offline(True); pg.reload(); pg.tap("[data-vai=battaglia]"); pg.tap("#gioca"); pg.tap(".rullo"); pg.wait_for_selector("[data-eroe]"); pg.locator("[data-eroe]").first.tap()
            pg.tap("[data-azione=conferma]"); pg.tap(".salta-tutto"); pg.wait_for_selector(".vendita [data-presa=vendita]")
        b.close()
finally:
    os.killpg(acceso.pid, signal.SIGTERM)
    pagine.shutdown()

assert not errori, errori
print("amici: tutte le prove superate; schermate in", FOTO)
