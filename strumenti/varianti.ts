// Modifiche di prova alle carte: valgono solo in memoria, durante una simulazione.
// docs/dati/carte.json non viene toccato. Uso: npm run bilancia -- 20000 --prova=riccio,teiera
import { CARTE } from '../src/dati/carte';

type Creatura = (typeof CARTE.creature)[number];

const creatura = (nome: string): Creatura => {
  const c = [...CARTE.creature, ...CARTE.gettoni].find((x) => x.nome === nome);
  if (!c) throw new Error(`Carta sconosciuta: ${nome}`);
  return c as Creatura;
};
const numeri = (nome: string, attacco: number, salute: number) => Object.assign(creatura(nome), { attacco, salute });
const sostituisci = (testo: string, da: string, a: string): string => {
  if (!testo.includes(da)) throw new Error(`Testo non trovato: «${da}» in «${testo}»`);
  return testo.replace(da, a);
};
/** Cambia le parole dell'effetto, normale e dorato. */
const testi = (nome: string, normale: [string, string], dorata: [string, string]) => {
  const c = creatura(nome);
  c.testo = sostituisci(c.testo, ...normale);
  c.dorata = sostituisci(c.dorata, ...dorata);
};

export const VARIANTI: Record<string, () => void> = {
  // Proposte del compito 4C
  riccio: () => void numeri('Riccio Muschiato', 1, 2),
  teiera: () => testi('Teiera Borbottona', ['2 danni', '3 danni'], ['4 danni', '6 danni']),
  cesto: () => void numeri('Cesto di Panini', 3, 2),
  candelina: () => void numeri('Candelina Coraggiosa', 2, 1),
  rosalinda: () => {
    const e = CARTE.eroi.find((x) => x.id === 'rosalinda')!;
    e.testo = sostituisci(e.testo, 'con la sua salute.', 'con la sua salute, poi ottiene +1 salute.');
  },
  // Altre correzioni provate
  rospo: () => testi('Grande Rospo Lunare', ['+3/+3', '+2/+2'], ['+6/+6', '+4/+4']),
  cervo: () => testi('Cervo Fiorito', ['+1/+2', '+1/+1'], ['+2/+4', '+2/+2']),
  orso: () => testi('Orso Sonnacchioso', ['+2 salute', '+1 salute'], ['+4 salute', '+2 salute']),
  quercia: () => testi('Vecchia Quercia Ciarliera', ['+2/+3', '+2/+2'], ['+4/+6', '+4/+4']),
  tasso: () => numeri('Tasso Erborista', 3, 4),
  paiolo: () => testi('Paiolo Vagante', ['+2/+2', '+3/+3'], ['+4/+4', '+6/+6']),
  calderone: () => testi('Gran Calderone', ['+2/+2', '+3/+3'], ['+4/+4', '+6/+6']),
  cucchiaino: () => testi('Cucchiaino Audace', ['+1 attacco', '+2 attacco'], ['+2 attacco', '+4 attacco']),
  briciola: () => void numeri('Briciola', 2, 1),
  credenza: () => testi('Sua Maestà la Credenza', ['4/4', '5/5'], ['8/8', '10/10']),
  pagnotta: () => void numeri('Pagnotta Scappata', 3, 1),
  formaggio: () => void numeri('Formaggio Stagionato', 2, 4),
  torta: () => testi('Torta a Sorpresa', ['evoca 3', 'evoca 4'], ['evoca 3', 'evoca 4']),
  topo: () => void numeri('Topo Lanternaio', 2, 3),
  guardiana: () => testi('Guardiana di Ghisa', ['+1/+1', '+2/+2'], ['+2/+2', '+4/+4']),
  sentinella: () => testi('Sentinella del Faro', ['+2/+3', '+3/+4'], ['+4/+6', '+6/+8']),
  armatura: () => void numeri('Armatura Vuota', 4, 5),
  moccolo: () => void numeri('Moccolo', 1, 2),
  campanaro: () => testi('Campanaro di Ottone', ['evoca 2', 'evoca 3'], ['evoca 2', 'evoca 3']),
  lumachina: () => testi('Lumachina Paziente', ['+1/+1', '+0/+1'], ['+2/+2', '+0/+2']),
  fungo: () => void numeri('Fungo Brontolone', 2, 3),
  rospo1: () => testi('Grande Rospo Lunare', ['+3/+3', '+1/+1'], ['+6/+6', '+2/+2']),
  tasso1: () => testi('Tasso Erborista', ['+1/+1', '+1/+0'], ['+2/+2', '+2/+0']),
  briciola22: () => void numeri('Briciola', 2, 2),
  baronessa: () => testi('Baronessa Cornacchia', ['+2/+1', '+1/+1'], ['+4/+2', '+2/+2']),
  // In alternativa a "rosalinda"
  rosalinda2: () => {
    const e = CARTE.eroi.find((x) => x.id === 'rosalinda')!;
    e.testo = sostituisci(e.testo, 'con la sua salute.', 'con la sua salute, poi ottiene +2 salute.');
  },
  rosalindaGratis: () => void (CARTE.eroi.find((x) => x.id === 'rosalinda')!.costo = 0),
};

/** La proposta del compito 4C, in attesa del sì: `--prova=proposta`. */
export const PROPOSTA = [
  'riccio', 'rospo', 'tasso1', 'cervo',
  'briciola22', 'teiera', 'cesto', 'paiolo', 'cucchiaino', 'torta',
  'candelina', 'guardiana', 'sentinella',
  'rosalinda',
];

export function applica(nomi: string[]) {
  for (const nome of nomi.flatMap((n) => (n === 'proposta' ? PROPOSTA : [n]))) {
    const v = VARIANTI[nome];
    if (!v) throw new Error(`Variante sconosciuta: ${nome}`);
    v();
  }
}
