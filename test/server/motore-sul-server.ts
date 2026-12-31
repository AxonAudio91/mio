// Solo per le prove: una partita intera giocata dentro l'ambiente del server. Prepara il 9B.
import { CARTE } from '../../src/dati/carte';
import { arbitro, nuovoStato, type Stato } from '../../src/tavolo/arbitro';

export default {
  fetch(richiesta: Request): Response {
    const seme = Number(new URL(richiesta.url).searchParams.get('seme'));
    let stato: Stato = nuovoStato(CARTE.eroi[0]!.id, seme, 'normale');
    let mosse = 0;
    for (let giro = 0; giro < 200 && !stato.partita.finita; giro++) {
      // Come farà il server: lo stato si scrive e si rilegge tra una mossa e l'altra.
      stato = JSON.parse(JSON.stringify(stato)) as Stato;
      const posto = arbitro(stato);
      if (!stato.partita.giocatori[0]!.vivo) posto.prosegui();
      else {
        const da = posto.mosse();
        const mossa = da.find((m) => m.tipo === 'finito') ?? da.find((m) => m.tipo === 'scegli');
        if (!mossa) break;
        posto.muovi(mossa);
        mosse++;
      }
    }
    return Response.json({ finita: stato.partita.finita, turno: stato.partita.turno, mosse });
  },
};
