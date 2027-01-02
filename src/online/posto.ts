// Il posto al tavolo di una partita online. Sa solo ciò che il server gli manda: vista, mosse
// possibili ed eventi. Gli aggiornamenti restano in coda finché il tavolo non è pronto a mostrarli.
import type { Pacchetto, Posto } from '../tavolo/arbitro';
import { manda, ricollega } from './presenza';
import type { Tavolo } from './protocollo';

/** I nomi arrivano da altri giocatori: nella pagina non devono poter diventare altro che testo. */
export const pulito = (s: string) => s.replace(/[<>&"]/g, '');

export interface PostoOnline extends Posto {
  ricevi(t: Tavolo): void;
  rifiuto(messaggio: string, n?: number): void;
}

type InCoda = { t: Tavolo; arrivato: number } | { no: Pacchetto };

export function postoOnline(primo: Tavolo): PostoOnline {
  let t = primo;
  /** Il conto più recente ricevuto, anche se il tavolo non l'ha ancora mostrato. */
  let conto = { turno: primo.vista.turno, fine: primo.restano === null ? null : performance.now() + primo.restano };
  const coda: InCoda[] = [];
  let avvisa = () => {};
  let n = 0;

  const ripulisci = (x: Tavolo) => {
    for (const g of x.vista.giocatori) g.nome = pulito(g.nome);
    x.vista.io.nome = pulito(x.vista.io.nome);
    return x;
  };
  ripulisci(primo);
  const niente = () => [];

  return {
    difficolta: primo.difficolta,
    uscita: () => t.uscita,
    salva: () => {},
    vista: () => structuredClone(t.vista),
    mosse: () => t.mosse,
    muovi: niente,
    arrendi: niente,
    prosegui: niente,
    ricevi(nuovo) {
      // Dopo un rientro conta solo la situazione nuova.
      if (nuovo.intero) coda.length = 0;
      conto = { turno: nuovo.vista.turno, fine: nuovo.restano === null ? null : performance.now() + nuovo.restano };
      coda.push({ t: ripulisci(nuovo), arrivato: performance.now() });
      avvisa();
    },
    rifiuto(messaggio, numero) {
      coda.push({ no: { tipo: 'no', messaggio, ...(numero === undefined ? {} : { n: numero }) } });
      avvisa();
    },
    online: {
      invia(mossa) {
        manda({ tipo: 'mossa', n: ++n, turno: t.vista.turno, mossa });
        return n;
      },
      ascolta(fa) {
        avvisa = fa;
      },
      prossimo() {
        const x = coda.shift();
        if (!x) return null;
        if ('no' in x) return x.no;
        t = x.t;
        return { tipo: 'stato', eventi: t.eventi, ...(t.n === undefined ? {} : { n: t.n }), ...(t.intero ? { intero: true } : {}) };
      },
      visto: () => void manda({ tipo: 'visto', turno: t.vista.turno }),
      arrendi: () => void manda({ tipo: 'resa' }),
      ricollega,
      restano: () => (conto.turno !== t.vista.turno || conto.fine === null ? null : Math.max(0, (conto.fine - performance.now()) / 1000)),
      mancano: () => t.mancano,
      assenti: () => t.assenti,
    },
  };
}
