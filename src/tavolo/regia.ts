// La regia dello scontro: trasforma l'elenco di eventi del motore in passi da mostrare.
// Qui non c'è grafica e non si decide nulla: si rilegge ciò che il motore ha già deciso.
import type { Creatura, EventoScontro } from '../motore/tipi';

export interface Unita extends Creatura {
  morta: boolean;
}

export type Campi = [Unita[], Unita[]];

const unita = (c: Creatura): Unita => ({ ...c, morta: false });

export function campiIniziali(eventi: EventoScontro[]): Campi {
  const inizio = eventi.find((e) => e.tipo === 'inizio');
  if (!inizio || inizio.tipo !== 'inizio') return [[], []];
  return [inizio.campi[0].map(unita), inizio.campi[1].map(unita)];
}

export function trova(campi: Campi, id: number): { u: Unita; lato: 0 | 1; posto: number } | null {
  for (const lato of [0, 1] as const) {
    const posto = campi[lato].findIndex((u) => u.id === id);
    if (posto >= 0) return { u: campi[lato][posto]!, lato, posto };
  }
  return null;
}

/** Porta i campi allo stato successivo a questo evento. */
export function applica(campi: Campi, e: EventoScontro): void {
  switch (e.tipo) {
    case 'danno':
      trova(campi, e.id)!.u.salute = e.salute;
      break;
    case 'scudo':
      trova(campi, e.id)!.u.scudo = true;
      break;
    case 'scudoPerso':
      trova(campi, e.id)!.u.scudo = false;
      break;
    case 'parola':
      trova(campi, e.id)!.u[e.parola] = true;
      break;
    case 'veleno':
      // Il Veleno si consuma; la vittima muore al controllo delle morti.
      trova(campi, e.da)!.u.veleno = false;
      break;
    case 'modifica': {
      const { u } = trova(campi, e.id)!;
      u.attacco = e.nuovoAttacco;
      u.salute = e.nuovaSalute;
      break;
    }
    case 'morte':
      trova(campi, e.id)!.u.morta = true;
      break;
    case 'evoca':
    case 'rinascita':
      campi[e.lato].splice(e.posto, 0, unita(e.creatura));
      break;
    case 'esce': {
      const x = trova(campi, e.id)!;
      campi[x.lato].splice(x.posto, 1);
      break;
    }
  }
}

export type TipoPasso = 'effetto' | 'attacco' | 'morti' | 'uscite' | 'comparse' | 'modifiche';

export interface Passo {
  tipo: TipoPasso;
  eventi: EventoScontro[];
}

/** Raggruppa gli eventi che si vedono insieme, senza cambiarne l'ordine. */
export function passi(eventi: EventoScontro[]): Passo[] {
  const elenco: Passo[] = [];
  const ultimo = () => elenco.at(-1);
  const aggiungi = (tipo: TipoPasso, e: EventoScontro) => elenco.push({ tipo, eventi: [e] });
  const unisci = (tipo: TipoPasso, e: EventoScontro) => (ultimo()?.tipo === tipo ? ultimo()!.eventi.push(e) : aggiungi(tipo, e));
  for (const e of eventi) {
    switch (e.tipo) {
      case 'attacco':
        aggiungi('attacco', e);
        break;
      case 'effetto':
        aggiungi('effetto', e);
        break;
      case 'morte':
        unisci('morti', e);
        break;
      case 'esce':
        unisci('uscite', e);
        break;
      case 'evoca':
      case 'rinascita':
        unisci('comparse', e);
        break;
      case 'danno':
      case 'scudoPerso':
      case 'veleno':
        // Sono le conseguenze di un attacco o di un effetto.
        if (ultimo()?.tipo === 'attacco' || ultimo()?.tipo === 'effetto') ultimo()!.eventi.push(e);
        else aggiungi('effetto', e);
        break;
      case 'scudo':
      case 'parola':
      case 'modifica':
      case 'monete': {
        const t = ultimo()?.tipo;
        // Anche il bonus a chi è appena comparso si vede con la comparsa.
        if (t === 'effetto' || t === 'comparse') ultimo()!.eventi.push(e);
        else unisci('modifiche', e);
        break;
      }
    }
  }
  return elenco;
}

export interface ColpoFinale {
  /** Quanto si aggiunge a ogni passo: prima il livello della taverna, poi ogni superstite. */
  aggiunte: { id: number | null; quanto: number }[];
  totale: number;
  /** Vero se il limite dei danni ha tagliato la somma. */
  limitato: boolean;
}

export function colpoFinale(superstiti: Unita[], livelloTaverna: number, danno: number, livelloDi: (carta: string) => number): ColpoFinale {
  const aggiunte = [{ id: null as number | null, quanto: livelloTaverna }, ...superstiti.map((u) => ({ id: u.id as number | null, quanto: livelloDi(u.carta) }))];
  const somma = aggiunte.reduce((s, a) => s + a.quanto, 0);
  return { aggiunte, totale: danno, limitato: somma > danno };
}

/** Negli scontri lunghi il ritmo sale da solo, fino al doppio. */
export const fretta = (attacchiVisti: number): number => Math.min(2.2, 1 + Math.max(0, attacchiVisti - 8) * 0.1);
