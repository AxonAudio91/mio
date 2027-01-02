// Le carte del motore sono quelle dei documenti.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { CARTE } from '../../src/dati/carte';
import { EFFETTI } from '../../src/motore/effetti';

const documento = readFileSync(new URL('../../docs/CARTE.md', import.meta.url), 'utf8');

describe('coerenza con CARTE.md e con i dati', () => {
  it('ogni carta del documento ha gli stessi numeri e testi dei dati', () => {
    for (const x of CARTE.creature) {
      const scheda = documento.split(`#### ${x.nome}\n`)[1]!.split('####')[0]!;
      expect(scheda, x.nome).toContain(`${x.attacco}/${x.salute} (dorata ${x.attacco * 2}/${x.salute * 2})`);
      expect(scheda, x.nome).toContain(`- Carta: ${x.testo}`);
      expect(scheda, x.nome).toContain(`- Dorata: ${x.dorata}`);
    }
    for (const m of CARTE.magie) expect(documento).toContain(`### ${m.nome}\n\nLivello ${m.livello} · costo ${m.costo}\n\n- Effetto: ${m.testo}`);
    for (const e of CARTE.eroi) expect(documento).toContain(e.testo);
  });

  it('ogni creatura con un testo speciale ha il suo effetto, e nessun effetto è orfano', () => {
    const soloParole = /^((Provocazione|Scudo|Veleno|Rinascita|Doppio attacco)\.\s*)+$/;
    const speciali = [...CARTE.creature, ...CARTE.gettoni].flatMap((x) => ('testo' in x && !soloParole.test(x.testo as string) ? [x.nome] : []));
    expect(Object.keys(EFFETTI).sort()).toEqual(speciali.sort());
  });

  // Se un testo cambia, questa prova fallisce: va controllato l'effetto in src/motore
  // (i numeri il motore li rilegge da solo, le parole no) e poi aggiornato l'elenco.
  it('i testi sono quelli su cui il motore è stato scritto', () => {
    const senzaNumeri = (s: string) => s.replace(/\d+/g, 'N');
    expect([
      ...CARTE.creature.map((x) => `${x.nome}: ${senzaNumeri(x.testo)} | ${senzaNumeri(x.dorata)}`),
      ...CARTE.magie.map((x) => `${x.nome}: ${senzaNumeri(x.testo)}`),
      ...CARTE.eroi.map((x) => `${x.nome}: ${senzaNumeri(x.testo)}`),
    ]).toMatchSnapshot();
  });
});
