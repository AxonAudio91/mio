// Le partite con gli amici: la stanza, l'invito, la scelta dell'eroe e il passaggio al tavolo.
// Tutto ciò che si vede arriva dal server.
import { partitaInCorso } from '../aggiornamento';
import { musica } from '../audio/audio';
import { immagine, stileTasto } from '../immagini';
import { difficoltaScelta, NOMI_DIFFICOLTA, scegliDifficolta } from '../tavolo/opzioni';
import { DEF_EROI } from '../tavolo/pezzi';
import { adatta } from '../tavolo/scala';
import { sceltaEroe } from '../tavolo/scelta-eroe';
import { apriTavolo } from '../tavolo/tavolo';
import { DIFFICOLTA, type Difficolta } from '../motore/indice';
import { conto, VERSIONE } from './conto';
import { postoOnline, pulito, type PostoOnline } from './posto';
import { alCollegamento, ascoltaAmici, ascoltaPartite, manda, type AvvisoPartita } from './presenza';
import type { Amico, Attesa, Invitante, SceltaEroi } from './protocollo';

export interface Schermo {
  /** Svuota lo schermo precedente e ne dà uno nuovo. */
  nuova(): HTMLElement;
  alChiudere(fa: () => void): void;
  menu(): void;
}

export function apriSala(schermo: Schermo, invito?: string): () => void {
  let quale: 'collego' | 'inizio' | 'attesa' | 'eroi' | 'aspetta' | 'tavolo' | 'versione' = 'collego';
  let amici: Amico[] = [];
  let inviti: Invitante[] = [];
  let attesa: Attesa | null = null;
  let posto: PostoOnline | null = null;
  let daAccettare = invito;
  /** Il riquadro dello schermo attuale, se è uno di quelli della sala. */
  let scheda: HTMLElement | null = null;
  let messaggio = '';
  let orologio = 0;
  let uscito = false;

  const tasto = (az: string, testo: string, classe = '', altro = '') =>
    `<button class="tasto ${classe}" data-az="${az}" ${altro} style="${stileTasto('menu')}">${testo}</button>`;

  /** Disegna (o ridisegna) un riquadro della sala. */
  function mostra(tipo: typeof quale, titolo: string, corpo: string) {
    clearInterval(orologio);
    if (quale !== tipo || !scheda?.isConnected) {
      quale = tipo;
      const dove = schermo.nuova();
      dove.innerHTML = `<img class="quadro scuro" src="${immagine('fondi/tavolo')}" alt=""><div class="palco scelta-eroe domanda sala"><div class="scheda larga" role="dialog"></div></div>`;
      schermo.alChiudere(adatta(dove, dove.querySelector('.palco')!));
      scheda = dove.querySelector<HTMLElement>('.scheda')!;
      scheda.addEventListener('click', suClic);
    }
    scheda!.setAttribute('aria-label', titolo);
    const scorso = scheda!.querySelector('.scorre')?.scrollTop ?? 0;
    scheda!.innerHTML = `<h2>${titolo}</h2>${corpo}<p class="esito" role="status">${messaggio}</p>`;
    const lista = scheda!.querySelector('.scorre');
    if (lista) lista.scrollTop = scorso;
  }

  const collego = () =>
    mostra('collego', 'Con gli amici', `<p>Mi collego al server…</p><p class="nota">Serve la rete. La partita contro il computer funziona anche senza.</p>${tasto('menu', 'Menu')}`);

  function inizio() {
    attesa = null;
    const scelta = difficoltaScelta();
    mostra(
      'inizio',
      'Con gli amici',
      `<div class="scorre">
        ${inviti.map((i) => `<div class="riga-sala"><span><b>${pulito(i.da)}</b> ti invita.</span>${tasto(`entra:${pulito(i.stanza)}`, 'Entra', 'piccolo')}${tasto(`rifiuta:${pulito(i.stanza)}`, 'No', 'piccolo')}</div>`).join('')}
        <p>Fino a 8 in partita. I posti vuoti li prende il computer, con questa difficoltà:</p>
        <div class="fila" role="group" aria-label="Difficoltà del computer">${DIFFICOLTA.map(
          (d) => `<button class="scelta" data-az="difficolta:${d}" aria-pressed="${d === scelta}">${NOMI_DIFFICOLTA[d]}</button>`,
        ).join('')}</div></div>
      <div class="fila">${tasto('menu', 'Menu')}${tasto('crea', 'Crea una stanza')}</div>`,
    );
  }

  function stanza() {
    const a = attesa!;
    const io = conto()?.io.id;
    const capo = a.capo === io;
    const dentro = new Set(a.giocatori.map((g) => g.id));
    const liberi = amici.filter((x) => x.collegato && x.id !== io && !dentro.has(x.id));
    const vuoti = 8 - a.giocatori.length;
    const nomeCapo = pulito(a.giocatori.find((g) => g.id === a.capo)?.soprannome ?? '');
    mostra(
      'attesa',
      'La stanza',
      `<div class="scorre colonne-sala">
        <div><h3>In partita (${a.giocatori.length})</h3>
          <ul class="in-stanza">${a.giocatori
            .map((g) => `<li class="${g.presente ? '' : 'via'}"><b>${pulito(g.soprannome)}</b>${g.id === io ? ' (tu)' : ''}<small>${g.presente ? '' : 'non collegato'}</small></li>`)
            .join('')}</ul>
          <p class="nota">${vuoti ? `${vuoti} ${vuoti === 1 ? 'posto' : 'posti'} al computer` : 'Nessun posto al computer'} · ${NOMI_DIFFICOLTA[a.difficolta]}</p></div>
        ${
          capo
            ? `<div><h3>Amici collegati</h3>${
                liberi.length
                  ? liberi
                      .map(
                        (x) =>
                          `<div class="riga-sala"><span><b>${pulito(x.soprannome)}</b></span>${
                            a.invitati.includes(x.id) ? '<small>invitato</small>' : tasto(`invita:${pulito(x.id)}`, 'Invita', 'piccolo')
                          }</div>`,
                      )
                      .join('')
                  : '<p class="nota">Nessuno per ora. Compaiono qui quando aprono il gioco.</p>'
              }</div>`
            : `<div><p>Aspetta che <b>${nomeCapo}</b> prema «Inizia».</p></div>`
        }
      </div>
      <div class="fila">${tasto('esci', 'Esci dalla stanza')}${capo ? tasto('inizia', 'Inizia') : ''}</div>`,
    );
  }

  function eroi(s: SceltaEroi) {
    const fine = performance.now() + s.restano;
    const conto = () => Math.max(0, Math.ceil((fine - performance.now()) / 1000));
    if (s.scelto) {
      mostra('aspetta', 'Eroe scelto', `<p>Giochi con <b>${DEF_EROI.get(s.scelto)!.nome}</b>. Aspetto gli altri…</p>${tasto('menu', 'Menu')}`);
      return;
    }
    if (quale === 'eroi') return;
    clearInterval(orologio);
    quale = 'eroi';
    scheda = null;
    const dove = schermo.nuova();
    const smetti = sceltaEroe(
      dove,
      s.offerti,
      (eroe) => void manda({ tipo: 'eroe', eroe }),
      esci,
    );
    schermo.alChiudere(smetti);
    const titolo = dove.querySelector('h1')!;
    const scrivi = () => (titolo.textContent = `Scegli il tuo eroe · ${conto()}`);
    scrivi();
    orologio = window.setInterval(scrivi, 500);
  }

  function tavolo(p: PostoOnline) {
    clearInterval(orologio);
    quale = 'tavolo';
    scheda = null;
    const smonta = apriTavolo(schermo.nuova(), p, { menu: esci, ancora: () => {} });
    schermo.alChiudere(() => {
      smonta();
      posto = null;
    });
    musica('tavolo');
  }

  function versione() {
    partitaInCorso(false);
    mostra(
      'versione',
      'Riapri il gioco',
      `<p>C’è una versione diversa del gioco. Chiudilo e riaprilo: per giocare insieme dovete avere tutti la stessa.</p>
       <div class="fila">${tasto('menu', 'Menu')}${tasto('riapri', 'Riapri adesso')}</div>`,
    );
  }

  function esci() {
    if (uscito) return;
    // Prima dell'inizio si lascia il posto; a partita iniziata resta tuo e si può rientrare.
    manda({ tipo: quale === 'attesa' ? 'esci' : 'fuori' });
    schermo.menu();
  }

  function suClic(ev: Event) {
    const b = (ev.target as Element).closest<HTMLButtonElement>('[data-az]');
    if (!b) return;
    const [az, id = ''] = b.dataset.az!.split(':');
    messaggio = '';
    if (az === 'menu') return void (quale === 'attesa' ? (manda({ tipo: 'fuori' }), schermo.menu()) : esci());
    if (az === 'esci') return esci();
    if (az === 'riapri') {
      void navigator.serviceWorker?.getRegistration().then((r) => r?.update());
      window.setTimeout(() => location.reload(), 2500);
      b.disabled = true;
      return;
    }
    if (az === 'difficolta') {
      scegliDifficolta(id as Difficolta);
      return inizio();
    }
    const mandato =
      az === 'crea'
        ? manda({ tipo: 'crea', versione: VERSIONE, difficolta: difficoltaScelta() })
        : az === 'entra'
          ? manda({ tipo: 'entra', versione: VERSIONE, stanza: id })
          : az === 'rifiuta'
            ? manda({ tipo: 'rifiuta', stanza: id })
            : az === 'invita'
              ? manda({ tipo: 'invita', id })
              : az === 'inizia'
                ? manda({ tipo: 'inizia', versione: VERSIONE })
                : true;
    if (!mandato) collego();
  }

  function avviso(a: AvvisoPartita) {
    if (uscito || quale === 'versione') return;
    switch (a.tipo) {
      case 'stanze':
        inviti = a.inviti;
        if (quale === 'inizio') inizio();
        return;
      case 'attesa':
        attesa = a.attesa;
        messaggio = '';
        return stanza();
      case 'eroi':
        return eroi(a.scelta);
      case 'tavolo':
        if (posto) return posto.ricevi(a.tavolo);
        posto = postoOnline(a.tavolo);
        return tavolo(posto);
      case 'chiusa':
        // Al tavolo si resta: il risultato si legge con calma.
        if (quale === 'tavolo') return;
        if (quale !== 'collego' && quale !== 'inizio') messaggio = 'La stanza è stata chiusa.';
        return inizio();
      case 'no':
        if (a.motivo === 'versione') return versione();
        if (posto) return posto.rifiuto(a.messaggio, a.n);
        messaggio = pulito(a.messaggio);
        if (quale === 'attesa') return stanza();
        // Un invito che non vale più: si resta all'inizio.
        return inizio();
    }
  }

  if (!conto()) {
    mostra('inizio', 'Con gli amici', `<p>Per giocare con gli amici entra prima da <b>Amici</b>, nella pagina iniziale.</p>${tasto('menu', 'Menu')}`);
    return () => {};
  }
  musica('menu');
  collego();
  const smettiAmici = ascoltaAmici((nuovi) => {
    amici = nuovi;
    if (quale === 'attesa') stanza();
  });
  const smettiPartite = ascoltaPartite(avviso);
  const smettiCollegamento = alCollegamento((su) => {
    if (uscito || quale === 'versione') return;
    if (!su) {
      // Al tavolo restano le carte: appena torna la rete si riallinea da solo.
      if (quale !== 'tavolo') collego();
      return;
    }
    if (daAccettare) manda({ tipo: 'entra', versione: VERSIONE, stanza: daAccettare });
    else manda({ tipo: 'dentro', versione: VERSIONE });
    daAccettare = undefined;
  });

  return () => {
    uscito = true;
    clearInterval(orologio);
    smettiAmici();
    smettiPartite();
    smettiCollegamento();
  };
}
