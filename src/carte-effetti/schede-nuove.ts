// Le schede delle carte, dei poteri e delle scene delle sei fazioni aggiunte con il compito 10.
// I suoni nascono da uno «strumento» per fazione, suonato su note diverse per ogni carta.
import type { Ricetta } from '../audio/sintesi';
import type { Forma } from './forme';
import type { Fazione, Gesto, Scena, Scheda, Sortilegio, Stile } from './schede';

export const STILI_NUOVI: Record<'zannaferro' | 'gelo' | 'mezzanotte' | 'spaccamonti' | 'megere' | 'vermi', Fazione> = {
  zannaferro: { nome: 'Zannaferro', colore: '#e0724f', chiaro: '#ffd9c8', firma: ['botto', 0, 110, 0.16, 0.45] },
  gelo: { nome: 'Stirpe del Gelo', colore: '#6fc3f5', chiaro: '#e8f8ff', firma: ['vetro', 0, 2600, 0.3] },
  mezzanotte: { nome: 'Figli della Mezzanotte', colore: '#9a72e8', chiaro: '#e6d8ff', firma: ['fiato', 0, 52, 0.28, 0.4] },
  spaccamonti: { nome: 'Spaccamonti', colore: '#a8926c', chiaro: '#efe3cc', firma: ['scrocchi', 0, 6, 0.14, 0.5] },
  megere: { nome: 'Megere della Palude', colore: '#6fae72', chiaro: '#dcf5cf', firma: ['bolle', 0, 4, 0.22, 0.45] },
  vermi: { nome: 'Vermi di Brace', colore: '#e0522f', chiaro: '#ffd08a', firma: ['soffio', 0, 900, 2600, 0.14, 0.4] },
};

type Nuova = keyof typeof STILI_NUOVI;

/** Voce, colpo e abilità di una carta: `n` cambia le note, così ogni carta ha le sue. */
const STRUMENTI: Record<Nuova, (n: number) => [Ricetta, Ricetta, Ricetta]> = {
  zannaferro: (n) => [
    [['corno', 0, 38 + n, 0.16 + n * 0.012, 0.7], ['botto', 0.17, 70 + n * 5, 0.22, 0.6]],
    [['metallo', 0, 55 + n * 2, 0.14, 0.7], ['botto', 0, 95 + n * 4, 0.12, 0.6]],
    [['corno', 0, 45 + n, 0.14, 0.7], ['corno', 0.15, 50 + n, 0.25 + n * 0.015, 0.7]],
  ],
  gelo: (n) => [
    [['campana', 0, 80 + n, 0.3 + n * 0.02, 0.5], ['vetro', 0.1, 1700 + n * 130, 0.4]],
    [['vetro', 0, 2100 + n * 110, 0.6], ['soffio', 0, 5000, 2000 - n * 60, 0.11, 0.5]],
    [['soffio', 0, 900 + n * 90, 5200, 0.35, 0.5], ['campana', 0.12, 85 + n, 0.35, 0.45]],
  ],
  mezzanotte: (n) => [
    [['verso', 0, 190 + n * 14, 330 + n * 9, 0.28 + n * 0.012, 0.7, 700, 9], ['fiato', 0.14, 46 + n, 0.3, 0.4]],
    [['soffio', 0, 2600 - n * 90, 500, 0.12, 0.8], ['botto', 0.04, 80 + n * 6, 0.12, 0.5]],
    [['verso', 0, 260 + n * 12, 150 + n * 6, 0.4, 0.8, 600, 14], ['campana', 0.22, 64 + n, 0.35, 0.3]],
  ],
  spaccamonti: (n) => [
    [['botto', 0, 55 + n * 4, 0.28 + n * 0.015, 0.8], ['scrocchi', 0.08, 8 + n, 0.2, 0.5]],
    [['legno', 0, 210 + n * 23, 0.8], ['botto', 0.01, 65 + n * 3, 0.14, 0.7]],
    [['scrocchi', 0, 10 + n, 0.3 + n * 0.012, 0.7], ['botto', 0.22, 50 + n * 4, 0.3, 0.8]],
  ],
  megere: (n) => [
    [['verso', 0, 420 + n * 21, 310 + n * 11, 0.18 + n * 0.01, 0.7, 1100, 31], ['bolle', 0.14, 4 + (n % 5), 0.26, 0.5]],
    [['legno', 0, 520 + n * 37, 0.7], ['bolle', 0.03, 3, 0.1 + n * 0.006, 0.6]],
    [['bolle', 0, 9 + n, 0.45, 0.6], ['fiato', 0.12, 62 + n, 0.35, 0.4]],
  ],
  vermi: (n) => [
    [['soffio', 0, 300 + n * 40, 2200 + n * 90, 0.24 + n * 0.012, 0.7], ['scrocchi', 0.1, 7 + n, 0.2, 0.5]],
    [['soffio', 0, 3600 - n * 100, 700, 0.1 + n * 0.004, 0.8], ['botto', 0.02, 90 + n * 5, 0.11, 0.5]],
    [['soffio', 0, 500, 3400 + n * 70, 0.4, 0.6], ['botto', 0.3, 60 + n * 4, 0.28, 0.6], ['scrocchi', 0.3, 9 + n, 0.25, 0.3]],
  ],
};

type Moti = [Gesto, Gesto, Gesto, Gesto];
type Riga = [nome: string, forma: Forma, con: Forma, racconto: string];

const MOTI: Record<Nuova, Moti[]> = {
  zannaferro: [['salti', 'fendenti', 'raggiera', 'scoppio'], ['stampo', 'fendenti', 'onde', 'pioggia']],
  gelo: [['pioggia', 'scoppio', 'cupola', 'pioggia'], ['anello', 'fendenti', 'onde', 'vortice']],
  mezzanotte: [['sale', 'fendenti', 'vortice', 'sale'], ['vortice', 'salti', 'raggiera', 'pioggia']],
  spaccamonti: [['salti', 'scoppio', 'cupola', 'pioggia'], ['stampo', 'salti', 'onde', 'scoppio']],
  megere: [['vortice', 'scoppio', 'anello', 'sale'], ['sale', 'fendenti', 'vortice', 'pioggia']],
  vermi: [['sale', 'scoppio', 'raggiera', 'scoppio'], ['vortice', 'fendenti', 'onde', 'sale']],
};

/** In ordine: le nove creature dal livello 1 al 6, poi il gettone. */
const CARTE_NUOVE: Record<Nuova, Riga[]> = {
  zannaferro: [
    ['Zanna Novizia', 'zanna', 'lama', 'Si gasa a ogni assalto.'],
    ['Tamburino di Guerra', 'nota', 'zanna', 'Il tamburo scalda chi gli sta accanto.'],
    ['Lanciaccette', 'lama', 'penna', 'Un’accetta vola prima che la rissa cominci.'],
    ['Bruto Sfregiato', 'artiglio', 'zanna', 'Ogni amico caduto lo fa infuriare.'],
    ['Maestra d’Armi', 'lama', 'stella', 'Affila il clan al suo arrivo.'],
    ['Gemelli delle Mannaie', 'lama', 'goccia', 'Ne cade uno, ne resta uno arrabbiato.'],
    ['Portastendardo di Ferro', 'corona', 'zanna', 'Lo stendardo si alza e il clan con lui.'],
    ['Capoclan Spaccaelmi', 'elmo', 'zanna', 'Quando carica lui, caricano tutti.'],
    ['Urzanna, Madre di Guerra', 'corona', 'lama', 'Colpisce due volte: prima da lontano.'],
    ['Gemello Superstite', 'lama', 'zanna', 'Rimasto solo, e furioso.'],
  ],
  gelo: [
    ['Lucciola di Brina', 'fiocco', 'stella', 'Brilla più forte se aspetta al freddo.'],
    ['Volpina delle Nevi', 'zampa', 'fiocco', 'Il suo morso gela le braccia del più forte.'],
    ['Pupazzo di Guardia', 'fiocco', 'elmo', 'Caduto il corpo, resta la testa.'],
    ['Pescatrice del Ghiaccio', 'cristallo', 'goccia', 'Divide il pescato con le vicine.'],
    ['Lince Bianca', 'artiglio', 'fiocco', 'Due zampate e due nemici intirizziti.'],
    ['Tessitrice di Ghiaccio', 'anello', 'cristallo', 'Il suo scudo si rompe in schegge gelate.'],
    ['Tricheco Mercante', 'borsa', 'fiocco', 'Ogni merce in vetrina è peso guadagnato.'],
    ['Matriarca dei Ghiacci', 'cristallo', 'corona', 'Nel gelo tutta la stirpe cresce.'],
    ['Vecchio Inverno', 'fiocco', 'cristallo', 'Quando arriva lui, nessuno ha più forze.'],
    ['Testa di Pupazzo', 'fiocco', 'goccia', 'Saltella, poi un ultimo brivido.'],
  ],
  mezzanotte: [
    ['Cucciolo Mannaro', 'zampa', 'luna', 'Coraggioso quando siete in pochi.'],
    ['Pipistrella Insonne', 'ala', 'luna', 'Non dorme e non muore volentieri.'],
    ['Mastino di Mezzanotte', 'zanna', 'zampa', 'Fa la guardia alla porta, anche due volte.'],
    ['Sarta delle Pelli', 'artiglio', 'penna', 'Ricuce addosso una seconda vita.'],
    ['Lupa Mannara', 'luna', 'artiglio', 'Più spazio ha, più è grande.'],
    ['Ululatore', 'nota', 'luna', 'L’ultimo ululato chiama il branco.'],
    ['Cacciatrice della Luna', 'raggio', 'luna', 'Ogni caduto è una tacca sull’arco.'],
    ['Capobranco Zannagrigia', 'zanna', 'corona', 'Un branco piccolo è un branco feroce.'],
    ['La Bestia di Mezzanotte', 'occhio', 'artiglio', 'Vuole tutto il cortile per sé.'],
    ['Gufetto Spettinato', 'ala', 'occhio', 'Arruffato e sveglissimo.'],
  ],
  spaccamonti: [
    ['Sassolino', 'sasso', 'stella', 'Cresce piano, come la montagna.'],
    ['Raccattapietre', 'sasso', 'borsa', 'Porta sassi agli amici.'],
    ['Pugno di Granito', 'sasso', 'zanna', 'La sua mole diventa pugno.'],
    ['Lavandaia di Roccia', 'goccia', 'sasso', 'Strofina i panni e si indurisce.'],
    ['Scalpellino', 'lama', 'sasso', 'Due colpi di scalpello, due vicini più solidi.'],
    ['Frana Ambulante', 'sasso', 'nebbia', 'Quando crolla, lascia un masso di guardia.'],
    ['Ariete di Basalto', 'sasso', 'corona', 'Ogni sera il gregge di pietra ingrossa.'],
    ['Re sotto la Montagna', 'corona', 'sasso', 'Al suo segnale tutte le rocce picchiano.'],
    ['Il Monte che Cammina', 'elmo', 'sasso', 'Un passo, e trema la taverna.'],
    ['Masso', 'sasso', 'scudo', 'Sta lì, e non si sposta.'],
  ],
  megere: [
    ['Megera Apprendista', 'ampolla', 'stella', 'Ogni affare concluso le fa gola.'],
    ['Rana da Pentolone', 'goccia', 'foglia', 'Venduta, lascia un buon sapore.'],
    ['Serpe di Stagno', 'spina', 'goccia', 'Un morso basta.'],
    ['Comare del Fango', 'goccia', 'spina', 'A ogni vendita sporca di fortuna una compagna.'],
    ['Vecchia del Calderotto', 'pentola', 'ampolla', 'Rimesta e cresce.'],
    ['Megera degli Spilli', 'spina', 'penna', 'L’ultimo spillo passa il veleno.'],
    ['Tessitrice di Malocchi', 'occhio', 'anello', 'Un nodo per ogni cliente uscito.'],
    ['Mamma Melma', 'goccia', 'ampolla', 'Le sue vicine diventano velenose.'],
    ['Gran Madre della Palude', 'luna', 'ampolla', 'Un solo baratto nutre tutta la nidiata.'],
    ['Barattolo Saltellante', 'ampolla', 'briciola', 'Saltella finché qualcuno non lo compra.'],
  ],
  vermi: [
    ['Larva Ardente', 'verme', 'fiamma', 'Scotta anche da spenta.'],
    ['Verme Scavatore', 'verme', 'sasso', 'Spunta da sotto e morde.'],
    ['Bruco di Lava', 'fiamma', 'verme', 'Scoppia e bagna tutti di brace.'],
    ['Nido di Cenere', 'nebbia', 'verme', 'Dalla cenere escono in due.'],
    ['Sputabrace', 'fiamma', 'goccia', 'Colpisce i due capi della fila.'],
    ['Verme Ingordo', 'verme', 'briciola', 'Mangia i fratelli caduti.'],
    ['Serpente di Brace', 'spina', 'fiamma', 'Un’ondata di calore sui nemici.'],
    ['Madre Covatrice', 'verme', 'corona', 'Ogni figlio perduto si paga.'],
    ['Il Verme sotto il Focolare', 'verme', 'drago', 'La taverna trema: brucia arrivando e andando.'],
    ['Vermetto', 'verme', 'stella', 'Piccolo, ma morde.'],
  ],
};

export const CREATURE_NUOVE: Record<string, Scheda> = Object.fromEntries(
  (Object.entries(CARTE_NUOVE) as [Nuova, Riga[]][]).flatMap(([stile, righe]) =>
    righe.map(([nome, forma, con, racconto], i) => {
      const [ingresso, attacco, abilita, morte] = MOTI[stile][i % 2]!;
      const [voce, colpo, potere] = STRUMENTI[stile](i);
      // L'apostrofo dei nomi è quello dritto dei dati.
      return [nome.replace('’', "'"), { stile, forma, con, ingresso, attacco, abilita, morte, voce, colpo, potere, racconto } satisfies Scheda];
    }),
  ),
);

const potere = (stile: Stile, forma: Forma, con: Forma, gesto: Gesto, suono: Ricetta, racconto: string): Sortilegio => ({ stile, forma, con, gesto, suono, racconto });

export const POTERI_NUOVI: Record<string, Sortilegio> = {
  'Nessuno alle spalle': potere('zannaferro', 'lama', 'scudo', 'fendenti', [['corno', 0, 41, 0.2, 0.7], ['corno', 0.22, 41, 0.35, 0.8], ['metallo', 0.22, 60, 0.3, 0.6]], 'L’ultima della fila colpisce due volte.'),
  "Scorte d'inverno": potere('gelo', 'fiocco', 'scudo', 'cupola', [['vetro', 0, 1500, 0.5], ['campana', 0.15, 72, 0.5, 0.5], ['campana', 0.3, 79, 0.7, 0.5]], 'La brina si fa corazza.'),
  'Pochi ma fidati': potere('mezzanotte', 'luna', 'zanna', 'raggiera', [['verso', 0, 220, 360, 0.6, 0.8, 700, 8], ['campana', 0.3, 60, 0.8, 0.4]], 'Quattro al massimo, ma che quattro.'),
  'Muro a secco': potere('spaccamonti', 'sasso', 'scudo', 'cupola', [['botto', 0, 60, 0.2, 0.9], ['legno', 0.2, 260, 0.8], ['botto', 0.36, 52, 0.3, 0.9]], 'Tre sassi e il muro è su.'),
  'Ingrediente segreto': potere('megere', 'ampolla', 'foglia', 'vortice', [['bolle', 0, 11, 0.5, 0.7], ['verso', 0.4, 500, 380, 0.3, 0.6, 1200, 28]], 'Un pizzico di qualcosa.'),
  Scintille: potere('vermi', 'fiamma', 'stella', 'pioggia', [['scrocchi', 0, 20, 0.5, 0.7], ['soffio', 0.1, 1200, 4200, 0.35, 0.6]], 'Due scintille cercano bersaglio.'),
  "Impegnare l'elmo": potere('avventori', 'elmo', 'moneta', 'salti', [['metallo', 0, 58, 0.25, 0.7], ['monete', 0.3, 3, 0.25, 0.7]], 'L’elmo va al banco, torna una moneta.'),
  "Foglia d'oro": potere('avventori', 'foglia', 'stella', 'raggiera', [['campana', 0, 84, 0.4, 0.6], ['campana', 0.12, 88, 0.4, 0.6], ['campana', 0.24, 91, 0.7, 0.6]], 'Tutto ciò che tocca luccica.'),
};

const scena = (motto: string, quadro: string, n: number, suono: Ricetta, nelloScontro = true): Scena => ({ motto, quadro, suono, nelloScontro: n > 0 && nelloScontro });

export const SCENE_NUOVE: Record<string, Scena> = {
  'Capoclan Spaccaelmi': scena('Tutti con me!', 'clan', 1, [['corno', 0, 43, 0.2, 0.8], ['corno', 0.22, 48, 0.2, 0.8], ['corno', 0.44, 55, 0.6, 0.9], ['botto', 0.44, 60, 0.5, 0.9]]),
  'Urzanna, Madre di Guerra': scena('Prima si picchia', 'clan', 1, [['botto', 0, 55, 0.4, 1], ['botto', 0.25, 50, 0.4, 1], ['corno', 0.5, 38, 0.8, 0.9], ['metallo', 0.5, 45, 0.9, 0.5]]),
  'Matriarca dei Ghiacci': scena('La stirpe non teme il freddo', 'tormenta', 0, [['soffio', 0, 400, 5000, 0.9, 0.5], ['campana', 0.3, 79, 0.9, 0.5], ['campana', 0.5, 86, 1, 0.5]]),
  'Vecchio Inverno': scena('Fa un certo freddino', 'tormenta', 1, [['fiato', 0, 40, 1, 0.5], ['soffio', 0.1, 5500, 600, 1, 0.7], ['vetro', 0.6, 1200, 0.6]]),
  'Capobranco Zannagrigia': scena('Il branco si stringe', 'plenilunio', 1, [['verso', 0, 200, 340, 0.7, 0.8, 700, 7], ['verso', 0.5, 250, 400, 0.6, 0.6, 800, 9], ['botto', 0.9, 55, 0.4, 0.8]]),
  'La Bestia di Mezzanotte': scena('È scoccata l’ora', 'plenilunio', 1, [['campana', 0, 50, 0.9, 0.8], ['campana', 0.4, 50, 0.9, 0.8], ['verso', 0.8, 110, 70, 0.8, 1, 500, 26]]),
  'Re sotto la Montagna': scena('Su, pietre!', 'valanga', 1, [['botto', 0, 45, 0.6, 1], ['scrocchi', 0.2, 20, 0.8, 0.7], ['corno', 0.5, 36, 0.8, 0.8]]),
  'Il Monte che Cammina': scena('Fate largo', 'valanga', 1, [['botto', 0, 38, 0.5, 1], ['botto', 0.55, 34, 0.5, 1], ['botto', 1.1, 30, 0.7, 1], ['scrocchi', 1.15, 14, 0.6, 0.5]]),
  'Mamma Melma': scena('Venite dalla mamma', 'melma', 1, [['bolle', 0, 16, 1, 0.8], ['verso', 0.4, 180, 120, 0.7, 0.7, 500, 18]]),
  'Gran Madre della Palude': scena('La palude ricorda tutto', 'melma', 0, [['bolle', 0, 12, 1.2, 0.6], ['fiato', 0.2, 48, 1, 0.5], ['campana', 0.7, 67, 0.7, 0.5]]),
  'Madre Covatrice': scena('Guai ai miei piccoli', 'brace', 1, [['soffio', 0, 300, 3000, 0.7, 0.8], ['scrocchi', 0.2, 22, 0.9, 0.6], ['verso', 0.5, 300, 180, 0.5, 0.6, 900, 30]]),
  'Il Verme sotto il Focolare': scena('Il focolare si apre', 'brace', 1, [['botto', 0, 35, 0.9, 1], ['soffio', 0.3, 200, 5000, 1, 1], ['corno', 0.5, 31, 0.9, 0.7], ['scrocchi', 0.9, 24, 0.7, 0.5]]),
};
