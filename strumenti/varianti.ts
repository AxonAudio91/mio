// Modifiche di prova alle carte: valgono solo in memoria, durante una simulazione.
// docs/dati/carte.json non viene toccato. Uso: npm run bilancia -- 20000 --prova=nome1,nome2
import { CARTE } from '../src/dati/carte';

// Proposta del compito 7, in attesa del sì dell'utente.
const carta = (nome: string) => CARTE.creature.find((c) => c.nome === nome)!;
const eroe = (id: string) => CARTE.eroi.find((e) => e.id === id)!;
export const VARIANTI: Record<string, () => void> = {
  furetto: () => void (carta('Furetto Borsaiolo').attacco = 2),
  baronessa: () => {
    const c = carta('Baronessa Cornacchia');
    c.testo = c.testo.replace('+2/+1', '+1/+1');
    c.dorata = c.dorata.replace('+4/+2', '+2/+2');
  },
  faro: () => void (carta('Faro Errante').salute = 7),
  cucchiaino: () => void (carta('Cucchiaino Audace').salute = 3),
  lumachina: () => void (carta('Lumachina Paziente').attacco = 2),
  ottavia: () => void (eroe('ottavia').armatura = 13),
  rosalinda: () => void (eroe('rosalinda').armatura = 17),
};

export function applica(nomi: string[]) {
  for (const nome of nomi) {
    const v = VARIANTI[nome];
    if (!v) throw new Error(`Variante sconosciuta: ${nome}`);
    v();
  }
}
