// Costruisce ../index.html. Serve solo a chi sviluppa: vedi proposte/LEGGIMI.md
// uso: node genera.mjs <cartella di lavoro> <cartella node_modules> <cartella game-icons>
import fs from 'fs'; import path from 'path'; import { execFileSync } from 'child_process';
import { creature, persone } from './soggetti.mjs'; import * as S from './stili.mjs'; import * as C from './cornici.mjs'; import * as L from './legni.mjs'; import { tavernaA, tavernaB, tavernaC } from './scene.mjs';
const [, , lav, nm, gi] = process.argv, qui = path.dirname(new URL(import.meta.url).pathname); fs.mkdirSync(lav, { recursive: true });
const jobs = [], add = (n, s, w, h, q = 82) => { fs.writeFileSync(`${lav}/${n}.svg`, s); jobs.push({ n, w, h, q }); };
const F = { a: S.dipinto, b: S.incisione, c: S.notturno }, Fo = { a: S.fondoA, b: S.fondoB, c: S.fondoC };
for (const t of 'abc') {
  Object.entries({ ...creature, ...persone }).forEach(([n, s], i) => { const c = n in creature, big = c || n === 'berta' || n === 'ottavia'; add(`${t}-${n}`, F[t](s, 240, 280, Fo[t](i)), big ? 480 : 180, big ? 560 : 210); });
  for (const [n, s] of Object.entries(C.cornici[t])) add(`${t}-f-${n}`, F[t](s, 240, 280, '', 1, true), 360, 420, 86);
  add(`${t}-f-ghiaccio`, F[t](C.ghiaccio, 240, 280, '', 1, true), 360, 420);
  for (const [n, s] of Object.entries(C.distintivi[t])) add(`${t}-d-${n}`, F[t](s, 80, 80, '', .45, true), 160, 160, 88);
  add(`${t}-gioca`, F[t](C.gioca[t], 240, 240, '', 1, true), 480, 480);
  C.carte[t].forEach((s, i) => add(`${t}-carta-${i}`, F[t](s, 420, 600, '', 1.5, true), 756, 1080, 84));
  add(`${t}-tavolo`, L.tavoli[t], 1600, 868, 78);
}
for (const t of 'ab') add(`${t}-legno`, L.campioni[t], 400, 120);
const R = S.rnd(5); let st = ''; for (let i = 0; i < 150; i++) st += `<circle cx="${R() * 1200}" cy="${R() * 420}" r="${.6 + R() * 2}" fill="#e6f1ff" opacity="${.3 + R() * .7}"/>`;
add('a-taverna', S.dipinto(tavernaA, 1200, 700, '<rect width="1200" height="700" fill="#5a2f14"/>', 1.8), 1440, 840);
add('b-taverna', S.incisione(tavernaB, 1200, 700, `<defs><pattern id="ds" width="46" height="46" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="46" height="46" fill="#dfae3a"/><path d="M0 0H46M0 0V46" stroke="#a8761c" stroke-width="2.5"/><circle cx="23" cy="23" r="4" fill="#a9362a"/></pattern></defs><rect width="1200" height="700" fill="url(#ds)"/>`, 1.5), 1440, 840);
add('c-taverna', S.notturno(tavernaC, 1200, 700, `<rect width="1200" height="700" fill="url(#cielo)"/>${st}<circle cx="930" cy="150" r="330" fill="url(#luna)" opacity=".8"/><circle cx="930" cy="150" r="82" fill="#e3f1ff"/><circle cx="905" cy="135" r="15" fill="#b6d2f2"/><circle cx="955" cy="172" r="20" fill="#b6d2f2"/>`, 1.6), 1440, 840);
fs.writeFileSync(`${lav}/lavori.json`, JSON.stringify(jobs));
if (!process.env.SALTA) execFileSync('python3', [`${qui}/immagini.py`, lav], { stdio: 'inherit' });
const uri = n => 'data:image/webp;base64,' + fs.readFileSync(`${lav}/${n}.webp`).toString('base64');
const ART = {}, css = {}; const VAR = { 'd-att': 'att', 'd-sal': 'sal', 'd-liv': 'liv', 'd-arm': 'arm', gioca: 'gio', tavolo: 'tav', legno: 'leg' };
for (const { n } of jobs) { const t = n[0], k = n.slice(2); if (VAR[k]) (css[t] ??= []).push(`--${VAR[k]}:url(${uri(n)})`); else ART[n] = uri(n); if (k === 'd-mon') css[t].push(`--mon:url(${uri(n)})`); }
css.b.push(`--leb:url(${uri('b-legnochiaro')})`);
const font = [['Bree Serif', 'bree-serif', 400], ['Ribeye', 'ribeye', 400], ['Almendra', 'almendra', 400], ['Almendra', 'almendra', 700], ['Uncial Antiqua', 'uncial-antiqua', 400], ['Philosopher', 'philosopher', 400], ['Philosopher', 'philosopher', 700], ['Metamorphous', 'metamorphous', 400]].map(([f, d, w]) => `@font-face{font-family:'${f}';font-weight:${w};src:url(data:font/woff2;base64,${fs.readFileSync(`${nm}/@fontsource/${d}/files/${d}-latin-${w}-normal.woff2`).toString('base64')}) format('woff2')}`).join('\n') + `\n/* solo le cifre: nella B l'1 di Almendra sembra una I */@font-face{font-family:'Cifre';font-weight:400 700;unicode-range:U+30-39;src:url(data:font/woff2;base64,${fs.readFileSync(`${nm}/@fontsource/grenze/files/grenze-latin-700-normal.woff2`).toString('base64')}) format('woff2')}`;
const ICO = JSON.parse(fs.readFileSync(`${qui}/icone.json`));
const sym = Object.entries(ICO).flatMap(([t, o]) => Object.entries(o).map(([k, f]) => { const s = fs.readFileSync(`${gi}/${f}.svg`, 'utf8'); const d = [...s.matchAll(/ d="([^"]+)"/g)].map(m => m[1]).filter(d => !/^M0 0h512v512H0z$/i.test(d)); return `<symbol id="i-${t}-${k}" viewBox="0 0 512 512">${d.map(x => `<path d="${x}"/>`).join('')}</symbol>`; })).join('');
let h = fs.readFileSync(`${qui}/pagina.html`, 'utf8');
const metti = (a, b) => { if (!h.includes(a)) throw a; h = h.replace(a, () => b); };
metti('/*CARATTERI*/', font); metti('/*IMMAGINI*/', Object.entries(css).map(([t, v]) => `[data-p=${t}]{${v.join(';')}}`).join('\n')); metti('<!--ICONE-->', sym); metti('/*ARTE*/{}', JSON.stringify(ART));
fs.writeFileSync(`${qui}/../index.html`, h); console.log('index.html', (h.length / 1e6).toFixed(2), 'MB');
