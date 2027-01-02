// Il passaggio tra pagina iniziale, scelta dell'eroe e tavolo, compresa la partita salvata.
import { partitaInCorso } from '../aggiornamento';
import { musica } from '../audio/audio';
import { immagine, stileTasto } from '../immagini';
import type { Gioco } from '../inizio';
import { apriSala } from '../online/sala';
import { arbitro, nuovoStato, type Stato } from './arbitro';
import { pronti, ricerca } from './attesa';
import { difficoltaScelta, NOMI_DIFFICOLTA } from './opzioni';
import { DEF_EROI } from './pezzi';
import { cancella, custode, leggi, type Salvataggio } from './salvataggio';
import { adatta } from './scala';
import { sceltaEroe } from './scelta-eroe';
import { apriTavolo } from './tavolo';

export function battaglia(scena: HTMLElement): (tornato: () => void) => Gioco {
  return (tornato) => {
    let radice: HTMLElement;
    let chiudi: () => void = () => {};
    const nuovaRadice = () => {
      chiudi();
      chiudi = () => {};
      radice?.remove();
      radice = document.createElement('div');
      radice.id = 'battaglia';
      document.body.append(radice);
      return radice;
    };
    const menu = () => {
      chiudi();
      chiudi = () => {};
      radice.remove();
      scena.hidden = false;
      tornato();
      partitaInCorso(false);
    };
    let lasciaSala: () => void = () => {};
    const entra = () => {
      partitaInCorso(true);
      scena.hidden = true;
    };

    /** Un riquadro con una domanda, prima del tavolo. */
    const domanda = (titolo: string, testo: string, tasti: [string, () => void][]) => {
      const dove = nuovaRadice();
      dove.innerHTML = `
        <img class="quadro scuro" src="${immagine('fondi/tavolo')}" alt="">
        <div class="palco scelta-eroe domanda"><div class="scheda larga" role="dialog" aria-label="${titolo}"><h2>${titolo}</h2><p>${testo}</p>
          <div class="fila">${tasti.map(([t], i) => `<button class="tasto" data-i="${i}" style="${stileTasto('menu')}">${t}</button>`).join('')}</div></div></div>`;
      chiudi = adatta(dove, dove.querySelector('.palco')!);
      dove.querySelector('.fila')!.addEventListener('click', (ev) => {
        const b = (ev.target as Element).closest<HTMLElement>('[data-i]');
        if (b) tasti[Number(b.dataset.i)]![1]();
      });
    };

    const tavolo = (stato: Stato, salvati: Salvataggio | null) => {
      const guardiano = custode(salvati);
      let orologio = () => salvati?.tempo ?? null;
      let avvisato = false;
      const scrivi = () => {
        const prima = orologio();
        // Dopo un cambio di turno il tempo vecchio non vale più.
        if (!guardiano.scrivi(stato, prima?.turno === stato.partita.turno ? prima : null) && !avvisato) {
          avvisato = true;
          const avviso = radice.querySelector('.avviso');
          if (avviso) {
            avviso.textContent = 'Attenzione: questo dispositivo non permette di salvare la partita.';
            avviso.classList.add('su');
          }
        }
      };
      const posto = arbitro(stato, () => guardiano.attuale() && scrivi());
      const uscendo = () => guardiano.attuale() && scrivi();
      const nascosta = () => document.visibilityState === 'hidden' && uscendo();
      const smonta = apriTavolo(
        nuovaRadice(),
        posto,
        {
          menu: (chiudiPartita) => {
            if (chiudiPartita) guardiano.cancella();
            else uscendo();
            menu();
          },
          ancora: () => {
            guardiano.cancella();
            scegli();
          },
        },
        {
          restano: salvati?.tempo && salvati.tempo.turno === stato.partita.turno ? salvati.tempo.restano : salvati ? Infinity : undefined,
          orologio: (leggiOra) => (orologio = leggiOra),
          attuale: () => guardiano.attuale(),
        },
      );
      addEventListener('pagehide', uscendo);
      document.addEventListener('visibilitychange', nascosta);
      chiudi = () => {
        removeEventListener('pagehide', uscendo);
        document.removeEventListener('visibilitychange', nascosta);
        smonta();
      };
      musica('tavolo');
      scrivi();
    };

    // Ricerca avversari, scelta dell'eroe, «giocatori pronti» e poi il tavolo.
    const scegli = () => {
      // Con «?partita=123» nell'indirizzo torna sempre la stessa partita (utile per le prove).
      const chiesto = Number(new URLSearchParams(location.search).get('partita'));
      const seme = chiesto || crypto.getRandomValues(new Uint32Array(1))[0]!;
      const difficolta = difficoltaScelta();
      musica('menu');
      const scelta = () => {
        const dove = nuovaRadice();
        chiudi = sceltaEroe(
          dove,
          seme,
          (eroe) => {
            const stato = nuovoStato(eroe, seme, difficolta);
            const { partita } = stato;
            const coppia = partita.coppie.find((c) => c.includes(0));
            const altro = partita.giocatori[coppia ? (coppia[0] === 0 ? coppia[1] : coppia[0]) : 1]!;
            const fermati = nuovaRadice();
            chiudi = pronti(fermati, eroe, altro, partita.fazioni, () => tavolo(stato, null));
          },
          menu,
        );
      };
      const dove = nuovaRadice();
      chiudi = ricerca(dove, difficolta, scelta, menu);
    };

    const riprendi = () => {
      const lettura = leggi();
      if (lettura.tipo === 'niente') return scegli();
      if (lettura.tipo === 'rotta')
        return domanda('La partita salvata non si può recuperare', 'Forse il gioco è stato aggiornato, o i dati si sono rovinati. Puoi cominciarne una nuova.', [
          ['Menu', menu],
          [
            'Nuova partita',
            () => {
              cancella();
              scegli();
            },
          ],
        ]);
      const { dati } = lettura;
      const { partita, difficolta } = dati.stato;
      const io = partita.giocatori[0]!;
      // Se per il giocatore è già finita si va dritti al risultato.
      if (partita.finita || !io.vivo) return tavolo(dati.stato, dati);
      domanda('Hai una partita in corso', `${DEF_EROI.get(io.eroe)!.nome} · turno ${partita.turno} · ${NOMI_DIFFICOLTA[difficolta]}`, [
        ['Menu', menu],
        [
          'Abbandona',
          () =>
            domanda('Abbandonare la partita?', 'La partita andrà persa.', [
              ['Annulla', riprendi],
              [
                'Sì, abbandona',
                () => {
                  cancella();
                  scegli();
                },
              ],
            ]),
        ],
        ['Continua', () => tavolo(dati.stato, dati)],
      ]);
    };

    return {
      amici(invito) {
        entra();
        lasciaSala = apriSala(
          {
            nuova: nuovaRadice,
            alChiudere: (fa) => (chiudi = fa),
            menu: () => {
              lasciaSala();
              menu();
            },
          },
          invito,
        );
      },
      gioca() {
        entra();
        riprendi();
      },
      riprendi() {
        entra();
        const lettura = leggi();
        if (lettura.tipo === 'ok') tavolo(lettura.dati.stato, lettura.dati);
        else riprendi();
      },
      salvata() {
        const lettura = leggi();
        if (lettura.tipo === 'niente') return null;
        if (lettura.tipo === 'rotta') return { testo: 'partita salvata', finita: false };
        const { partita } = lettura.dati.stato;
        return { testo: `turno ${partita.turno}`, finita: partita.finita || !partita.giocatori[0]!.vivo };
      },
    };
  };
}
