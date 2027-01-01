import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { CARTE } from '../src/dati/carte';
import { cornicePer, slug } from '../src/immagini';

const c_e = (percorso: string) => existsSync(new URL(`../public/immagini/${percorso}.webp`, import.meta.url));

describe('immagini', () => {
  it('ogni eroe, creatura, gettone, magia e l\'oste hanno il loro disegno', () => {
    const tutti = [...CARTE.eroi, ...CARTE.creature, ...CARTE.gettoni, ...CARTE.magie, CARTE.locandiere];
    expect(tutti.filter((c) => !c_e(`arte/${slug(c.nome)}`)).map((c) => c.nome)).toEqual([]);
  });

  it('cornici, simboli e pulsanti ci sono tutti', () => {
    const pezzi = [
      ...['normale', 'provocazione', 'scudo', 'dorata', 'dorata-provocazione'].map((n) => `cornici/${n}`),
      ...['attacco', 'salute', 'armatura', 'livello', 'moneta'].map((n) => `simboli/${n}`),
      ...['menu', 'potenzia', 'ricambia', 'congela', 'gioca', 'potere'].flatMap((n) => ['normale', 'premuto', 'spento'].map((s) => `pulsanti/${n}-${s}`)),
      ...['scudo', 'vita', 'cornice-eroe', 'cornice-classifica', 'cornice-prossimo', 'zona-vendi', 'veleno', 'rinascita', 'doppio'].map((n) => `tavolo/${n}`),
      ...['alto', 'basso'].flatMap((f) => ['sx', 'centro', 'dx', 'riempi'].map((n) => `tavolo/${f}-${n}`)),
      ...['mezzo', 'muro-sx', 'muro-dx', 'tasto-menu', 'quadrante-tempo', 'tasto-fine-turno'].map((n) => `tavolo/${n}`),
      ...['potenzia', 'ricambia', 'congela', 'livello', 'stella'].map((n) => `locanda/${n}`),
      'carte/normale', 'carte/dorata', 'fondi/tavolo', 'fondi/menu',
    ];
    expect(pezzi.filter((p) => !c_e(p))).toEqual([]);
  });

  it('la cornice segue le abilità', () => {
    expect(cornicePer(['Provocazione'], false)).toBe('provocazione');
    expect(cornicePer(['Provocazione'], true)).toBe('dorata-provocazione');
    expect(cornicePer(['Scudo'], false)).toBe('scudo');
    expect(cornicePer([], true)).toBe('dorata');
  });
});
