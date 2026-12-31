// L'avversario facile: gioca come chi ha appena imparato. Compra d'istinto, sale tardi,
// non cerca combinazioni, non ordina la squadra e spesso si dimentica del potere.
import { MAGIE } from '../carte';
import * as R from '../regole';
import type { Mossa } from '../tipi';
import type { Vista } from '../vista';
import { dado, migliore, scelte, stampata, type Carattere } from './comune';

export function mossaFacile(v: Vista, mosse: Mossa[], car: Carattere): Mossa {
  const g = v.io;
  const di = scelte(mosse);
  const aCaso = <T>(lista: T[], etichetta: string): T | undefined => lista[Math.floor(dado(v, car, etichetta) * lista.length)];
  const numeri = (c: { attacco: number; salute: number }) => c.attacco + c.salute;

  if (g.scelta) return aCaso(di('scegli'), 'premio' + g.mano.length)!;

  // Gioca le creature, sempre in fondo alla fila.
  const gioca = di('gioca').find((m) => m.posto === g.campo.length);
  if (gioca) return gioca;

  // Lancia le magie sulla prima creatura che gli capita.
  const lancio = aCaso(di('lancia'), 'magia' + g.mano.length);
  if (lancio) return lancio;

  // Sale di livello tardi.
  const sali = di('potenzia')[0];
  const obiettivo = v.turno >= 13 ? 4 : v.turno >= 8 ? 3 : v.turno >= 4 ? 2 : 1;
  if (sali && g.livello < obiettivo && dado(v, car, 'sali') < 0.6) return sali;

  // Il potere, quando se ne ricorda.
  const potere = di('potere');
  if (potere.length && dado(v, car, 'potere') < 0.25) return aCaso(potere, 'bersaglio')!;

  // Compra d'istinto: a volte la più grossa, a volte la prima che vede.
  const compra = di('compra');
  if (compra.length && g.campo.length < R.MAX_CAMPO) {
    const passo = 'compra' + g.mano.length + g.campo.length + g.monete;
    return dado(v, car, passo) < 0.4 ? migliore(compra, (m) => numeri(stampata(g.taverna[m.posto]!)))! : aCaso(compra, passo + 'quale')!;
  }
  // A campo pieno ogni tanto cambia la più debole con una più grossa.
  if (g.campo.length >= R.MAX_CAMPO && g.monete >= R.COSTO_CREATURA - R.VENDITA && dado(v, car, 'cambia') < 0.4) {
    const debole = migliore(di('vendi'), (m) => -numeri(g.campo[m.posto]!))!;
    const grossa = Math.max(0, ...g.taverna.map((n) => (n ? numeri(stampata(n)) : 0)));
    if (grossa > numeri(g.campo[debole.posto]!) + 3) return debole;
  }
  const magia = di('compraMagia')[0];
  if (magia && g.campo.length >= 2 && g.mano.length < 3 && g.magia && MAGIE.get(g.magia)!.costo <= g.monete && dado(v, car, 'compraMagia') < 0.3)
    return magia;
  if (g.monete >= R.COSTO_RICAMBIO + R.COSTO_CREATURA && di('ricambia')[0] && dado(v, car, 'ricambia' + g.monete) < 0.35)
    return { tipo: 'ricambia' };
  return { tipo: 'finito' };
}
