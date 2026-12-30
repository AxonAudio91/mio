# Trasforma i disegni vettoriali in immagini WebP (così hanno lo stesso aspetto su tutti i telefoni).
import sys, json, io
from PIL import Image
from playwright.sync_api import sync_playwright
lav = sys.argv[1]
with sync_playwright() as p:
    b = p.chromium.launch(args=['--disable-gpu', '--force-gpu-mem-available-mb=4000']); pg = b.new_page()
    for j in json.load(open(f'{lav}/lavori.json')):
        pg.set_viewport_size({'width': j['w'], 'height': j['h']})
        pg.set_content('<!doctype html><style>*{margin:0}svg{width:100vw;height:100vh;display:block}body{background:transparent}</style>' + open(f"{lav}/{j['n']}.svg").read())
        pg.wait_for_timeout(1500 if j['w'] > 1000 else 100)
        im = Image.open(io.BytesIO(pg.screenshot(omit_background=True)))
        im.save(f"{lav}/{j['n']}.webp", quality=j['q'], method=6)
        if j['n'] == 'b-tavolo':  # solo legno chiaro, per il menu a libro
            im.crop((0, 0, 100, 868)).rotate(0).resize((400, 868)).save(f'{lav}/b-legnochiaro.webp', quality=78)
    b.close()
