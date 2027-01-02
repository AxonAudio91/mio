# Crea index.html (pagina dei prompt, compito 4B-1) ed elenco.json. Serve solo a chi sviluppa:
# python3 genera.py   (serve Pillow)
import base64, io, json, re, unicodedata
from pathlib import Path
from PIL import Image
from prompt import *

QUI = Path(__file__).parent
D = json.loads((QUI.parent / 'docs/dati/carte.json').read_text())


def slug(t):
    t = unicodedata.normalize('NFKD', t).encode('ascii', 'ignore').decode().lower()
    return re.sub(r'[^a-z0-9]+', '-', t).strip('-')


voci, gruppi = [], []


def aggiungi(gruppo, file, titolo, formato, rif, prompt, riusata=False, fondo=None, nota=None):
    if gruppo not in gruppi:
        gruppi.append(gruppo)
    n = len(voci) + 1
    voci.append(dict(n=n, id=file, gruppo=gruppo, titolo=titolo, file=f'{n:02d}-{file}.png', formato=formato,
                     rif=rif, prompt=prompt, riusata=riusata, fondo=fondo, nota=nota))


for gruppo, lista in UI:
    for file, titolo, formato, rif, testo, riusata in lista:
        fondo = None if gruppo == 'Fondi' else 'verde'
        if riusata:
            aggiungi(gruppo, file, titolo, formato, None, '', True, fondo, testo)
        else:
            aggiungi(gruppo, file, titolo, formato, rif, testo + ' ' + STYLE, False, fondo)


def disegno(gruppo, tipo, prefisso, nome, soggetto, verde):
    riusata = nome == 'Topo Lanternaio'
    aggiungi(gruppo, f'{prefisso}-{slug(nome)}', nome, '3:4', None if riusata else 'topo',
             '' if riusata else illustrazione(tipo, soggetto, verde), riusata,
             'magenta' if verde else None, 'Già fatto nella prova.' if riusata else None)


def controlla(tabella, lista):
    assert list(tabella) == [x['nome'] for x in lista], set(tabella) ^ {x['nome'] for x in lista}


controlla(EROI, D['eroi']); controlla(CREATURE, D['creature'])
controlla(GETTONI, D['gettoni']); controlla(MAGIE, D['magie'])
for x in D['eroi']:
    disegno('Eroi e oste', 'eroe', 'eroe', x['nome'], EROI[x['nome']], x['verde'])
disegno('Eroi e oste', 'oste', 'oste', D['locandiere']['nome'], OSTE, False)
for x in D['creature']:
    disegno(f"Creature di livello {x['livello']}", 'creatura', 'creatura', x['nome'], CREATURE[x['nome']], x['verde'])
for x in D['gettoni']:
    disegno('Gettoni', 'creatura', 'gettone', x['nome'], GETTONI[x['nome']], x['verde'])
for x in D['magie']:
    disegno('Magie', 'magia', 'magia', x['nome'], MAGIE[x['nome']], x['verde'])

for file, titolo, formato, rif, testo, fondo in TAVOLO:
    aggiungi('Tavolo nuovo', file, titolo, formato, rif, testo, False, fondo)
PROVA, ATTESA = 'Prima prova (fatta)', 'Pezzi, poteri e icone del menu'
for gruppo, lista in ((PROVA, PROVA_5C), (ATTESA, ATTESA_5C)):
    for file, titolo, formato, rif, testo, fondo in lista:
        aggiungi(gruppo, file, titolo, formato, rif, testo, False, fondo)
# Aggiunte in coda, così i numeri già dati non cambiano.
COLPO = 'Da fare adesso: colpo e danni'
for gruppo, lista in ((COLPO, COLPO_5C), (ATTESA, MENU_5C)):
    for file, titolo, formato, rif, testo, fondo in lista:
        aggiungi(gruppo, file, titolo, formato, rif, testo, False, fondo)
# Le voci fino alla 98 sono già state generate: la pagina le tiene chiuse in fondo e non le conta.
# Quelle «in attesa» si vedono ma non si generano finché la prova non è approvata.
for v in voci:
    v['attesa'] = False
    v['fatta'] = v['n'] <= 101 or v['n'] == 112 or 113 <= v['n'] <= 116
    if v['fatta']:
        v['attesa'] = False
    if 96 < v['n'] <= 98:
        v['gruppo'] = 'La miccia'
gruppi[:] = [g for g in gruppi if g != 'Tavolo nuovo'] + ['La miccia']

assert len(voci) == 120 and sum(v['riusata'] for v in voci) == 3
assert sum(v['fondo'] == 'magenta' for v in voci) == 9
assert len(PROVA_5C) == 3 and sum(not v['fatta'] and not v['riusata'] for v in voci) == 14

# le tre immagini della prova, da allegare in Gemini
rifs = {}
for chiave, origine, nome in [('cornice', 'cornice-provocazione', 'riferimento-cornice'),
                              ('pulsante', 'pulsante', 'riferimento-pulsante'),
                              ('topo', 'creatura', 'riferimento-topo')]:
    b = io.BytesIO()
    Image.open(QUI.parent / f'prova-ia/originali/{origine}.webp').convert('RGB').save(b, 'JPEG', quality=92)
    rifs[chiave] = dict(file=nome + '.jpg', src='data:image/jpeg;base64,' + base64.b64encode(b.getvalue()).decode())

(QUI / 'elenco.json').write_text(json.dumps(
    [{k: v[k] for k in ('n', 'file', 'titolo', 'gruppo', 'formato', 'fondo', 'riusata', 'attesa')} for v in voci],
    ensure_ascii=False, indent=1) + '\n')
dati = json.dumps(dict(voci=voci, gruppi=gruppi, rifs=rifs), ensure_ascii=False).replace('<', '\\u003c')
(QUI / 'index.html').write_text((QUI / 'modello.html').read_text().replace('%%DATI%%', dati))
print(len(voci), 'voci,', (QUI / 'index.html').stat().st_size // 1024, 'KB')
