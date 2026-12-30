import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { NOME } from '../src/nome';

const file = (cartella: string): string[] =>
  readdirSync(cartella, { withFileTypes: true }).flatMap((v) =>
    v.isDirectory() ? file(join(cartella, v.name)) : [join(cartella, v.name)],
  );

describe('nome del gioco', () => {
  it('non è scritto a mano in nessun altro punto del codice', () => {
    const codice = [...file('src').filter((f) => /\.(ts|css)$/.test(f)), 'index.html', 'vite.config.ts'];
    expect(codice.filter((f) => readFileSync(f, 'utf8').includes(NOME))).toEqual([]);
  });
});
