import { describe, expect, it } from 'vitest';
import { CARTE } from '../src/dati/carte';
import { applica } from '../strumenti/varianti';

describe('varianti di prova', () => {
  it('la proposta si applica ancora ai testi di oggi (solo in memoria)', () => {
    applica(['proposta']);
    expect(CARTE.gettoni.find((c) => c.nome === 'Briciola')).toMatchObject({ attacco: 2, salute: 2 });
    expect(CARTE.creature.find((c) => c.nome === 'Candelina Coraggiosa')).toMatchObject({ attacco: 2, salute: 1 });
  });
});
