"""Partite intere nel browser: un giocatore semplice compra, gioca e passa i turni, con ricariche a metà.
Uso: python3 strumenti/partite.py [cartella_schermate]"""
import functools, http.server, os, pathlib, shutil, subprocess, sys, tempfile, threading
from playwright.sync_api import sync_playwright

R = pathlib.Path(__file__).resolve().parent.parent
FOTO = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else tempfile.mkdtemp()); FOTO.mkdir(parents=True, exist_ok=True)
sito = pathlib.Path(tempfile.mkdtemp()); cartella = sito / "gioco"
subprocess.run(["npx", "vite", "build", "--outDir", str(cartella), "--emptyOutDir"], cwd=R, check=True,
               env={**os.environ, "BASE_PERCORSO": "/gioco"}, stdout=subprocess.DEVNULL)

class Zitto(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass

server = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Zitto, directory=str(sito)))
threading.Thread(target=server.serve_forever, daemon=True).start()
URL = f"http://127.0.0.1:{server.server_port}/gioco/"

# Le carte in mano sporgono di proposito dal bordo in basso.
FUORI = """[...document.querySelectorAll('.scheda, .scheda button, .scheda .pezzo, .esci, .campo .pezzo, .mano .pezzo')].filter((e) => {
  const r = e.getBoundingClientRect(); return r.width && (r.left < -1 || r.top < -1 || r.right > innerWidth + 1 || (r.bottom > innerHeight + 1 && !e.closest('.mano'))); }).map((e) => e.className)"""

errori, esiti = [], []
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=shutil.which("google-chrome"))
    prove = [("740x360", 740, 360, "facile", 11), ("844x390", 844, 390, "normale", 5), ("932x430", 932, 430, "difficile", 3),
             ("1180x820", 1180, 820, "facile", 21), ("1440x900", 1440, 900, "normale", 8)]
    for nome, l, a, difficolta, seme in prove:
        k = b.new_context(viewport={"width": l, "height": a}); t = k.new_page()
        t.on("pageerror", lambda e: errori.append(str(e)))
        t.on("console", lambda m: m.type == "error" and errori.append(m.text))
        t.clock.install()
        t.goto(URL + f"?partita={seme}"); t.click("[data-vai=battaglia]"); t.click(f"[data-difficolta={difficolta}]"); t.click("#gioca"); t.click(".rullo")
        t.locator("[data-eroe]").first.click(); t.click("[data-azione=conferma]"); t.click(".salta-tutto"); t.wait_for_selector(".vendita")
        n = lambda s: t.locator(s).count()
        def trascina(da, y):
            r = t.locator(da).first.bounding_box()
            t.mouse.move(r["x"] + r["width"] / 2, r["y"] + r["height"] / 2); t.mouse.down(); t.mouse.move(l / 2, y, steps=5); t.mouse.up()
        def centro_campo():
            r = t.locator(".campo").bounding_box(); return r["y"] + r["height"] / 2
        def scegli():
            while n(".velo:not([hidden]) [data-scegli]"):
                t.locator("[data-scegli]").first.click(); t.clock.run_for(500)
        turni, ricariche, pieno = 0, 0, 0
        while not n(".finale"):
            turni += 1
            assert turni < 60, f"{nome}: la partita non finisce"
            scegli()
            tasto = t.locator("[data-azione=potenzia]")
            if turni >= 3 and turni % 2 == 1 and tasto.is_enabled(): tasto.click(timeout=2000); t.clock.run_for(200)
            for _ in range(14):
                mani = n(".mano .pezzo"); campo = n(".campo .pezzo")
                if mani and campo < 7:
                    trascina(".mano .pezzo", centro_campo()); scegli()
                    if n(".mano .pezzo") < mani: continue
                if n(".vendita .pezzo.attivo[data-presa=vendita]") and n(".mano .pezzo") < 8:
                    trascina(".vendita .pezzo.attivo[data-presa=vendita]", a - 30); scegli()
                    if n(".mano .pezzo") > mani: continue
                break
            pieno = max(pieno, n(".campo .pezzo"))
            fuori = t.evaluate(FUORI); assert not fuori, f"{nome}, turno {turni}: fuori schermo {fuori}"
            if turni in (3, 8):
                prima = (n(".campo .pezzo"), n(".mano .pezzo"))
                t.reload(); t.click("[data-vai=battaglia]"); t.click(".riprendi"); t.wait_for_selector(".vendita"); ricariche += 1; scegli()
                dopo = (n(".campo .pezzo"), n(".mano .pezzo"))
                assert prima == dopo, f"{nome}: ripresa diversa {prima} {dopo}"
            if n(".finale"): break
            if nome == "740x360" and turni == 9:
                # per vedere anche la vittoria: nel salvataggio agli avversari resta 1 di salute e la mia squadra diventa fortissima
                t.reload()
                t.evaluate("""() => { const s = JSON.parse(localStorage.getItem('partita-in-corso'));
                    s.stato.partita.giocatori.slice(1).forEach((g) => { if (g.vivo) { g.salute = 1; g.armatura = 0; } });
                    s.stato.partita.giocatori[0].campo.forEach((c) => { c.attacco = 99; c.salute = 99; });
                    localStorage.setItem('partita-in-corso', JSON.stringify(s)); }""")
                t.click("[data-vai=battaglia]"); t.click(".riprendi"); t.wait_for_selector(".vendita"); scegli()
            t.click("[data-azione=fine]"); t.clock.run_for(1500)  # anche gli effetti di fine turno
            if n(".arena") and t.locator(".arena").is_visible():
                for _ in range(3):
                    if t.locator("[data-azione=salta]").is_visible(): t.click("[data-azione=salta]"); t.clock.run_for(300)
                t.clock.run_for(3000)
        t.clock.run_for(500)
        fuori = t.evaluate(FUORI); assert not fuori, f"{nome}: finale fuori schermo {fuori}"
        t.screenshot(path=FOTO / f"partita-{nome}.png")
        if n("[data-azione=guarda]"):
            t.click("[data-azione=guarda]"); t.click("[data-azione=allafine]"); t.clock.run_for(500)
            t.screenshot(path=FOTO / f"cronaca-{nome}.png"); t.click("[data-azione=mia]")
        testo = t.inner_text(".finale").split("\n")[0]
        esiti.append(f"{nome} {difficolta}: {testo} dopo {turni} turni, {n('.finale .squadra .posto')} creature in squadra (massimo in campo {pieno}), {ricariche} ricariche")
        print(esiti[-1], flush=True)
        k.close()
    b.close()
server.shutdown()
assert not errori, errori
print("Partite complete. Schermate in", FOTO)
