"""Prove nel browser delle partite online, con il server vero acceso in locale e tre telefoni:
stanza, invito, eroi, turni, caduta della rete, rientro, uscita di chi ha creato la stanza, resa e
fine partita; poi una versione diversa. Uso: python3 strumenti/prova-online.py [cartella_schermate]"""
import functools, http.server, os, pathlib, shutil, signal, socket, subprocess, sys, tempfile, threading, time, urllib.request
from playwright.sync_api import sync_playwright, expect

R = pathlib.Path(__file__).resolve().parents[1]
FOTO = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else tempfile.mkdtemp()); FOTO.mkdir(parents=True, exist_ok=True)
sito = pathlib.Path(tempfile.mkdtemp())

class Zitto(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass

pagine = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Zitto, directory=str(sito)))
threading.Thread(target=pagine.serve_forever, daemon=True).start()
ORIGINE = f"http://127.0.0.1:{pagine.server_port}"
with socket.socket() as s:
    s.bind(("127.0.0.1", 0)); porta = s.getsockname()[1]
SERVER = f"http://127.0.0.1:{porta}"
CHIAVE = "chiave-solo-per-le-prove-0123456789"  # vale solo per il server acceso qui

def compila(cartella, versione):
    subprocess.run(["npx", "vite", "build", "--outDir", str(sito / cartella), "--emptyOutDir"], cwd=R, check=True, stdout=subprocess.DEVNULL,
                   env={**os.environ, "BASE_PERCORSO": f"/{cartella}", "VITE_SERVER": SERVER, "VITE_VERSIONE": versione})

compila("gioco", "prova-1"); compila("vecchio", "prova-0")
registro = tempfile.NamedTemporaryFile(delete=False)
acceso = subprocess.Popen(["npx", "wrangler", "dev", "-c", "server/wrangler.jsonc", "--ip", "127.0.0.1", "--port", str(porta),
                           "--persist-to", tempfile.mkdtemp(), "--var", f"ORIGINE_GIOCO:{ORIGINE}", "--var", f"CHIAVE_PROPRIETARIO:{CHIAVE}",
                           "--var", "VERSIONE:prova-1"],
                          cwd=R, stdout=registro, stderr=registro, start_new_session=True,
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

        def telefono(l=844, a=390, dove="gioco"):
            c = b.new_context(viewport={"width": l, "height": a}, has_touch=True, is_mobile=True, service_workers="block")
            pg = c.new_page()
            pg.on("pageerror", lambda e: errori.append(e.stack or str(e)))
            pg.on("console", lambda m: m.type == "error" and "ERR_INTERNET" not in m.text and errori.append(m.text))
            # La rete si può «staccare»: la pagina crede di andare in secondo piano, e il collegamento si chiude.
            c.add_init_script("""localStorage.setItem('tutorial', 'fatto');
              let nascosta = false;
              Object.defineProperty(document, 'visibilityState', { get: () => nascosta ? 'hidden' : 'visible' });
              window.stacca = (v) => { nascosta = v; document.dispatchEvent(new Event('visibilitychange')); };""")
            pg.goto(f"{ORIGINE}/{dove}/")
            return c, pg

        def foto(pg, nome):
            pg.screenshot(path=FOTO / f"online-{nome}.png")

        def amici(pg):
            pg.tap("[data-apri=amici]"); pg.wait_for_selector("dialog .amici h2")

        def chiudi(pg):
            pg.tap("dialog form[method=dialog] button")

        def nello_schermo(pg, cosa=".sala .scheda"):
            fuori = pg.evaluate("""(s) => [...document.querySelectorAll(s + ', ' + s + ' > .fila button')].filter(e => { const r = e.getBoundingClientRect();
                return r.left < -1 || r.top < -1 || r.right > innerWidth + 1 || r.bottom > innerHeight + 1; }).map(e => e.textContent.slice(0, 60))""", cosa)
            assert not fuori, f"fuori dallo schermo: {fuori}"

        _, capo = telefono()
        amici(capo); capo.tap("[data-vista=capo]")
        capo.fill("input[name=chiave]", CHIAVE); capo.fill("input[name=soprannome]", "Capo"); capo.tap("form[data-modulo] button")
        capo.wait_for_selector(".codice"); capo.tap("[data-az=segnato]")

        def nuovo(nome, l, a):
            capo.wait_for_selector("dialog [aria-busy]", state="detached")  # mentre carica, i tocchi si ignorano
            capo.tap("[data-az=invito]"); capo.wait_for_selector(".invito-nuovo .codice")
            invito = capo.inner_text(".invito-nuovo .codice")
            capo.evaluate("document.querySelector('.invito-nuovo').innerHTML = ''")
            c, pg = telefono(l, a)
            amici(pg); pg.fill("input[name=invito]", invito); pg.fill("input[name=soprannome]", nome); pg.tap("form[data-modulo] button")
            pg.wait_for_selector(".codice"); pg.tap("[data-az=segnato]"); chiudi(pg)
            return c, pg

        _, bea = nuovo("Bea", 667, 375)
        _, ciro = nuovo("Ciro", 932, 430)
        chiudi(capo)

        # ——— Stanza e inviti ———
        capo.tap("[data-vai=battaglia]"); capo.wait_for_timeout(300); foto(capo, "menu-battaglia")
        capo.tap("[data-amici]"); capo.wait_for_selector("[data-az=crea]"); nello_schermo(capo); foto(capo, "inizio")
        capo.tap("[data-az=crea]"); capo.wait_for_selector("[data-az=inizia]")
        for nome in ["Bea", "Ciro"]:
            capo.locator(".riga-sala", has_text=nome).locator("[data-az^=invita]").tap()
        foto(capo, "stanza-capo")
        expect(bea.locator(".richiamo")).to_contain_text("Capo ti invita"); nello_schermo(bea, ".richiamo"); foto(bea, "invito")
        assert bea.evaluate("(() => { const e = document.querySelector('.richiamo [data-invito]'), r = e.getBoundingClientRect(); return document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2) === e })()"), "l'invito è coperto"
        bea.tap(".richiamo [data-invito]"); bea.wait_for_selector(".in-stanza")
        ciro.tap(".richiamo [data-invito]"); ciro.wait_for_selector(".in-stanza")
        expect(capo.locator(".in-stanza li")).to_have_count(3); nello_schermo(capo); nello_schermo(bea)
        foto(capo, "stanza-piena"); foto(bea, "stanza-ospite")
        assert bea.locator("[data-az=inizia]").count() == 0

        # ——— Eroi e primo turno ———
        capo.tap("[data-az=inizia]")
        tutti = [capo, bea, ciro]
        for pg in tutti:
            pg.wait_for_selector("[data-eroe]")
            assert pg.locator("[data-eroe]").count() in (3, 4), "in tre si sceglie tra 3 o 4 eroi"
        for pg in tutti:
            pg.wait_for_function("[...document.querySelectorAll('.eroe img')].every(i => i.complete && i.naturalWidth > 0)", timeout=15000)
        foto(bea, "eroi")
        for pg in tutti:
            pg.locator("[data-eroe]").first.tap(); pg.tap("[data-azione=conferma]")
        for pg in tutti:
            pg.wait_for_selector(".vendita [data-presa=vendita]")
        for pg, nome in zip(tutti, ["capo", "bea", "ciro"]):
            foto(pg, f"tavolo-{nome}")

        turno = lambda pg: pg.inner_text(".tempo span")

        def compra(pg):
            """Trascina la prima carta in vendita in basso, come col dito."""
            da = pg.locator(".vendita [data-presa=vendita]").first.bounding_box()
            prima = pg.locator(".mano .pezzo").count()
            pg.mouse.move(da["x"] + da["width"] / 2, da["y"] + da["height"] / 2); pg.mouse.down()
            l, a = pg.viewport_size["width"], pg.viewport_size["height"]
            pg.mouse.move(l / 2, a - 20, steps=8); pg.mouse.up()
            expect(pg.locator(".mano .pezzo")).to_have_count(prima + 1)

        compra(bea)
        expect(capo.locator(".mano .pezzo")).to_have_count(0)
        bea.tap("[data-azione=fine]")
        expect(bea.locator("[data-azione=fine]")).to_contain_text("Aspetto 2"); foto(bea, "aspetto")
        capo.tap("[data-azione=fine]"); ciro.tap("[data-azione=fine]")
        capo.wait_for_selector(".arena:not([hidden])"); foto(capo, "scontro")
        for pg in tutti:
            expect(pg.locator(".tempo span")).to_have_text("Turno 2", timeout=10000)
            expect(pg.locator(".arena")).to_be_hidden(timeout=60000)
        expect(bea.locator(".mano .pezzo")).to_have_count(1)

        # ——— Cade la rete di Bea: gli altri la vedono, il turno non si blocca ———
        bea.evaluate("stacca(true)")
        expect(capo.locator(".avversario.assente")).to_have_count(1)
        capo.tap("[data-azione=fine]"); ciro.tap("[data-azione=fine]")
        inizio = time.time()
        for pg in [capo, ciro]:
            expect(pg.locator(".tempo span")).to_have_text("Turno 3", timeout=25000)
        print(f"turno chiuso senza Bea dopo {time.time() - inizio:.0f} s")
        for pg in [capo, ciro]:
            expect(pg.locator(".arena")).to_be_hidden(timeout=60000)
        capo.wait_for_timeout(500); foto(capo, "assente")

        # ——— Rientra: ritrova la partita e riprende il comando ———
        bea.evaluate("stacca(false)")
        expect(bea.locator(".tempo span")).to_have_text("Turno 3", timeout=20000)
        expect(capo.locator(".avversario.assente")).to_have_count(0)
        compra(bea)

        # Ricarica della pagina: l'invito a rientrare è nei menu.
        ciro.reload()
        expect(ciro.locator(".richiamo")).to_contain_text("in corso", timeout=15000); foto(ciro, "rientra")
        ciro.tap(".richiamo [data-amici]"); ciro.wait_for_selector(".vendita [data-presa=vendita]")
        assert turno(ciro) == "Turno 3"

        # ——— Esce chi ha creato la stanza: la partita continua ———
        capo.tap("[data-azione=pausa]"); foto(capo, "menu-partita"); capo.tap("[data-azione=menu]")
        expect(capo.locator("#scena")).to_be_visible()
        expect(bea.locator(".avversario.assente")).to_have_count(1)
        bea.tap("[data-azione=fine]"); ciro.tap("[data-azione=fine]")
        for pg in [bea, ciro]:
            expect(pg.locator(".tempo span")).to_have_text("Turno 4", timeout=25000)
            expect(pg.locator(".arena")).to_be_hidden(timeout=60000)

        # ——— Resa: si guarda; poi la partita va avanti fino alla fine ———
        ciro.tap("[data-azione=pausa]"); ciro.tap("[data-azione=resa]"); ciro.tap("[data-azione=arrendo]")
        ciro.wait_for_selector(".scheda.finale"); foto(ciro, "resa")
        bea.tap("[data-azione=fine]")
        ciro.wait_for_selector(".scheda.cronaca", timeout=30000); foto(ciro, "guarda")
        expect(bea.locator(".tempo span")).to_have_text("Turno 5", timeout=30000)
        expect(bea.locator(".arena")).to_be_hidden(timeout=60000)
        bea.tap("[data-azione=pausa]"); bea.tap("[data-azione=resa]"); bea.tap("[data-azione=arrendo]")
        bea.wait_for_selector(".scheda.finale")
        # Nessuna persona è più in gara: i turni scorrono da soli fino al vincitore.
        bea.wait_for_selector(".cronaca .campione", timeout=120000); foto(bea, "vincitore")
        bea.tap(".cronaca [data-azione=chiudi]"); expect(bea.locator("#scena")).to_be_visible()
        expect(bea.locator(".richiamo")).to_be_hidden()

        # ——— Una versione diversa: si chiede di riaprire il gioco ———
        cv, vecchio = telefono(dove="vecchio")
        amici(vecchio); vecchio.tap("[data-vista=capo]")
        vecchio.fill("input[name=chiave]", CHIAVE); vecchio.tap("form[data-modulo] button")
        vecchio.wait_for_selector(".codice"); vecchio.tap("[data-az=segnato]"); chiudi(vecchio)
        vecchio.tap("[data-vai=battaglia]"); vecchio.tap("[data-amici]")
        expect(vecchio.locator(".sala h2")).to_have_text("Riapri il gioco"); foto(vecchio, "versione")

        # ——— Senza rete la partita contro il computer parte lo stesso ———
        vecchio.tap("[data-az=menu]"); cv.set_offline(True)
        vecchio.tap("#gioca"); vecchio.tap(".rullo"); vecchio.locator("[data-eroe]").first.tap()
        vecchio.tap("[data-azione=conferma]"); vecchio.tap(".salta-tutto"); vecchio.wait_for_selector(".vendita [data-presa=vendita]")
        b.close()
finally:
    os.killpg(acceso.pid, signal.SIGTERM)
    pagine.shutdown()
    testo = pathlib.Path(registro.name).read_text(errors="ignore")
    if "Error" in testo:
        print("registro del server:", testo[-3000:])

assert not errori, errori
print("online: tutte le prove superate; schermate in", FOTO)
