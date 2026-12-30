"""Disegna l'icona provvisoria (mestolo e luna, disegno originale) in public/icone. Serve Playwright con Chrome."""
import pathlib, shutil
from playwright.sync_api import sync_playwright

QUI = pathlib.Path(__file__).resolve().parents[1] / "public/icone"
STELLE = "".join(f'<circle cx="{x}" cy="{y}" r="{r}" fill="#e6f1ff"/>' for x, y, r in [(96,120,5),(150,70,3),(420,96,4),(446,300,3),(70,330,4),(330,60,3)])
DISEGNO = '''<path d="M300 104a150 150 0 1 0 112 236 126 126 0 0 1-112-236Z" fill="#e3f1ff" stroke="#7ff0ff" stroke-width="8"/>
<g transform="rotate(38 262 268)" stroke="#050722" stroke-width="10" stroke-linejoin="round">
<path d="M246 96q0-26 24-26t24 26l-8 226h-32Z" fill="#8fb4f0"/>
<path d="M198 318h144q0 92-72 92t-72-92Z" fill="#3a55c8"/>
<path d="M192 318h156" stroke="#7ff0ff" stroke-width="14" stroke-linecap="round"/></g>'''

def svg(scala):
    t = 256 * (1 - scala)
    return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="100%" height="100%">
<defs><linearGradient id="c" x1="0" y1="0" x2=".3" y2="1"><stop offset="0" stop-color="#0a0b34"/><stop offset=".55" stop-color="#1f2470"/><stop offset="1" stop-color="#40267a"/></linearGradient></defs>
<rect width="512" height="512" fill="url(#c)"/>{STELLE}<g transform="translate({t} {t}) scale({scala})">{DISEGNO}</g></svg>'''

QUI.mkdir(parents=True, exist_ok=True)
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=shutil.which("google-chrome"))
    pg = b.new_page()
    for nome, lato, scala in [("icona-192", 192, 1), ("icona-512", 512, 1), ("icona-maschera-512", 512, .8), ("icona-apple-180", 180, .94)]:
        pg.set_viewport_size({"width": lato, "height": lato})
        pg.set_content(f"<style>html,body{{margin:0;height:100%}}svg{{display:block}}</style>{svg(scala)}")
        pg.screenshot(path=QUI / f"{nome}.png")
    b.close()
