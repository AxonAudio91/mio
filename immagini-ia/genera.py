# Crea index.html (pagina dei prompt, compito 4B-1) ed elenco.json. Serve solo a chi sviluppa:
# python3 genera.py   (serve Pillow)
import base64, io, json, re, sys, unicodedata
from pathlib import Path
from PIL import Image
from prompt import *
import prompt_fazioni as PF

QUI = Path(__file__).parent
D = json.loads((QUI.parent / 'docs/dati/carte.json').read_text())
# Qui servono solo le carte di partenza: le sei fazioni nuove e i loro eroi sono in prompt_fazioni.
D['creature'] = [c for c in D['creature'] if c['fazione'] in ('dispensa', 'muschio', 'lanterne', 'gazze', 'avventori')]
D['gettoni'] = [c for c in D['gettoni'] if c['nome'] in ('Briciola', 'Moccolo')]
D['eroi'] = D['eroi'][:8]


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


def disegno(gruppo, tipo, prefisso, nome, soggetto, verde, fazione=None):
    riusata = nome == 'Topo Lanternaio'
    testo = '' if riusata else illustrazione(tipo, soggetto, verde)
    if fazione:
        testo = con_sfondo(testo, PF.SFONDI[fazione])
    if gruppo.startswith(('Nuov', 'Da fare adesso: carte')):
        testo = vario(testo)
    aggiungi(gruppo, f'{prefisso}-{slug(nome)}', nome, '3:4', None if riusata else 'topo', testo, riusata,
             'magenta' if verde else None, 'Già fatto nella prova.' if riusata else None)


def con_sfondo(testo, luogo):
    """Sostituisce lo sfondo comune con quello della fazione, senza farlo copiare dal riferimento."""
    inizio, fine = testo.index('Background:'), testo.index(REF_STYLE)
    sfondo = (f"Background: simple, soft and blurred, {luogo}. The background keeps these colours of its own, "
              "even though the style below is mostly blue. ")
    rif = ("Match only the painting style and outline of the attached picture "
           "(do not copy its character, clothes, objects, background or background colours). ")
    return testo[:inizio] + sfondo + rif + testo[fine + len(REF_STYLE):]


def vario(testo):
    """Fazioni nuove: ogni personaggio ha posa e sagoma sue, non il solito mezzo busto di fronte."""
    testo = testo.replace(', facing the viewer.', '.').replace(', chest-up.', '.')
    return testo.replace(' Vertical 3:4 image.', ' Follow the pose, body shape and camera angle described; make this character '
                         'look very different from any other picture in the set. Vertical 3:4 image.', 1)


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
PROVA, ATTESA = 'Prima prova (fatta)', 'In pausa: pezzi, poteri e icone del menu'
for gruppo, lista in ((PROVA, PROVA_5C), (ATTESA, ATTESA_5C)):
    for file, titolo, formato, rif, testo, fondo in lista:
        aggiungi(gruppo, file, titolo, formato, rif, testo, False, fondo)
# Aggiunte in coda, così i numeri già dati non cambiano.
COLPO = 'Da fare adesso: colpo e danni'
for gruppo, lista in ((COLPO, COLPO_5C), (ATTESA, MENU_5C)):
    for file, titolo, formato, rif, testo, fondo in lista:
        aggiungi(gruppo, file, titolo, formato, rif, testo, False, fondo)
# Compito 10A approvato: fazioni ed eroi nuovi, numeri da 121 in poi.
sys.path.insert(0, str(QUI.parent / 'proposte/fazioni'))
from dati import FAZIONI as NUOVE_FAZIONI, EROI as NUOVI_EROI

inizio_nuove = len(voci)
controlla(dict(PF.FAZIONI), [dict(nome=f['nome']) for f in NUOVE_FAZIONI])
for f in NUOVE_FAZIONI:
    soggetti = PF.FAZIONI[f['nome']]
    assert [s[0] for s in soggetti] == [c[1] for c in f['creature']], f['nome']
    for nome, soggetto, *verde in soggetti:
        disegno(f"Nuove: {f['nome']}", 'creatura', 'creatura', nome, soggetto, bool(verde), f['nome'])
assert [g[0] for g in PF.GETTONI] == [g[1] for f in NUOVE_FAZIONI for g in f['gettoni'] if f['nome'] == 'Vermi di Brace']
for nome, soggetto in PF.GETTONI:
    disegno('Nuove: gettone', 'creatura', 'gettone', nome, soggetto, False, 'Vermi di Brace')
assert [e[0] for e in PF.EROI] == [e['nome'] for e in NUOVI_EROI]
for (nome, soggetto), x in zip(PF.EROI, NUOVI_EROI):
    # gli eroi di una fazione stanno nel suo luogo, gli altri due in taverna
    disegno('Nuovi eroi', 'eroe', 'eroe', nome, soggetto, False, x['fazione'] if x['fazione'] in PF.SFONDI else None)
nuovi_gruppi = list(dict.fromkeys(v['gruppo'] for v in voci[inizio_nuove:]))

assert sorted(g[0] for g in PF.GETTONI_NUOVI) == sorted(g[1] for f in NUOVE_FAZIONI if f['nome'] != 'Vermi di Brace' for g in f['gettoni'])
for nome, fazione, soggetto in PF.GETTONI_NUOVI:
    disegno('Nuovi gettoni', 'creatura', 'gettone', nome, soggetto, False, fazione)
nuovi_gruppi.insert(0, 'Nuovi gettoni')

# 10E e icone dei poteri nuovi: in coda (da 189), così i numeri già dati non cambiano.
import prompt_ondata1 as O1
from prompt import _icona
sys.path.insert(0, str(QUI.parent / 'proposte/ondata1'))
import importlib.util
spec = importlib.util.spec_from_file_location('ondata1', QUI.parent / 'proposte/ondata1/dati.py')
ondata = importlib.util.module_from_spec(spec); spec.loader.exec_module(ondata)
ICONE_NUOVE, CARTE_NUOVE = 'Da fare adesso: icone dei poteri degli eroi', 'Da fare adesso: carte nuove approvate'
for file, titolo, soggetto in O1.ICONE:
    f_, titolo_, formato, rif, testo, fondo = _icona(file, titolo, soggetto)
    aggiungi(ICONE_NUOVE, f_, titolo_, formato, rif, testo, False, fondo)
approvate = [f for f in ondata.FAZIONI if f.get('approvata')]
assert list(O1.CREATURE) == [f['nome'] for f in approvate]
for f in approvate:
    gettoni = {g[1] for g in f['gettoni']}
    soggetti = O1.CREATURE[f['nome']]
    assert [s[0] for s in soggetti] == [c[1] for c in f['creature'] + f['gettoni']], f['nome']
    for nome, soggetto, *verde in soggetti:
        disegno(CARTE_NUOVE, 'creatura', 'gettone' if nome in gettoni else 'creatura', nome, soggetto, bool(verde),
                f['nome'] if f['nome'] in PF.SFONDI else None)

# Le voci fino alla 188: già generate e montate.
# Le voci fino alla 98 sono già state generate: la pagina le tiene chiuse in fondo e non le conta.
# Quelle «in attesa» si vedono ma non si generano finché la prova non è approvata.
for v in voci:
    v['attesa'] = False
    v['fatta'] = v['n'] <= 188
    if v['fatta']:
        v['attesa'] = False
    if 96 < v['n'] <= 98:
        v['gruppo'] = 'La miccia'
# Le fazioni nuove stanno in cima alla pagina.
gruppi[:] = [ICONE_NUOVE, CARTE_NUOVE] + nuovi_gruppi + [g for g in gruppi if g not in ('Tavolo nuovo', ICONE_NUOVE, CARTE_NUOVE) and g not in nuovi_gruppi] + ['La miccia']

assert len(voci) == 242 and sum(v['riusata'] for v in voci) == 3
assert sum(v['fondo'] == 'magenta' for v in voci) == 12
assert len(PROVA_5C) == 3 and sum(not v['fatta'] and not v['riusata'] for v in voci) == 8 + 46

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
