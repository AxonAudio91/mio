// Le preferenze di chi gioca, ricordate sul dispositivo. Senza memoria del browser valgono
// per questa volta soltanto.
import { DIFFICOLTA, type Difficolta } from '../motore/indice';

export const NOMI_DIFFICOLTA: Record<Difficolta, string> = { facile: 'Facile', normale: 'Normale', difficile: 'Difficile' };
export const VELOCITA = [1, 2, 3];

const leggi = (chiave: string): string | null => {
  try {
    return localStorage.getItem(chiave);
  } catch {
    return null;
  }
};
const scrivi = (chiave: string, valore: string) => {
  try {
    localStorage.setItem(chiave, valore);
  } catch {
    // Vale comunque per questa volta.
  }
};

export const difficoltaScelta = (): Difficolta => {
  const d = leggi('difficolta') as Difficolta;
  return DIFFICOLTA.includes(d) ? d : 'normale';
};
export const scegliDifficolta = (d: Difficolta) => scrivi('difficolta', d);

export const velocitaScelta = (): number => {
  const v = Number(leggi('velocita-scontro'));
  return VELOCITA.includes(v) ? v : 1;
};
export const scegliVelocita = (v: number) => scrivi('velocita-scontro', String(v));
