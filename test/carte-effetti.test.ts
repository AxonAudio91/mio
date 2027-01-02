import { describe, expect, it } from 'vitest';
import { FREQUENZA, sintetizza } from '../src/audio/sintesi';
import { FORME } from '../src/carte-effetti/forme';
import { CREATURE, MAGIE, POTERI, SCENE, STILI } from '../src/carte-effetti/schede';
import { voceDi, type Momento } from '../src/carte-effetti/suoni';
import { CARTE } from '../src/dati/carte';

const creature = [...CARTE.creature, ...CARTE.gettoni];
const poteri = CARTE.eroi.map((e) => e.potere);
const magie = CARTE.magie.map((m) => m.nome);
const ordina = (x: string[]) => [...x].sort();

describe('effetti delle carte', () => {
  it('ogni creatura, gettone, magia e potere ha la sua scheda, e nessuna è di troppo', () => {
    expect(ordina(Object.keys(CREATURE))).toEqual(ordina(creature.map((c) => c.nome)));
    expect(ordina(Object.keys(MAGIE))).toEqual(ordina(magie));
    expect(ordina(Object.keys(POTERI))).toEqual(ordina(poteri));
  });

  it('lo stile è quello della fazione della carta', () => {
    for (const c of creature) expect(CREATURE[c.nome]!.stile, c.nome).toBe(c.fazione ?? 'avventori');
    expect(Object.keys(STILI)).toHaveLength(11);
  });

  it('le scene sono ventidue: tutte le creature di livello 5 e 6, più la Torta', () => {
    const forti = CARTE.creature.filter((c) => c.livello >= 5).map((c) => c.nome);
    expect(ordina(Object.keys(SCENE))).toEqual(ordina([...forti, 'Torta a Sorpresa']));
    expect(new Set(Object.values(SCENE).map((s) => s.quadro)).size).toBe(16);
  });

  it('ogni disegno usato esiste', () => {
    for (const s of [...Object.values(CREATURE), ...Object.values(MAGIE), ...Object.values(POTERI)]) {
      expect(FORME[s.forma]).toBeDefined();
      if (s.con) expect(FORME[s.con]).toBeDefined();
    }
  });

  it('ogni carta ha suoni propri, diversi da quelli delle altre, udibili, brevi e mai distorti', () => {
    const visti = new Map<string, string>();
    const controlla = (nome: string, momento: Momento) => {
      const v = voceDi(nome, momento)!;
      expect(v, `${nome} ${momento}`).not.toBeNull();
      const dati = sintetizza(v.ricetta);
      const secondi = dati.length / FREQUENZA;
      expect(secondi, `${nome} ${momento}`).toBeGreaterThan(0.07);
      expect(secondi, `${nome} ${momento}`).toBeLessThanOrEqual(2);
      let picco = 0;
      let energia = 0;
      for (const x of dati) {
        picco = Math.max(picco, Math.abs(x));
        energia += x * x;
        if (!Number.isFinite(x)) throw new Error(`${nome} ${momento}: campione non valido`);
      }
      expect(picco).toBeCloseTo(0.8, 2);
      expect(Math.sqrt(energia / dati.length), `${nome} ${momento} è quasi muto`).toBeGreaterThan(0.03);
      const impronta = `${dati.length}:${Math.round(energia * 1000)}`;
      expect(visti.get(impronta), `${nome} ${momento} suona come`).toBeUndefined();
      visti.set(impronta, `${nome} ${momento}`);
    };
    for (const c of creature) for (const m of ['ingresso', 'attacco', 'abilita'] as const) controlla(c.nome, m);
    for (const n of [...magie, ...poteri]) controlla(n, 'abilita');
    for (const n of Object.keys(SCENE)) controlla(n, 'scena');
  });
});
