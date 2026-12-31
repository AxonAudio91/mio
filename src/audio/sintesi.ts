// I suoni delle singole carte sono calcolati qui, campione per campione: sono originali e non
// pesano nulla da scaricare. Funzioni pure: stessa ricetta, stesso suono.

export const FREQUENZA = 22050;

/** Uno strato di un suono: cosa suona, quando parte (secondi) e quanto forte. */
export type Strato =
  | ['campana' | 'corda' | 'fiato' | 'corno' | 'metallo', number, number, number, number] // quando, nota MIDI, durata, forza
  | ['botto', number, number, number, number] // quando, Hz, durata, forza
  | ['legno' | 'vetro', number, number, number] // quando, Hz, forza
  | ['soffio', number, number, number, number, number] // quando, da Hz, a Hz, durata, forza
  /** Un verso: da Hz, a Hz, durata, forza, «bocca» (Hz della vocale) e tremolio (Hz). */
  | ['verso', number, number, number, number, number, number, number]
  | ['bolle' | 'monete' | 'scrocchi', number, number, number, number]; // quando, quante, durata, forza

export type Ricetta = readonly Strato[];

const nota = (n: number) => 440 * 2 ** ((n - 69) / 12);

function dado(seme: number): () => number {
  let s = seme >>> 0 || 1;
  return () => {
    s ^= s << 13;
    s ^= s >>> 17;
    s ^= s << 5;
    return ((s >>> 0) / 4294967295) * 2 - 1;
  };
}

/** Passabanda (o passabasso/alto) del secondo ordine, con la frequenza che può scorrere. */
function filtro(tipo: 'banda' | 'basso' | 'alto', q: number) {
  let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
  return (x: number, hz: number): number => {
    const w = (2 * Math.PI * Math.min(hz, FREQUENZA * 0.45)) / FREQUENZA;
    const c = Math.cos(w);
    const a = Math.sin(w) / (2 * q);
    let b0: number, b1: number, b2: number;
    if (tipo === 'banda') [b0, b1, b2] = [a, 0, -a];
    else if (tipo === 'basso') [b0, b1, b2] = [(1 - c) / 2, 1 - c, (1 - c) / 2];
    else [b0, b1, b2] = [(1 + c) / 2, -(1 + c), (1 + c) / 2];
    const y = (b0 * x + b1 * x1 + b2 * x2 + 2 * c * y1 - (1 - a) * y2) / (1 + a);
    x2 = x1;
    x1 = x;
    y2 = y1;
    y1 = y;
    return y;
  };
}

const SECONDI_MASSIMI = 2;

/** Somma lo strato nel nastro. */
function suonaStrato(nastro: Float32Array, s: Strato, caso: () => number): void {
  const inizio = Math.round(s[1] * FREQUENZA);
  const scrivi = (durata: number, forza: number, onda: (t: number, i: number) => number) => {
    const n = Math.min(Math.round(durata * FREQUENZA), nastro.length - inizio);
    const pezzo = new Float32Array(Math.max(0, n));
    let picco = 1e-6;
    for (let i = 0; i < n; i++) {
      pezzo[i] = onda(i / FREQUENZA, i);
      picco = Math.max(picco, Math.abs(pezzo[i]!));
    }
    // Ogni strato pesa quanto dice la sua forza, qualunque sia lo strumento.
    for (let i = 0; i < n; i++) {
      const sfuma = Math.min(1, i / 60, (n - i) / 200);
      nastro[inizio + i]! += (pezzo[i]! / picco) * forza * sfuma;
    }
  };
  const giro = 2 * Math.PI;
  switch (s[0]) {
    case 'campana': {
      const [, , m, d, f] = s;
      const hz = nota(m);
      scrivi(d, f, (t) => Math.sin(giro * hz * t) * Math.exp((-t * 4) / d) + 0.42 * Math.sin(giro * hz * 2.76 * t) * Math.exp((-t * 8) / d) + 0.2 * Math.sin(giro * hz * 2 * t) * Math.exp((-t * 6) / d));
      break;
    }
    case 'metallo': {
      const [, , m, d, f] = s;
      const hz = nota(m);
      const parti = [1, 1.47, 2.09, 2.56, 3.91];
      scrivi(d, f, (t) => parti.reduce((v, k, j) => v + Math.sin(giro * hz * k * t + j) * Math.exp((-t * (4 + j * 2)) / d), 0) + 0.8 * caso() * Math.exp(-t * 180));
      break;
    }
    case 'corda': {
      const [, , m, d, f] = s;
      const periodo = Math.max(2, Math.round(FREQUENZA / nota(m)));
      const anello = Float32Array.from({ length: periodo }, () => caso());
      scrivi(d, f, (_t, i) => {
        const k = i % periodo;
        const v = anello[k]!;
        anello[k] = 0.498 * (v + anello[(k + 1) % periodo]!);
        return v;
      });
      break;
    }
    case 'fiato': {
      const [, , m, d, f] = s;
      const hz = nota(m);
      scrivi(d, f, (t) => {
        const fase = giro * hz * t + 0.25 * Math.sin(giro * 5 * t);
        return (Math.sin(fase) + 0.18 * Math.sin(2 * fase) + 0.05 * caso()) * Math.min(1, t / 0.05) * Math.min(1, (d - t) / (d * 0.3));
      });
      break;
    }
    case 'corno': {
      const [, , m, d, f] = s;
      const hz = nota(m);
      const basso = filtro('basso', 0.8);
      scrivi(d, f, (t) => {
        const fase = giro * hz * t - 0.6 * Math.exp(-t * 18);
        let v = 0;
        for (let k = 1; k <= 8; k++) v += Math.sin(k * fase) / k;
        return basso(v, 1600) * Math.min(1, t / 0.05) * Math.min(1, (d - t) / (d * 0.35));
      });
      break;
    }
    case 'botto': {
      const [, , hz, d, f] = s;
      let fase = 0;
      const mazza = filtro('basso', 0.7);
      scrivi(d, f, (t) => {
        fase += (giro * hz * (1 + 0.9 * Math.exp(-t * 28))) / FREQUENZA;
        return Math.sin(fase) * Math.exp((-t * 4) / d) + 1.6 * mazza(caso(), 900) * Math.exp(-t * 55);
      });
      break;
    }
    case 'legno': {
      const [, , hz, f] = s;
      scrivi(0.11, f, (t) => (Math.sin(giro * hz * t) + 0.4 * Math.sin(giro * hz * 2.4 * t) + 0.35 * caso() * Math.exp(-t * 120)) * Math.exp(-t * 55));
      break;
    }
    case 'vetro': {
      const [, , hz, f] = s;
      scrivi(0.35, f, (t) => Math.sin(giro * hz * t) * Math.exp(-t * 16) + 0.6 * Math.sin(giro * hz * 1.53 * t) * Math.exp(-t * 22) + 0.9 * caso() * Math.exp(-t * 90));
      break;
    }
    case 'soffio': {
      const [, , da, a, d, f] = s;
      const banda = filtro('banda', 1.6);
      scrivi(d, f, (t) => banda(caso(), da * (a / da) ** (t / d)) * Math.sin((Math.PI * t) / d) ** 2);
      break;
    }
    case 'verso': {
      const [, , da, a, d, f, bocca, tremolio] = s;
      let fase = 0;
      const gola = filtro('banda', 3.5);
      scrivi(d, f, (t) => {
        const hz = da * (a / da) ** (t / d);
        fase += (giro * hz) / FREQUENZA;
        let v = 0;
        for (let k = 1; k <= 14 && k * hz < FREQUENZA * 0.45; k++) v += Math.sin(k * fase) / k ** 0.8;
        const trema = tremolio ? 0.55 + 0.45 * Math.sin(giro * tremolio * t) : 1;
        return (gola(v, bocca) * 2.2 + v * 0.18) * trema * Math.sin(Math.PI * (t / d) ** 0.7) ** 0.8;
      });
      break;
    }
    case 'bolle':
    case 'monete':
    case 'scrocchi': {
      const [tipo, , quante, d, f] = s;
      for (let k = 0; k < quante; k++) {
        const quando = s[1] + (d * (k + 0.5 * Math.abs(caso()))) / quante;
        if (tipo === 'bolle') {
          const hz = 320 + 500 * Math.abs(caso());
          suonaStrato(nastro, ['verso', quando, hz, hz * 2.1, 0.07, f * 0.8, hz * 1.6, 0], caso);
        } else if (tipo === 'monete') suonaStrato(nastro, ['metallo', quando, 94 + Math.round(4 * caso()), 0.14, f * 0.75], caso);
        else suonaStrato(nastro, ['legno', quando, 900 + 1500 * Math.abs(caso()), f * 0.7], caso);
      }
      break;
    }
  }
}

function lunghezza(s: Strato): number {
  switch (s[0]) {
    case 'legno':
      return s[1] + 0.11;
    case 'vetro':
      return s[1] + 0.35;
    case 'soffio':
    case 'verso':
      return s[1] + s[4];
    case 'bolle':
    case 'monete':
    case 'scrocchi':
      return s[1] + s[3] + 0.16;
    default:
      return s[1] + s[3];
  }
}

/** Il suono finito, con il picco a 0,8. */
export function sintetizza(ricetta: Ricetta, seme = 7): Float32Array {
  const secondi = Math.min(SECONDI_MASSIMI, Math.max(...ricetta.map(lunghezza)));
  const nastro = new Float32Array(Math.ceil(secondi * FREQUENZA));
  const caso = dado(seme);
  for (const s of ricetta) suonaStrato(nastro, s, caso);
  let picco = 1e-6;
  for (const v of nastro) picco = Math.max(picco, Math.abs(v));
  for (let i = 0; i < nastro.length; i++) nastro[i] = (nastro[i]! / picco) * 0.8;
  return nastro;
}
