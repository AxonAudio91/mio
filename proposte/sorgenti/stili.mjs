// Tre modi di disegnare gli stessi soggetti: A pittura, B incisione colorata, C cristallo luminoso.
const hex2hsl = h => { let [r, g, b] = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255); const M = Math.max(r, g, b), m = Math.min(r, g, b), l = (M + m) / 2, d = M - m; let H = 0, s = 0; if (d) { s = d / (1 - Math.abs(2 * l - 1)); H = M == r ? ((g - b) / d + 6) % 6 : M == g ? (b - r) / d + 2 : (r - g) / d + 4; } return [H * 60, s * 100, l * 100]; };
const cl = (v, a = 0, b = 100) => Math.max(a, Math.min(b, v));
const hsl = (h, s, l) => `hsl(${h.toFixed(0)} ${cl(s).toFixed(0)}% ${cl(l).toFixed(0)}%)`;
const sh = (c, dl, ds = 0, dh = 0) => { const [h, s, l] = hex2hsl(c); return hsl(h + dh, s + ds, l + dl); };
export const rnd = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;

const facets = (W, H, seed, n = 7) => { const R = rnd(seed), P = []; const sx = W / n, m = Math.round(H / sx), sy = H / m; for (let j = 0; j <= m; j++) for (let i = 0; i <= n; i++) P.push([(i + (i % n ? (R() - .5) * .9 : 0)) * sx, (j + (j % m ? (R() - .5) * .9 : 0)) * sy]); let s = ''; const T = (a, b, c) => { const v = R(); s += `<path d="M${a.map(x => x.toFixed(1))}L${b.map(x => x.toFixed(1))}L${c.map(x => x.toFixed(1))}Z" fill="${v > .5 ? '#cfe4ff' : '#01021a'}" opacity="${(Math.abs(v - .5) * .62).toFixed(2)}"/>`; }; for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const a = P[j * (n + 1) + i], b = P[j * (n + 1) + i + 1], c = P[(j + 1) * (n + 1) + i], d = P[(j + 1) * (n + 1) + i + 1]; R() > .5 ? (T(a, b, c), T(b, c, d)) : (T(a, b, d), T(a, c, d)); } return s; };

// ---- A: pittura a olio con luce di candela
export function dipinto(shapes, W, H, bg, k = 1, vuoto = false) {
  let defs = '', out = '';
  shapes.forEach(([c, d, o = {}], i) => {
    const op = o.o ? ` opacity="${o.o}"` : '';
    if (o.l) { out += `<g${op}><path d="${d}" fill="none" stroke="${sh(c, -22)}" stroke-width="${o.l + 1.6 * k}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${c}" stroke-width="${o.l}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${sh(c, 22)}" stroke-width="${o.l * .35}" stroke-linecap="round" transform="translate(${-o.l * .16} ${-o.l * .2})" opacity=".8"/></g>`; if (o.g) out += `<path d="${d}" fill="none" stroke="${c}" stroke-width="${o.l * 3}" opacity=".45" filter="url(#b8)" style="mix-blend-mode:screen"/>`; return; }
    defs += o.au || o.m ? `<linearGradient id="g${i}" x1=".1" y1="0" x2=".9" y2="1"><stop offset="0" stop-color="${sh(c, 34, 10, 8)}"/><stop offset=".25" stop-color="${sh(c, 6, 8)}"/><stop offset=".45" stop-color="${sh(c, 28, 10, 6)}"/><stop offset=".7" stop-color="${c}"/><stop offset="1" stop-color="${sh(c, -8, 5, -8)}"/></linearGradient><clipPath id="c${i}"><path d="${d}"/></clipPath>` : `<linearGradient id="g${i}" x1=".15" y1="0" x2=".8" y2="1"><stop offset="0" stop-color="${sh(c, 16, 10, 4)}"/><stop offset=".5" stop-color="${sh(c, 3, 8)}"/><stop offset="1" stop-color="${sh(c, -15, 4, -8)}"/></linearGradient><clipPath id="c${i}"><path d="${d}"/></clipPath>`;
    if (!o.f) out += `<path d="${d}" fill="#120603" opacity=".5" filter="url(#b5)" transform="translate(${3 * k} ${5 * k})"/>`;
    out += `<g${op}><path d="${d}" fill="${o.f ? c : `url(#g${i})`}"/>`;
    if (!o.f) out += `<g clip-path="url(#c${i})"><path d="${d}" fill="none" stroke="${sh(c, o.au || o.m ? -22 : -34, 0, -12)}" stroke-width="${(o.au || o.m ? 9 : 20) * k}" filter="url(#b8)" transform="translate(${-4 * k} ${-5 * k}) translate(${7 * k} ${8 * k})" opacity=".75"/><path d="${d}" fill="none" stroke="#ffd9a0" stroke-width="${7 * k}" filter="url(#b3)" transform="translate(${3 * k} ${4 * k})" opacity=".5" style="mix-blend-mode:soft-light"/><path d="${d}" fill="none" stroke="#fff0cf" stroke-width="${2.4 * k}" filter="url(#b1)" transform="translate(${2 * k} ${2.6 * k})" opacity=".5"/><path d="${d}" fill="none" stroke="${sh(c, -30)}" stroke-width="${5 * k}" filter="url(#b1)" transform="translate(${-1.5 * k} ${-2 * k})" opacity=".55"/></g>`;
    if (o.g) out += `<path d="${d}" fill="${c}" opacity=".6" filter="url(#b14)" style="mix-blend-mode:screen"/>`;
    out += '</g>';
  });
  return `<svg xmlns="http://www.w3.org/2000/svg" fill-rule="evenodd" clip-rule="evenodd" viewBox="0 0 ${W} ${H}"><defs>${defs}${[1, 3, 5, 8, 14, 30].map(n => `<filter id="b${n}" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="${n * k * .8}"/></filter>`).join('')}
<filter id="oil" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency="${.035 / k}" numOctaves="3" seed="4"/><feDisplacementMap in="SourceGraphic" scale="${4.5 * k}" xChannelSelector="R" yChannelSelector="G"/></filter>
<filter id="brush" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="${.012 / k} ${.11 / k}" numOctaves="4" seed="8"/><feColorMatrix values=".33 .33 .33 0 0 .33 .33 .33 0 0 .33 .33 .33 0 0 0 0 0 0 1"/><feComponentTransfer><feFuncR type="linear" slope="2.6" intercept="-.8"/><feFuncG type="linear" slope="2.6" intercept="-.8"/><feFuncB type="linear" slope="2.6" intercept="-.8"/></feComponentTransfer></filter>
<radialGradient id="vig" cx=".45" cy=".42" r=".75"><stop offset=".62" stop-color="#1a0802" stop-opacity="0"/><stop offset="1" stop-color="#1a0802" stop-opacity=".55"/></radialGradient>
<radialGradient id="candle"><stop offset="0" stop-color="#ffd27a"/><stop offset=".3" stop-color="#ef8a2c" stop-opacity=".7"/><stop offset="1" stop-color="#c2480c" stop-opacity="0"/></radialGradient></defs>
<g filter="url(#oil)">${bg}${out}</g>${vuoto ? '</svg>' : `<g transform="rotate(-28 ${W / 2} ${H / 2})" style="mix-blend-mode:soft-light" opacity=".3"><rect x="${-W}" y="${-H}" width="${3 * W}" height="${3 * H}" filter="url(#brush)"/></g><rect width="${W}" height="${H}" fill="url(#vig)"/></svg>`}`;
}
export const fondoA = i => { const R = rnd(77 + i * 31); let s = `<rect x="-20" y="-20" width="280" height="320" fill="#7a4220"/><path d="M-10 -10H70V300H-10ZM150 -10H200V300H150Z" fill="#5c3018"/><rect x="-10" y="60" width="260" height="14" fill="#2c1408" opacity=".7"/>`; s += `<ellipse cx="${60 + R() * 110}" cy="70" rx="170" ry="150" fill="url(#candle)" opacity=".85"/>`; for (let j = 0; j < 9; j++) s += `<circle cx="${R() * 240}" cy="${R() * 180}" r="${5 + R() * 13}" fill="#ffc46b" opacity="${.12 + R() * .25}" filter="url(#b3)"/>`; return s; };

// ---- B: incisione colorata su pergamena, foglia d'oro
export function incisione(shapes, W, H, bg, k = 1, vuoto = false) {
  const INK = '#2b1a12'; let defs = '', out = '';
  const pig = c => { const [h, s, l] = hex2hsl(c); return hsl(h, s * .84, 24 + l * .68); };
  shapes.forEach(([c, d, o = {}], i) => {
    const op = o.o ? ` opacity="${o.o}"` : '';
    if (o.l) { const w = o.l; out += o.l >= 3.5 ? `<g${op}><path d="${d}" fill="none" stroke="${INK}" stroke-width="${w + 2.4 * k}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${o.au ? 'url(#oro)' : hex2hsl(c)[2] < 32 ? INK : pig(c)}" stroke-width="${w - .4 * k}" stroke-linecap="round" stroke-linejoin="round"/></g>` : `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${w * .8}" stroke-linecap="round"/>`; return; }
    if (o.w) return;
    if (o.k) { out += `<path d="${d}" fill="${hex2hsl(c)[2] > 60 ? '#fdf6e3' : INK}"/>`; return; }
    if (o.f && hex2hsl(c)[2] < 22) { out += `<path d="${d}" fill="${INK}"/>`; return; }
    const ang = o.h ?? (i * 37) % 90 - 45, dark = hex2hsl(c)[2] < 38;
    defs += `<clipPath id="c${i}"><path d="${d}"/></clipPath><linearGradient id="m${i}" x1=".2" y1=".1" x2=".95" y2=".9"><stop offset="${dark ? .1 : .34}" stop-color="#000"/><stop offset="${dark ? .6 : .85}" stop-color="#fff"/></linearGradient><mask id="k${i}" maskContentUnits="objectBoundingBox"><rect width="1" height="1" fill="url(#m${i})"/></mask><pattern id="h${i}" width="${4.6 * k}" height="${4.6 * k}" patternUnits="userSpaceOnUse" patternTransform="rotate(${ang})"><path d="M0 ${2 * k}H${5 * k}" stroke="${INK}" stroke-width="${1.35 * k}"/></pattern>`;
    out += `<g${op}><path d="${d}" fill="#f6ead0"/><g clip-path="url(#c${i})"><path d="${d}" fill="${o.au ? 'url(#oro)' : pig(c)}" transform="translate(${2.2 * k} ${1.6 * k})"/>${o.f ? '' : `<path d="${d}" fill="none" stroke="#fffaf0" stroke-width="${7 * k}" transform="translate(${2 * k} ${3 * k})" opacity=".45"/><path d="${d}" fill="url(#h${i})" mask="url(#k${i})" opacity=".8"/>`}</g><path d="${d}" fill="none" stroke="${INK}" stroke-width="${(o.f ? 2 : 3) * k}" stroke-linejoin="round"/></g>`;
  });
  return `<svg xmlns="http://www.w3.org/2000/svg" fill-rule="evenodd" clip-rule="evenodd" viewBox="0 0 ${W} ${H}"><defs>${defs}${oro}
<filter id="mano" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency="${.05 / k}" numOctaves="2" seed="9"/><feDisplacementMap in="SourceGraphic" scale="${2.6 * k}" xChannelSelector="R" yChannelSelector="G"/></filter>
<filter id="carta" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="${.03 / k}" numOctaves="5" seed="3"/><feColorMatrix values="0 0 0 0 .42  0 0 0 0 .27  0 0 0 0 .1  .9 .5 0 0 -.52"/></filter></defs>
${vuoto ? '' : `<rect width="${W}" height="${H}" fill="#efdfba"/>`}${bg}<g filter="url(#mano)">${out}</g>${vuoto ? '' : `<rect width="${W}" height="${H}" filter="url(#carta)" opacity=".55" style="mix-blend-mode:multiply"/>`}</svg>`;
}
export const oro = `<linearGradient id="oro" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f9e29a"/><stop offset=".3" stop-color="#d9a22e"/><stop offset=".5" stop-color="#fbeeb4"/><stop offset=".72" stop-color="#c4871d"/><stop offset="1" stop-color="#eccb66"/></linearGradient>`;
export const fondoB = i => { const p = [['#a9362a', '#d9a22e'], ['#2d5387', '#d9a22e'], ['#4c6b3a', '#e4cd8e']][i % 3]; return `<defs><pattern id="dia" width="30" height="30" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="30" height="30" fill="${p[0]}"/><rect width="15" height="15" fill="${p[0]}"/><path d="M0 0H30M0 0V30" stroke="${p[1]}" stroke-width="2.6"/><path d="M15 9L17.5 15L15 21L12.500 15ZM9 15L15 12.500L21 15L15 17.500Z" fill="${p[1]}"/></pattern></defs><rect width="240" height="280" fill="url(#dia)" opacity=".86"/>`; };

// ---- C: cristallo e luce notturna
export function notturno(shapes, W, H, bg, k = 1, seed = 5) {
  let defs = '', out = '';
  const deep = c => {
    const [h, s, l] = hex2hsl(c);
    if (l > 76) return [214, 62, l];                                  // chiari: luce di luna
    if (s < 14) return [222, s + 26, l];                              // metalli
    if (h > 8 && h < 56 && s < 64) return l > 60 ? [236, 58, l] : [282 - h * .7, 44, l + 5]; // legni e pelli: viola
    if (h < 56 || h > 335) return [h < 56 ? Math.max(4, h - 6) : h - 6, cl(s + 12, 0, 88), l + 2];  // braci
    return [h * .8 + 225 * .2, cl(s * .8 + 24, 0, 78), l];
  };
  shapes.forEach(([c, d, o = {}], i) => {
    const op = o.o ? ` opacity="${o.o * .8}"` : '', [h, s, l] = deep(c); const [h0] = hex2hsl(c);
    const edge = o.g || o.au ? hsl(h0, 100, 78) : hsl(h, 85, 74);
    if (o.l) { out += `<g${op}><path d="${d}" fill="none" stroke="${o.g || o.au ? c : edge}" stroke-width="${o.l * 2.2}" opacity=".4" filter="url(#n4)" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${edge}" stroke-width="${Math.max(1.4 * k, o.l * .5)}" stroke-linecap="round" stroke-linejoin="round"/></g>`; return; }
    if (o.k) { out += `<path d="${d}" fill="${hex2hsl(c)[2] > 60 ? '#fff' : '#050418'}"/>`; return; }
    if (o.w) return;
    const lum = o.g || o.au, hi = l > 76 ? 1 : 0;
    defs += `<linearGradient id="g${i}" x1=".7" y1="0" x2=".25" y2="1"><stop offset="0" stop-color="${lum ? hsl(h0, 100, 80) : hsl(h, s, l * (hi ? .8 : .62) + (hi ? 12 : 16))}"/><stop offset=".5" stop-color="${lum ? hsl(h0, 95, 58) : hsl(h, s, l * (hi ? .68 : .42) + 7)}"/><stop offset="1" stop-color="${lum ? hsl(h0 - 14, 85, 36) : hsl(h + 8, s, l * (hi ? .42 : .22) + 3)}"/></linearGradient><clipPath id="c${i}"><path d="${d}"/></clipPath>`;
    if (lum) out += `<path d="${d}" fill="${c}" filter="url(#n9)" opacity=".8"/>`; else if (!o.f) out += `<path d="${d}" fill="#02021a" filter="url(#n4)" opacity=".7"/>`;
    out += `<g${op}><path d="${d}" fill="url(#g${i})"/>${o.f ? '' : `<g clip-path="url(#c${i})"><g opacity=".75" transform="translate(${(i * 29) % 40 - 20} ${(i * 17) % 40 - 20})"><use href="#fac"/></g><path d="${d}" fill="none" stroke="${edge}" stroke-width="${7 * k}" opacity=".35" filter="url(#n2)"/></g>`}<path d="${d}" fill="none" stroke="${edge}" stroke-width="${(o.f ? 1 : 1.9) * k}" stroke-linejoin="round" opacity="${o.f ? .7 : .95}"/></g>`;
  });
  return `<svg xmlns="http://www.w3.org/2000/svg" fill-rule="evenodd" clip-rule="evenodd" viewBox="0 0 ${W} ${H}"><defs>${defs}<g id="fac" transform="translate(-20 -20)">${facets(W + 40, H + 40, seed, Math.round((W + 40) / (34 * k)))}</g>${[2, 4, 9, 25].map(n => `<filter id="n${n}" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="${n * k}"/></filter>`).join('')}
<radialGradient id="luna"><stop offset="0" stop-color="#eaf6ff"/><stop offset=".22" stop-color="#9ccfff"/><stop offset=".5" stop-color="#4663d8" stop-opacity=".45"/><stop offset="1" stop-color="#2a2aa0" stop-opacity="0"/></radialGradient><linearGradient id="cielo" x1="0" y1="0" x2=".3" y2="1"><stop offset="0" stop-color="#0a0b34"/><stop offset=".55" stop-color="#1f2470"/><stop offset="1" stop-color="#40267a"/></linearGradient></defs>${bg}${out}</svg>`;
}
export const fondoC = i => { const R = rnd(191 + i * 53); let s = `<rect width="240" height="280" fill="url(#cielo)"/><circle cx="${50 + R() * 140}" cy="${50 + R() * 50}" r="105" fill="url(#luna)" opacity=".75"/>`; const p = []; for (let j = 0; j < 34; j++) { const x = R() * 240, y = R() * 280, q = .6 + R() * 1.6; if (j < 7) p.push(`${x.toFixed(0)} ${(y * .6).toFixed(0)}`); s += `<circle cx="${x}" cy="${y}" r="${q}" fill="#e6f1ff" opacity="${.4 + R() * .6}"/>`; } return s + `<path d="M${p.join('L')}" fill="none" stroke="#a9c8ff" stroke-width=".8" opacity=".5"/>`; };
