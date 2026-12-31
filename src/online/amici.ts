// La finestra «Amici»: entrare con invito o codice, vedere chi è collegato,
// e per il proprietario creare inviti e rimuovere giocatori.
import { partitaInCorso } from '../aggiornamento';
import { sistema } from '../dispositivo';
import { stileTasto } from '../immagini';
import { NOME } from '../nome';
import * as S from './conto';
import { ascoltaAmici } from './presenza';
import type { Amico } from './protocollo';

const RINFRESCO = 30_000;

/** I nomi arrivano da altri giocatori: nella pagina entrano solo come testo. */
const testo = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

const tasto = (azione: string, scritta: string, classe = '') => `<button type="button" class="scelta ${classe}" data-az="${azione}">${scritta}</button>`;
const invia = (scritta: string) => `<button type="submit" class="tasto b" style="${stileTasto('menu')}">${scritta}</button>`;
const campo = (nome: string, etichetta: string, altro = '') =>
  `<label class="campo-testo"><span>${etichetta}</span><input name="${nome}" required autocomplete="off" autocorrect="off" spellcheck="false" ${altro}></label>`;

const installato = () => matchMedia('(display-mode: standalone), (display-mode: fullscreen)').matches || (navigator as { standalone?: boolean }).standalone === true;

export function apriAmici(dentro: HTMLElement): () => void {
  let chiusa = false;
  let vista: 'invito' | 'recupero' | 'capo' = 'invito';
  /** Finché c'è un codice da segnare, nient'altro prende il suo posto. */
  let daSegnare = false;
  let amici: Amico[] | null = null;
  /** Il giocatore che si sta per rimuovere. */
  let conferma: string | null = null;

  const q = <T extends HTMLElement = HTMLElement>(s: string) => dentro.querySelector<T>(s);
  const avvisa = (messaggio: string) => {
    const el = q('.esito');
    if (el) el.textContent = messaggio;
  };
  /** Esegue una richiesta, senza permettere di ripeterla mentre è in corso. */
  async function prova(azione: () => Promise<void>) {
    avvisa('Un momento…');
    dentro.setAttribute('aria-busy', 'true');
    try {
      await azione();
      if (q('.esito')?.textContent === 'Un momento…') avvisa('');
    } catch (e) {
      if (chiusa) return;
      if (!S.conto() && !q('form[data-modulo]')) accesso();
      avvisa(e instanceof S.Rifiuto ? e.message : 'Qualcosa è andato storto. Riprova.');
      if (!(e instanceof S.Rifiuto)) console.error(e);
    } finally {
      dentro.removeAttribute('aria-busy');
    }
  }

  // ——— Entrare ———
  function accesso() {
    const moduli = {
      invito: `<p>Si entra con un invito. Scegli un soprannome: non serve il tuo nome vero.</p>
        <form data-modulo="invito">${campo('invito', 'Codice di invito', 'autocapitalize="characters" maxlength="24"')}${campo('soprannome', 'Soprannome', 'minlength="3" maxlength="16"')}${invia('Entra')}</form>`,
      recupero: `<p>Hai cambiato telefono? Scrivi il codice di recupero che avevi segnato.</p>
        <form data-modulo="recupero">${campo('codice', 'Codice di recupero', 'autocapitalize="characters" maxlength="32"')}${invia('Recupera')}</form>`,
      capo: `<p>Solo per chi gestisce il gioco.</p>
        <form data-modulo="capo">${campo('chiave', 'Chiave del proprietario', 'type="password" maxlength="200"')}
        <label class="campo-testo"><span>Soprannome (solo la prima volta)</span><input name="soprannome" maxlength="16" autocomplete="off"></label>${invia('Entra')}</form>`,
    };
    const iphone = sistema(navigator.userAgent, navigator.maxTouchPoints) === 'iphone' && !installato();
    dentro.innerHTML = `<h2>Amici</h2>
      ${iphone ? '<p class="attenzione">Sull’iPhone, prima aggiungi il gioco alla schermata Home e aprilo dall’icona: il collegamento fatto nel browser non passa all’app.</p>' : ''}
      <div class="schede" role="group" aria-label="Come entrare">
        ${(['invito', 'recupero', 'capo'] as const)
          .map((v) => `<button type="button" class="scelta" data-vista="${v}" aria-pressed="${v === vista}">${{ invito: 'Ho un invito', recupero: 'Ho il codice di recupero', capo: 'Sono il proprietario' }[v]}</button>`)
          .join('')}
      </div>
      ${moduli[vista]}
      <p class="esito" role="status"></p>
      <p class="riservatezza">Il server conserva solo il tuo soprannome e le impronte cifrate dei tuoi codici: niente email, telefono o posizione. Gli altri giocatori vedono il soprannome e se sei collegato. Il proprietario può cancellarti. Il server è di Cloudflare, che come ogni sito vede l’indirizzo di rete di chi si collega.</p>`;
  }

  function mostraCodice(codice: string, ricordato: boolean) {
    daSegnare = true;
    partitaInCorso(true); // un aggiornamento ora farebbe sparire il codice
    dentro.innerHTML = `<h2>Segna il codice di recupero</h2>
      <p>Serve per cambiare telefono. Non te lo mostriamo più: scrivilo o fanne una foto, e non darlo a nessuno.</p>
      <p class="codice">${testo(codice)}</p>
      ${ricordato ? '' : '<p class="attenzione">Questo browser non ricorda il collegamento: chiudendo dovrai usare il codice. Succede di solito in navigazione privata.</p>'}
      <div class="fila-amici">${tasto('copia', 'Copia', 'grande-tocco')}${tasto('segnato', 'L’ho segnato', 'grande-tocco')}</div>
      <p class="esito" role="status"></p>`;
    dentro.dataset.copia = codice;
  }

  // ——— Dentro ———
  function elencoAmici() {
    const mio = S.conto();
    const lista = q('.lista-amici');
    if (!mio || !lista) return;
    if (!amici) {
      lista.innerHTML = '<li>Carico la lista…</li>';
      return;
    }
    const altri = amici.filter((a) => a.id !== mio.io.id);
    lista.innerHTML =
      altri
        .map(
          (a) => `<li class="${a.collegato ? 'su' : 'giu'}"><span class="pallino" aria-hidden="true"></span><b>${testo(a.soprannome)}</b><small>${a.collegato ? 'collegato' : 'non collegato'}${a.proprietario ? ' · proprietario' : ''}</small>
          ${
            mio.io.proprietario
              ? conferma === a.id
                ? `${tasto(`via:${a.id}`, 'Sì, rimuovi', 'pericolo')}${tasto('no', 'Annulla')}`
                : tasto(`rimuovi:${a.id}`, 'Rimuovi')
              : ''
          }</li>`,
        )
        .join('') || `<li>Ancora nessun amico.${mio.io.proprietario ? ' Crea un invito qui sotto.' : ''}</li>`;
  }

  function collegato() {
    const { io } = S.conto()!;
    dentro.innerHTML = `<h2>Amici</h2>
      <p>Sei <b>${testo(io.soprannome)}</b>${io.proprietario ? ' (proprietario)' : ''}.</p>
      <ul class="lista-amici"></ul>
      <p class="esito" role="status"></p>
      ${
        io.proprietario
          ? `<h3>Inviti</h3><p>Ogni invito fa entrare una persona e scade dopo 14 giorni.</p>
             <div class="fila-amici">${tasto('invito', 'Crea un invito', 'grande-tocco')}</div>
             <div class="invito-nuovo"></div><ul class="lista-inviti"></ul>`
          : ''
      }
      <h3>Il tuo profilo</h3>
      <div class="fila-amici">${tasto('codice', 'Nuovo codice di recupero')}</div>`;
    elencoAmici();
  }

  async function aggiorna() {
    const dati = await S.elenco();
    if (chiusa || daSegnare) return;
    amici = dati.amici;
    elencoAmici();
    if (dati.io.proprietario) await aggiornaInviti();
  }
  async function aggiornaInviti() {
    const { inviti } = await S.inviti();
    const lista = q('.lista-inviti');
    if (chiusa || !lista) return;
    lista.innerHTML = inviti
      .map((i) => `<li><span>In attesa, scade il ${new Date(i.scade).toLocaleDateString('it-IT', { day: 'numeric', month: 'long' })}</span>${tasto(`annulla:${i.id}`, 'Annulla')}</li>`)
      .join('');
  }

  function parti() {
    daSegnare = false;
    partitaInCorso(false);
    delete dentro.dataset.copia;
    if (!S.conto()) return accesso();
    collegato();
    void prova(aggiorna);
  }

  const messaggioInvito = (codice: string) => `Ti invito a giocare a ${NOME}: ${location.origin}${import.meta.env.BASE_URL} — poi Amici, «Ho un invito», codice ${codice}`;

  const suClic = (ev: Event) => {
    const b = (ev.target as Element).closest<HTMLButtonElement>('button[type=button]');
    if (!b || dentro.getAttribute('aria-busy')) return;
    if (b.dataset.vista) {
      vista = b.dataset.vista as typeof vista;
      return accesso();
    }
    const [azione, id = ''] = (b.dataset.az ?? '').split(':');
    if (azione === 'segnato') parti();
    else if (azione === 'copia') {
      navigator.clipboard
        ?.writeText(dentro.dataset.copia ?? '')
        .then(() => avvisa('Copiato.'))
        .catch(() => avvisa('Non riesco a copiare: scrivilo a mano.'));
    } else if (azione === 'rimuovi' || azione === 'no') {
      conferma = azione === 'no' ? null : id;
      elencoAmici();
    } else if (azione === 'via')
      void prova(async () => {
        await S.rimuovi(id);
        conferma = null;
        await aggiorna();
      });
    else if (azione === 'invito')
      void prova(async () => {
        const nuovo = await S.creaInvito();
        dentro.dataset.copia = messaggioInvito(nuovo.invito);
        q('.invito-nuovo')!.innerHTML = `<p class="codice">${testo(nuovo.invito)}</p><p>Mandalo al tuo amico: lo vedi solo adesso.</p>
          <div class="fila-amici">${tasto('copia', 'Copia il messaggio', 'grande-tocco')}${'share' in navigator ? tasto('condividi', 'Condividi', 'grande-tocco') : ''}</div>`;
        await aggiornaInviti();
      });
    else if (azione === 'condividi') navigator.share({ text: dentro.dataset.copia ?? '' }).catch(() => {});
    else if (azione === 'annulla')
      void prova(async () => {
        await S.annullaInvito(id);
        q('.invito-nuovo')!.innerHTML = '';
        await aggiornaInviti();
      });
    else if (azione === 'codice') void prova(async () => mostraCodice((await S.codiceNuovo()).codice, true));
  };

  const suInvio = (ev: Event) => {
    ev.preventDefault();
    const modulo = ev.target as HTMLFormElement;
    if (dentro.getAttribute('aria-busy')) return;
    const v = (nome: string) => String(new FormData(modulo).get(nome) ?? '').trim();
    void prova(async () => {
      const quale = modulo.dataset.modulo;
      const { accesso: a, ricordato } =
        quale === 'invito' ? await S.entra(v('invito'), v('soprannome')) : quale === 'recupero' ? await S.recupera(v('codice')) : await S.proprietario(v('chiave'), v('soprannome'));
      mostraCodice(a.codice, ricordato);
    });
  };

  // Rimosso mentre la finestra è aperta: si torna all'ingresso.
  const smettiCambio = S.alCambio(() => {
    if (!S.conto() && !daSegnare && q('.lista-amici')) {
      amici = null;
      accesso();
      avvisa('Questo dispositivo non è più collegato.');
    }
  });
  dentro.addEventListener('click', suClic);
  dentro.addEventListener('submit', suInvio);
  const smettiAscolto = ascoltaAmici((nuovi) => {
    amici = nuovi;
    if (!daSegnare) elencoAmici();
  });
  // Chi sparisce senza salutare non avvisa: ogni tanto la lista si ricontrolla.
  const giro = window.setInterval(() => {
    if (S.conto() && !daSegnare && document.visibilityState === 'visible') aggiorna().catch(() => {});
  }, RINFRESCO);
  parti();

  return () => {
    chiusa = true;
    clearInterval(giro);
    smettiAscolto();
    smettiCambio();
    dentro.removeEventListener('click', suClic);
    dentro.removeEventListener('submit', suInvio);
    if (daSegnare) partitaInCorso(false);
  };
}
