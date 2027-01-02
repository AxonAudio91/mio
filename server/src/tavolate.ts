// Le stanze aperte: le salva, ascolta i comandi dei giocatori, mette la sveglia e manda a
// ciascuno solo ciò che può vedere. Le regole della stanza stanno in stanza.ts.
import { DIFFICOLTA, type Difficolta, type Evento } from '../../src/motore/indice';
import { type Avviso, type Comando } from '../../src/online/protocollo';
import { idNuovo } from './codici';
import * as S from './stanza';

/** Quante stanze insieme: molto più di quante ne servano a 50 persone. */
export const MAX_STANZE = 20;

/** Ciò che le tavolate chiedono al registro: chi c'è e come parlargli. */
export interface Fili {
  ora(): number;
  /** Il soprannome, o null se il giocatore non c'è più. */
  nome(id: string): string | null;
  /** Chi ha il gioco aperto in questo momento. */
  collegato(id: string): boolean;
  /** Chi sta guardando questa stanza. */
  presenti(stanza: string): Set<string>;
  /** A tutti i collegamenti del giocatore; con `stanza`, solo a quelli che la stanno guardando. */
  manda(id: string, avviso: Avviso, stanza?: string): void;
  /** Quando svegliarsi; null se non serve. */
  sveglia(quando: number | null): void;
  seme(): number;
}

type Collegamento = {
  /** La stanza che questo collegamento sta guardando. */
  dentro?: string | undefined;
  guarda(stanza: string | undefined): void;
  rispondi(avviso: Avviso): void;
};

export class Tavolate {
  constructor(
    private sql: SqlStorage,
    private versione: string,
    private fili: Fili,
  ) {
    sql.exec('CREATE TABLE IF NOT EXISTS stanze (id TEXT PRIMARY KEY, dati TEXT NOT NULL)');
  }

  private tutte(): S.Stanza[] {
    return this.sql
      .exec<{ id: string; dati: string }>('SELECT id, dati FROM stanze')
      .toArray()
      .flatMap((r) => {
        const s = JSON.parse(r.dati) as S.Stanza;
        if (s.formato === S.FORMATO_STANZA) return [s];
        this.sql.exec('DELETE FROM stanze WHERE id = ?', r.id);
        return [];
      });
  }
  private trova(id: string): S.Stanza | null {
    return this.tutte().find((s) => s.id === id) ?? null;
  }
  private diChi(id: string): S.Stanza | null {
    return this.tutte().find((s) => S.postoDi(s, id) >= 0) ?? null;
  }
  private salva(s: S.Stanza): void {
    this.sql.exec('INSERT INTO stanze (id, dati) VALUES (?, ?) ON CONFLICT(id) DO UPDATE SET dati = excluded.dati', s.id, JSON.stringify(s));
  }
  private elimina(s: S.Stanza): void {
    this.sql.exec('DELETE FROM stanze WHERE id = ?', s.id);
    for (const id of [...s.persone.map((p) => p.id), ...s.invitati]) {
      this.fili.manda(id, { tipo: 'chiusa' }, s.id);
      this.riepilogo(id);
    }
  }

  /** La mia stanza e gli inviti che ho: serve alla pagina iniziale. */
  riepilogo(id: string): void {
    const tutte = this.tutte();
    const mia = tutte.find((s) => S.postoDi(s, id) >= 0);
    this.fili.manda(id, {
      tipo: 'stanze',
      mia: mia ? S.miaStanza(mia) : null,
      inviti: tutte
        .filter((s) => s.fase === 'attesa' && s.invitati.includes(id))
        .map((s) => ({ stanza: s.id, da: s.persone.find((p) => p.id === s.capo)?.nome ?? '' })),
    });
  }

  /** Manda la situazione della stanza a chi la sta guardando. */
  private mostra(s: S.Stanza, eventi: Evento[] = [], risposta?: { id: string; n: number }): void {
    const presenti = this.fili.presenti(s.id);
    const ora = this.fili.ora();
    for (const p of s.persone) {
      if (!presenti.has(p.id)) continue;
      let avviso: Avviso;
      if (s.fase === 'attesa') avviso = { tipo: 'attesa', attesa: S.perAttesa(s, presenti) };
      else if (s.fase === 'eroi') avviso = { tipo: 'eroi', scelta: S.perEroi(s, p.id, ora) };
      else {
        const tavolo = S.perTavolo(s, p.id, presenti, ora, eventi);
        avviso = { tipo: 'tavolo', tavolo: risposta?.id === p.id ? { ...tavolo, n: risposta.n } : tavolo };
      }
      this.fili.manda(p.id, avviso, s.id);
    }
  }

  /** Fa avanzare il tempo di una stanza e la salva. */
  private avanti(s: S.Stanza, eventi: Evento[] = []): Evento[] {
    const fase = s.fase;
    eventi.push(...S.avanza(s, this.fili.presenti(s.id), this.fili.ora()));
    this.salva(s);
    if (s.fase !== fase) for (const p of s.persone) this.riepilogo(p.id);
    return eventi;
  }

  private cambiata(s: S.Stanza, eventi: Evento[] = [], risposta?: { id: string; n: number }): void {
    this.mostra(s, this.avanti(s, eventi), risposta);
    this.programma();
  }

  programma(): void {
    const ora = this.fili.ora();
    const quando = this.tutte().map((s) => Math.min(S.prossimaSveglia(s, ora), this.fineMassima(s)));
    this.fili.sveglia(quando.length ? Math.max(ora + 50, Math.min(...quando)) : null);
  }

  private fineMassima(s: S.Stanza): number {
    return s.iniziata ? s.iniziata + S.DURATA_MASSIMA : Infinity;
  }

  suonata(): void {
    const ora = this.fili.ora();
    for (const s of this.tutte()) {
      const scaduta = (s.fase === 'attesa' || s.fase === 'finita') && ora >= s.scadenza;
      if (scaduta || ora >= this.fineMassima(s)) {
        this.elimina(s);
        continue;
      }
      if (ora < S.prossimaSveglia(s, ora) && !s.gara?.sparitoAlle.some((a) => a !== null && ora >= a + S.PAZIENZA)) continue;
      const prima = JSON.stringify([s.fase, s.conto, s.gara?.partita.turno]);
      const eventi = this.avanti(s);
      if (JSON.stringify([s.fase, s.conto, s.gara?.partita.turno]) !== prima) this.mostra(s, eventi);
    }
    this.programma();
  }

  /** Un giocatore si è collegato, scollegato, o ha smesso di guardare. */
  mosso(id: string): void {
    const s = this.diChi(id);
    if (!s) return;
    const eventi = this.avanti(s);
    this.mostra(s, eventi);
    this.programma();
  }

  /** Un giocatore è stato rimosso dal proprietario. */
  rimosso(id: string): void {
    for (const s of this.tutte()) {
      if (s.fase === 'attesa') {
        S.lasciaAttesa(s, id);
        if (!s.persone.length) this.elimina(s);
        else this.cambiata(s);
      } else if (S.postoDi(s, id) >= 0) this.cambiata(s);
    }
  }

  /** Falso se il messaggio non è nemmeno un comando: il collegamento va chiuso. */
  comando(id: string, testo: string, c: Collegamento): boolean {
    let m: Comando;
    try {
      m = JSON.parse(testo) as Comando;
      if (!m || typeof m !== 'object' || typeof m.tipo !== 'string') return false;
    } catch {
      return false;
    }
    this.esegui(id, m, c);
    return true;
  }

  private esegui(id: string, m: Comando, c: Collegamento): void {
    const no = (messaggio: string, n?: number, motivo: 'versione' | 'altro' = 'altro') => c.rispondi({ tipo: 'no', motivo, messaggio, ...(n === undefined ? {} : { n }) });
    const ora = this.fili.ora();
    if ('versione' in m && m.versione !== this.versione) return no('Il gioco è stato aggiornato: chiudilo e riaprilo.', undefined, 'versione');

    switch (m.tipo) {
      case 'crea': {
        const nome = this.fili.nome(id);
        if (!nome) return;
        if (!DIFFICOLTA.includes(m.difficolta as Difficolta)) return no('Difficoltà sconosciuta.');
        if (!this.libera(id)) return no('Hai già una partita in corso: rientra, oppure arrenditi.');
        if (this.tutte().length >= MAX_STANZE) return no('Ci sono troppe stanze aperte. Riprova più tardi.');
        const s = S.nuovaStanza(idNuovo(), { id, nome }, m.difficolta, ora);
        c.guarda(s.id);
        this.salva(s);
        this.riepilogo(id);
        return this.cambiata(s);
      }
      case 'entra': {
        const nome = this.fili.nome(id);
        const s = this.trova(String(m.stanza));
        if (!nome || !s) return no('Questo invito non vale più.');
        if (this.diChi(id)?.id !== s.id && !this.libera(id)) return no('Hai già una partita in corso: rientra, oppure arrenditi.');
        const errore = S.entra(s, { id, nome }, ora);
        if (errore) return no(errore);
        c.guarda(s.id);
        this.salva(s);
        this.riepilogo(id);
        return this.cambiata(s);
      }
      case 'rifiuta': {
        const s = this.trova(String(m.stanza));
        if (s?.invitati.includes(id)) {
          S.lasciaAttesa(s, id);
          this.salva(s);
          this.mostra(s);
        }
        return this.riepilogo(id);
      }
      case 'dentro': {
        const s = this.diChi(id);
        if (!s) {
          c.rispondi({ tipo: 'chiusa' });
          return this.riepilogo(id);
        }
        const prima = c.dentro;
        c.guarda(s.id);
        const eventi = this.avanti(s);
        if (s.fase === 'gioco' || s.fase === 'finita') {
          // A chi rientra la situazione intera; agli altri solo che è tornato.
          c.rispondi({ tipo: 'tavolo', tavolo: { ...S.perTavolo(s, id, this.fili.presenti(s.id), ora), intero: true } });
          if (prima !== s.id) this.aggiorna(s, id, eventi);
          return this.programma();
        }
        this.mostra(s, eventi);
        return this.programma();
      }
    }

    const s = this.diChi(id);
    switch (m.tipo) {
      case 'fuori':
      case 'esci': {
        c.guarda(undefined);
        if (!s) return this.riepilogo(id);
        // Prima dell'inizio si lascia il posto; a partita finita la stanza non serve più a chi esce.
        if (m.tipo === 'esci' && s.fase === 'attesa') {
          S.lasciaAttesa(s, id);
          if (!s.persone.length) this.elimina(s);
          else this.cambiata(s);
        } else if (s.fase === 'finita') {
          s.persone = s.persone.map((p) => (p.id === id ? { ...p, id: '' } : p));
          if (s.persone.every((p) => !p.id)) this.elimina(s);
          else this.salva(s);
        } else this.cambiata(s);
        return this.riepilogo(id);
      }
    }
    if (!s) return no('La stanza non c’è più.', m.tipo === 'mossa' ? m.n : undefined);
    switch (m.tipo) {
      case 'invita': {
        const chi = String(m.id);
        if (!this.fili.nome(chi) || !this.fili.collegato(chi)) return no('Non è collegato in questo momento.');
        const occupato = this.diChi(chi);
        if (occupato && occupato.id !== s.id && occupato.fase !== 'finita') return no('È già in un’altra partita.');
        const errore = S.invita(s, id, chi, ora);
        if (errore) return no(errore);
        this.salva(s);
        this.riepilogo(chi);
        this.mostra(s);
        return this.programma();
      }
      case 'inizia': {
        const invitati = [...s.invitati];
        const errore = S.inizia(s, id, this.fili.seme(), ora);
        if (errore) return no(errore);
        for (const chi of invitati) this.riepilogo(chi);
        for (const p of s.persone) this.riepilogo(p.id);
        return this.cambiata(s);
      }
      case 'eroe': {
        const errore = S.scegliEroe(s, id, String(m.eroe));
        if (errore) return no(errore);
        return this.cambiata(s);
      }
      case 'mossa': {
        const n = Number(m.n);
        const esito = S.mossa(s, id, Number(m.turno), m.mossa, this.fili.presenti(s.id), ora);
        if ('errore' in esito) return no(esito.errore, n);
        this.salva(s);
        if (s.fase === 'finita') for (const p of s.persone) this.riepilogo(p.id);
        this.mostra(s, esito.eventi, { id, n });
        return this.programma();
      }
      case 'visto': {
        const conto = s.conto;
        const turno = s.gara?.partita.turno;
        const eventi = S.visto(s, id, Number(m.turno), this.fili.presenti(s.id), ora);
        if (conto === s.conto && turno === s.gara?.partita.turno) return this.salva(s);
        this.salva(s);
        this.mostra(s, eventi);
        return this.programma();
      }
      case 'resa': {
        const eventi = S.resa(s, id, this.fili.presenti(s.id), ora);
        if (!eventi.length) return;
        this.salva(s);
        if (s.fase === 'finita') for (const p of s.persone) this.riepilogo(p.id);
        this.mostra(s, eventi);
        return this.programma();
      }
      default:
        return no('Comando sconosciuto.');
    }
  }

  /** Vero se il giocatore può entrare in un'altra stanza; lascia quella in attesa o finita. */
  private libera(id: string): boolean {
    const s = this.diChi(id);
    if (!s) return true;
    if (s.fase === 'attesa') {
      S.lasciaAttesa(s, id);
      if (!s.persone.length) this.elimina(s);
      else this.cambiata(s);
      return true;
    }
    const i = S.postoDi(s, id);
    if (s.fase !== 'finita' && (s.fase !== 'gioco' || s.gara!.partita.giocatori[i]!.vivo)) return false;
    // Partita finita, o eliminato: il suo posto resta ma non è più «suo».
    s.persone[i] = { ...s.persone[i]!, id: '' };
    if (s.persone.every((p) => !p.id)) this.elimina(s);
    else this.salva(s);
    return true;
  }

  /** Avvisa gli altri (non chi è appena rientrato, che ha già la situazione intera). */
  private aggiorna(s: S.Stanza, tranne: string, eventi: Evento[]): void {
    const presenti = this.fili.presenti(s.id);
    const ora = this.fili.ora();
    for (const p of s.persone)
      if (p.id !== tranne && presenti.has(p.id)) this.fili.manda(p.id, { tipo: 'tavolo', tavolo: S.perTavolo(s, p.id, presenti, ora, eventi) }, s.id);
  }
}
