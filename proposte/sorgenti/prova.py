# Prove automatiche della pagina: formati, misure minime, trascinamento con mouse e con dito, scena ruotata.
import sys, os
from playwright.sync_api import sync_playwright
URL = 'file://' + os.path.abspath(os.path.join(os.path.dirname(__file__), '..', 'index.html')); foto = sys.argv[1] if len(sys.argv) > 1 else None
MIS = """()=>{const k=parseFloat(getComputedStyle(document.documentElement).fontSize)/10,out=[];const vis=e=>{const b=e.getBoundingClientRect();return b.width&&b.height};
const app=document.querySelector('#app').getBoundingClientRect();
for(const e of document.querySelectorAll('#app *')){if(!vis(e)||e.closest('#lente:not(.su)')||e.closest('#avviso'))continue;const cs=getComputedStyle(e);
 if([...e.childNodes].some(n=>n.nodeType==3&&n.data.trim())&&parseFloat(cs.fontSize)<11.99)out.push('testo '+cs.fontSize+' '+e.textContent.trim().slice(0,20));
 const b=e.getBoundingClientRect();if(e.tagName=='BUTTON'&&Math.min(b.width,b.height)<39.9)out.push('tocco '+b.width.toFixed(0)+'x'+b.height.toFixed(0)+' '+(e.id||e.textContent.slice(0,15)));
 if((e.tagName=='BUTTON'||e.matches('.num,.targa,li,.nome'))&&(b.left<app.left-1||b.right>app.right+1||b.top<app.top-1||b.bottom>app.bottom+1))out.push('fuori '+(e.id||e.className||e.textContent));
 if(e.matches('.nome,.testo,.b,.spiega,.targa')&&(e.scrollWidth>e.clientWidth+1||e.scrollHeight>e.clientHeight+1))out.push('trabocca '+e.className+' '+e.textContent.trim().slice(0,24)+` ${e.scrollWidth}/${e.clientWidth} ${e.scrollHeight}/${e.clientHeight}`)}
const g=[...document.querySelectorAll('#tavolo .b,#tavolo .pezzo,#tavolo .cartina,#potere,#monete,#tempo,#classifica,.busto .targa,#eroe .num,#menu .b,#gioca,#menu h1,.punti,.grande,.spiega')].filter(e=>vis(e)&&!e.closest('#lente'));
for(let i=0;i<g.length;i++)for(let j=i+1;j<g.length;j++){const a=g[i],b=g[j];if(a.contains(b)||b.contains(a)||a.matches('.cartina')&&b.matches('.cartina'))continue;const p=a.getBoundingClientRect(),q=b.getBoundingClientRect();const w=Math.min(p.right,q.right)-Math.max(p.left,q.left),h=Math.min(p.bottom,q.bottom)-Math.max(p.top,q.top);if(w>2&&h>2)out.push(`sovrapposti ${a.id||a.className||a.tagName} / ${b.id||b.className||b.tagName} ${w.toFixed(0)}x${h.toFixed(0)}`)}
return out}"""
ST = """()=>({m:document.querySelector('#monete b').textContent,mie:[...document.querySelectorAll('#mie .pezzo')].map(e=>e.getAttribute('aria-label').split(',')[0]),v:document.querySelectorAll('#vendita .pezzo').length,mano:document.querySelectorAll('.cartina').length,av:document.querySelector('#avviso').classList.contains('su')?document.querySelector('#avviso').textContent:'',l:document.querySelector('#lente').classList.contains('su'),sc:[scrollX,scrollY]})"""
def cen(pg, s, n=0):
    return pg.evaluate("([s,n])=>{const b=document.querySelectorAll(s)[n].getBoundingClientRect();return[b.left+b.width/2,b.top+b.height/2]}", [s, n])
def tra(pg, cdp, a, b, dito):
    if dito:
        T = lambda t, p: cdp.send('Input.dispatchTouchEvent', {'type': t, 'touchPoints': [] if p is None else [{'x': p[0], 'y': p[1]}]})
        T('touchStart', a); [T('touchMove', [a[0] + (b[0] - a[0]) * i / 10, a[1] + (b[1] - a[1]) * i / 10]) for i in range(1, 11)]; T('touchEnd', None)
    else: pg.mouse.move(*a); pg.mouse.down(); pg.mouse.move(*b, steps=10); pg.mouse.up()
    pg.wait_for_timeout(80)
err = 0
def ok(c, t):
    global err
    if not c: err += 1; print('  NO', t)
with sync_playwright() as p:
    b = p.chromium.launch()
    for (W, H, dito) in [(844, 390, 1), (740, 360, 1), (1280, 720, 0), (1920, 1080, 0), (390, 844, 1), (360, 740, 1), (1024, 768, 0)]:
        cx = b.new_context(viewport={'width': W, 'height': H}, has_touch=bool(dito), is_mobile=bool(dito), device_scale_factor=2 if dito else 1); pg = cx.new_page(); cdp = cx.new_cdp_session(pg)
        pg.on('pageerror', lambda e: ok(False, 'errore ' + str(e))); pg.on('request', lambda r: ok(r.url.startswith(('file:', 'data:')), 'collegamento esterno ' + r.url[:80]))
        pg.goto(URL); pg.wait_for_timeout(300); print(W, H, 'dito' if dito else 'mouse')
        tap = (lambda s, n=0: pg.touchscreen.tap(*cen(pg, s, n))) if dito else (lambda s, n=0: pg.mouse.click(*cen(pg, s, n)))
        if H > W:
            if foto: pg.screenshot(path=f'{foto}/{W}-anteprima.png')
            tap('#invito'); pg.wait_for_timeout(400); ok(pg.evaluate("document.querySelector('#app').style.transform") == 'rotate(90deg)', 'ruota')
        for t in 'abc':
            tap(f'[data-prop={t}]')
            for s in ['menu', 'carta', 'tavolo']:
                tap(f'[data-sch={s}]'); pg.wait_for_timeout(120)
                for m in pg.evaluate(MIS): ok(False, f'{t}-{s}: {m}')
                if foto: pg.screenshot(path=f'{foto}/{W}-{t}-{s}.png')
            tap('#vendita .pezzo', 1); pg.wait_for_timeout(250); ok(pg.evaluate(ST)['l'], 'apre carta')
            for m in pg.evaluate(MIS): ok(False, f'{t}-lente: {m}') if 'sovrapp' not in m else None
            if foto: pg.screenshot(path=f'{foto}/{W}-{t}-lente.png')
            fu = cen(pg, '#classifica'); (pg.touchscreen.tap if dito else pg.mouse.click)(*fu); pg.wait_for_timeout(60); ok(not pg.evaluate(ST)['l'], 'chiude carta')
            tra(pg, cdp, cen(pg, '#vendita .pezzo', 3), cen(pg, '#mie .pezzo', 0), dito); s = pg.evaluate(ST); ok(s['m'] == '1/6' and len(s['mie']) == 5 and s['v'] == 4, f'compra {s}')
            tra(pg, cdp, cen(pg, '#vendita .pezzo', 0), cen(pg, '#mie .pezzo', 2), dito); s = pg.evaluate(ST); ok(s['m'] == '1/6' and 'Ti mancano 2 monete' in s['av'], f'mancano {s}')
            tra(pg, cdp, cen(pg, '#mie .pezzo', 1), cen(pg, '#berta'), dito); s = pg.evaluate(ST); ok(s['m'] == '2/6' and len(s['mie']) == 4, f'vende {s}')
            tap('#daccapo'); tra(pg, cdp, cen(pg, '#mie .pezzo', 0), [x + d for x, d in zip(cen(pg, '#mie .pezzo', 3), ([0, 20] if H > W else [20, 0]))], dito); s = pg.evaluate(ST); ok(s['mie'][3].startswith('Oca') and s['m'] == '4/6', f'riordina {s}')
            tra(pg, cdp, cen(pg, '#mie .pezzo', 3), [x - d for x, d in zip(cen(pg, '#mie .pezzo', 0), ([0, 20] if H > W else [20, 0]))], dito); s = pg.evaluate(ST); ok(s['mie'][0].startswith('Oca'), f'riordina indietro {s}')
            tap('#congela'); ok(pg.evaluate("document.querySelectorAll('.gelo').length") == 5, 'gelo')
            if foto: pg.screenshot(path=f'{foto}/{W}-{t}-gelo.png')
            tap('#colpo'); pg.wait_for_timeout(760); ok(pg.evaluate("document.querySelectorAll('.danno').length") == 2, 'colpo')
            if foto: pg.screenshot(path=f'{foto}/{W}-{t}-colpo.png')
            pg.wait_for_timeout(1800); tap('#daccapo')
            # limite di sette creature: due dalla mano, una comprata
            tra(pg, cdp, cen(pg, '.cartina', 1), cen(pg, '#mie'), dito); tra(pg, cdp, cen(pg, '.cartina', 0), cen(pg, '#mie'), dito); tra(pg, cdp, cen(pg, '#vendita .pezzo', 0), cen(pg, '#mie'), dito); s = pg.evaluate(ST); ok(len(s['mie']) == 7 and s['m'] == '1/6', f'sette {s}')
            tra(pg, cdp, cen(pg, '#vendita .pezzo', 0), cen(pg, '#mie'), dito); s = pg.evaluate(ST); ok(len(s['mie']) == 7 and 'già 7' in s['av'], f'limite {s}')
            if foto: pg.screenshot(path=f'{foto}/{W}-{t}-sette.png')
            pg.wait_for_timeout(350)
            for m in pg.evaluate(MIS): ok(False, f'{t}-sette: {m}')
            tap('#daccapo'); s = pg.evaluate(ST); ok(s['m'] == '4/6' and len(s['mie']) == 4 and s['v'] == 5 and s['mano'] == 2 and s['sc'] == [0, 0], f'ricomincia {s}')
        cx.close()
    b.close()
print('ERRORI', err)
