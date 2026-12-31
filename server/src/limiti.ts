// Freno agli abusi. I conteggi stanno solo in memoria: nessun indirizzo viene scritto su disco.

export class Limite {
  private conti = new Map<string, { da: number; n: number }>();

  constructor(
    private quanti: number,
    private finestra: number,
  ) {}

  /** Conta un tentativo; falso se in questa finestra sono già troppi. */
  passa(chi: string, ora = Date.now()): boolean {
    if (this.conti.size > 5000) for (const [k, v] of this.conti) if (ora - v.da >= this.finestra) this.conti.delete(k);
    // Se restano tutti vivi, si riparte: la memoria non deve crescere senza fine.
    if (this.conti.size > 5000) this.conti.clear();
    let c = this.conti.get(chi);
    if (!c || ora - c.da >= this.finestra) this.conti.set(chi, (c = { da: ora, n: 0 }));
    return ++c.n <= this.quanti;
  }
}
