// Lancia strumenti/bilanciamento.ts su tutti i processori e stampa le tabelle.
// Uso: npm run bilancia -- [partite] [--prova=a,b] [--solo=normale] [--bravura=normale] [--json=file]
// Altre prove con --solo: libera, facile-normale, normale-difficile, facile-difficile, contro-facile, contro-normale, contro-difficile.
import { writeFileSync } from 'node:fs';
import { availableParallelism } from 'node:os';
import { isMainThread, parentPort, Worker, workerData } from 'node:worker_threads';
import { runnerImport } from 'vite';

const carica = async () => (await runnerImport(new URL('./bilanciamento.ts', import.meta.url).pathname)).module;

if (!isMainThread) {
  const { simula } = await carica();
  parentPort.postMessage(simula(workerData.prova, workerData.da, workerData.quante, workerData.varianti, workerData.bravura));
} else {
  const opzione = (nome) => process.argv.find((a) => a.startsWith(`--${nome}=`))?.split('=')[1];
  const totale = Number(process.argv.slice(2).find((a) => !a.startsWith('--')) ?? 10000);
  const varianti = opzione('prova')?.split(',') ?? [];
  const tutti = {};
  const n = availableParallelism();
  const somma = (a, b) => {
    if (typeof a === 'number') return a + b;
    if (Array.isArray(a)) return [...a, ...b];
    for (const k in b) a[k] = k in a ? somma(a[k], b[k]) : b[k];
    return a;
  };
  const lancia = async (prova, primoSeme) => {
    const quante = Math.ceil(totale / n);
    const parti = await Promise.all(
      Array.from({ length: n }, (_, i) =>
        new Promise((bene, male) => {
          const w = new Worker(new URL(import.meta.url), { workerData: { prova, da: primoSeme + i * quante, quante, varianti, bravura: opzione('bravura') } });
          w.on('message', bene).on('error', male);
        }),
      ),
    );
    return parti.reduce(somma);
  };
  const riga = ([nome, s]) =>
    `${nome.padEnd(28)} volte ${String(s.volte).padStart(6)}  posto medio ${(s.posti / s.volte).toFixed(2)}  vinte ${((100 * s.vinte) / s.volte).toFixed(1)}%` +
    (s.giocate ? `  giocata ${((100 * s.giocate) / s.volte).toFixed(0)}%` : '');
  const tabella = (t) => Object.entries(t).sort((a, b) => a[1].posti / a[1].volte - b[1].posti / b[1].volte).map(riga).join('\n');

  const PROVE = { normale: 1_000_000, carte: 2_000_000, libera: 3_000_000, 'facile-normale': 4_000_000, 'normale-difficile': 5_000_000, 'facile-difficile': 6_000_000, 'contro-facile': 7_000_000, 'contro-normale': 8_000_000, 'contro-difficile': 9_000_000 };
  for (const prova of opzione('solo')?.split(',') ?? ['normale', 'carte']) {
    const primoSeme = PROVE[prova];
    if (primoSeme === undefined) throw new Error(`Prova sconosciuta: ${prova}`);
    const c = await lancia(prova, primoSeme);
    tutti[prova] = c;
    console.log(`\n=== ${prova}: ${c.partite} partite, ${c.errori.length} errori ===`);
    c.errori.slice(0, 5).forEach((e) => console.log(e));
    console.log(`turni medi ${(c.turni / c.partite).toFixed(1)}, fino al limite ${c.alLimite}, pareggi ${((100 * c.pareggi) / c.scontri).toFixed(1)}%, catene interrotte ${c.catene}`);
    if (prova.includes('-')) {
      console.log('\nBravura\n' + tabella(c.bravure));
      continue;
    }
    console.log('\nEroi\n' + tabella(c.eroi));
    console.log('\nFazione preferita dal bot\n' + tabella(c.fazioni));
    if (prova === 'carte') {
      const { CARTE } = (await runnerImport(new URL('../src/dati/carte.ts', import.meta.url).pathname)).module;
      for (let liv = 1; liv <= 6; liv++) {
        const nomi = CARTE.creature.filter((x) => x.livello === liv).map((x) => x.nome);
        const t = Object.fromEntries(Object.entries(c.carte).filter(([k]) => nomi.includes(k)));
        const media = Object.values(t).reduce((a, s) => a + s.posti / s.volte, 0) / nomi.length;
        console.log(`\nCarte di livello ${liv} (media ${media.toFixed(2)})\n` + tabella(t));
      }
    }
  }
  if (opzione('json')) writeFileSync(opzione('json'), JSON.stringify(tutti));
}
