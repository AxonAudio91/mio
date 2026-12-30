// Modifiche di prova alle carte: valgono solo in memoria, durante una simulazione.
// docs/dati/carte.json non viene toccato. Uso: npm run bilancia -- 20000 --prova=nome1,nome2
import { CARTE } from '../src/dati/carte';
void CARTE;

// Nessuna prova in sospeso: la proposta del compito 4C è stata approvata ed è nelle carte.
// Per provare una modifica si aggiunge qui una riga che cambia CARTE, per esempio:
//   riccio: () => void (CARTE.creature.find((c) => c.nome === 'Riccio Muschiato')!.salute = 3),
export const VARIANTI: Record<string, () => void> = {};

export function applica(nomi: string[]) {
  for (const nome of nomi) {
    const v = VARIANTI[nome];
    if (!v) throw new Error(`Variante sconosciuta: ${nome}`);
    v();
  }
}
