// Le preferenze di chi gioca, ricordate sul dispositivo. Senza memoria del browser valgono
// per questa volta soltanto.
import { DIFFICOLTA, type Difficolta } from '../motore/indice';

export const NOMI_DIFFICOLTA: Record<Difficolta, string> = { facile: 'Facile', normale: 'Normale', difficile: 'Difficile' };
export const VELOCITA = [1, 2, 3];

// Le scelte si tengono anche qui: l'audio le chiede spesso, e senza memoria del browser restano per questa volta.
const tenute = new Map<string, string | null>();
const leggi = (chiave: string): string | null => {
  if (tenute.has(chiave)) return tenute.get(chiave)!;
  let valore: string | null = null;
  try {
    valore = localStorage.getItem(chiave);
  } catch {
    // Memoria del browser non disponibile.
  }
  tenute.set(chiave, valore);
  return valore;
};
const scrivi = (chiave: string, valore: string) => {
  tenute.set(chiave, valore);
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

const volume = (chiave: string, diBase: number) => (): number => {
  const v = leggi(chiave);
  const n = Number(v);
  return v !== null && Number.isFinite(n) ? Math.min(100, Math.max(0, n)) : diBase;
};
export const volumeMusica = volume('volume-musica', 60);
export const volumeEffetti = volume('volume-effetti', 80);
export const scegliVolume = (quale: 'musica' | 'effetti', v: number) => scrivi(`volume-${quale}`, String(v));

export const silenzio = (): boolean => leggi('silenzio') === 'si';
export const scegliSilenzio = (si: boolean) => scrivi('silenzio', si ? 'si' : 'no');

/** Senza una scelta, vale quella del telefono («riduci movimento»). */
export const effettiRidotti = (): boolean => {
  const v = leggi('effetti-ridotti');
  return v === null ? typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches : v === 'si';
};
export const scegliEffettiRidotti = (si: boolean) => scrivi('effetti-ridotti', si ? 'si' : 'no');

/** Il tutorial di Battaglia: i passi già visti su questo dispositivo; «fatto» se è finito o saltato. */
export const passiVisti = (): string[] => (leggi('tutorial') ?? '').split(' ').filter(Boolean);
export const tutorialFatto = (): boolean => passiVisti().includes('fatto');
export const segnaTutorial = (passo: string) => scrivi('tutorial', [...new Set([...passiVisti(), passo])].join(' '));
export const rivediTutorial = () => scrivi('tutorial', '');
