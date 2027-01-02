// La scheda di ogni carta: che cosa si vede e si sente. È solo scena: qui non c'è nessuna regola.
// La chiave è il nome della creatura, del gettone, della magia o del potere dell'eroe.
import type { Forma } from './forme';
import type { Ricetta, Strato } from '../audio/sintesi';
import { CREATURE_NUOVE, POTERI_NUOVI, SCENE_NUOVE, STILI_NUOVI } from './schede-nuove';

export type Stile = 'dispensa' | 'muschio' | 'lanterne' | 'gazze' | 'avventori' | keyof typeof STILI_NUOVI;

/** Come si muovono i disegni dell'effetto. */
export type Gesto =
  | 'scoppio' // in tutte le direzioni
  | 'pioggia' // cadono dall'alto
  | 'sale' // salgono dondolando
  | 'anello' // girano in cerchio
  | 'vortice' // a spirale verso il centro
  | 'onde' // cerchi che si allargano uno dopo l'altro
  | 'cupola' // si chiudono sopra come un riparo
  | 'salti' // rimbalzano a terra
  | 'stampo' // uno solo, grande
  | 'fendenti' // strisce veloci incrociate
  | 'raggiera'; // puntano in fuori come raggi

export interface Fazione {
  nome: string;
  colore: string;
  chiaro: string;
  /** La firma sonora, all'inizio di ogni voce. */
  firma: Strato;
}

export const STILI: Record<Stile, Fazione> = {
  dispensa: { nome: 'Dispensa', colore: '#e08a3c', chiaro: '#ffe2b0', firma: ['metallo', 0, 70, 0.22, 0.22] },
  muschio: { nome: 'Muschio', colore: '#4fbf6a', chiaro: '#d6ffc4', firma: ['legno', 0, 390, 0.35] },
  lanterne: { nome: 'Lanterne', colore: '#4aa8ff', chiaro: '#e2f6ff', firma: ['campana', 0, 88, 0.45, 0.2] },
  gazze: { nome: 'Gazze', colore: '#a45fd0', chiaro: '#f2d8ff', firma: ['monete', 0, 2, 0.07, 0.24] },
  avventori: { nome: 'Avventori', colore: '#b9a68c', chiaro: '#fff2dc', firma: ['corda', 0, 57, 0.35, 0.3] },
  ...STILI_NUOVI,
};

export interface Scheda {
  stile: Stile;
  forma: Forma;
  /** Un secondo disegno che si mescola al primo. */
  con?: Forma;
  ingresso: Gesto;
  attacco: Gesto;
  abilita: Gesto;
  morte: Gesto;
  voce: Ricetta;
  colpo: Ricetta;
  potere: Ricetta;
  /** In parole semplici, per la Galleria. */
  racconto: string;
}

type Moti = [Gesto, Gesto, Gesto, Gesto];
const s = (stile: Stile, forme: Forma | [Forma, Forma], [ingresso, attacco, abilita, morte]: Moti, voce: Ricetta, colpo: Ricetta, potere: Ricetta, racconto: string): Scheda => {
  const [forma, con] = Array.isArray(forme) ? forme : [forme, undefined];
  return { stile, forma, ...(con ? { con } : {}), ingresso, attacco, abilita, morte, voce, colpo, potere, racconto };
};

export const CREATURE: Record<string, Scheda> = {
  // ——— Livello 1 ———
  'Pagnotta Scappata': s('dispensa', 'briciola', ['salti', 'scoppio', 'salti', 'pioggia'],
    [['scrocchi', 0, 6, 0.14, 0.6], ['verso', 0.14, 620, 980, 0.2, 0.7, 1500, 0]],
    [['scrocchi', 0, 4, 0.08, 0.8], ['botto', 0, 190, 0.1, 0.5]],
    [['scrocchi', 0, 9, 0.25, 0.8], ['verso', 0.2, 900, 1300, 0.14, 0.6, 2000, 0]],
    'Scappa lasciando briciole.'),
  'Cucchiaino Audace': s('dispensa', ['cucchiaio', 'cristallo'], ['stampo', 'fendenti', 'raggiera', 'pioggia'],
    [['metallo', 0, 86, 0.3, 0.6], ['metallo', 0.13, 93, 0.4, 0.6]],
    [['soffio', 0, 1500, 5000, 0.12, 0.6], ['metallo', 0.06, 91, 0.2, 0.7]],
    [['metallo', 0, 88, 0.2, 0.5], ['metallo', 0.08, 92, 0.2, 0.6], ['metallo', 0.16, 95, 0.5, 0.7]],
    'L’argento brilla prima di caricare.'),
  'Riccio Muschiato': s('muschio', ['spina', 'foglia'], ['salti', 'raggiera', 'raggiera', 'pioggia'],
    [['soffio', 0, 900, 2400, 0.09, 0.6], ['soffio', 0.12, 900, 2600, 0.09, 0.6], ['verso', 0.24, 500, 700, 0.14, 0.5, 1300, 0]],
    [['legno', 0, 1500, 0.6], ['legno', 0.04, 1900, 0.6], ['legno', 0.08, 2300, 0.6]],
    [['scrocchi', 0, 7, 0.22, 0.7], ['corda', 0.1, 76, 0.4, 0.6]],
    'Drizza le spine.'),
  'Lumachina Paziente': s('muschio', ['chiocciola', 'foglia'], ['vortice', 'onde', 'sale', 'onde'],
    [['fiato', 0.04, 62, 0.5, 0.6], ['bolle', 0.1, 3, 0.35, 0.45]],
    [['verso', 0, 300, 150, 0.16, 0.7, 600, 0], ['bolle', 0.05, 2, 0.1, 0.5]],
    [['fiato', 0, 67, 0.3, 0.6], ['fiato', 0.2, 71, 0.45, 0.6], ['bolle', 0.1, 3, 0.4, 0.4]],
    'La scia del guscio aiuta un amico.'),
  'Topo Lanternaio': s('lanterne', ['lanterna', 'fiamma'], ['stampo', 'scoppio', 'cupola', 'pioggia'],
    [['verso', 0, 1100, 1600, 0.09, 0.6, 2600, 0], ['verso', 0.12, 1200, 1800, 0.09, 0.6, 2800, 0], ['campana', 0.22, 81, 0.5, 0.45]],
    [['verso', 0, 1500, 900, 0.07, 0.5, 2400, 0], ['metallo', 0.02, 79, 0.15, 0.7]],
    [['metallo', 0, 67, 0.4, 0.7], ['campana', 0.05, 76, 0.5, 0.5]],
    'Alza la lanterna e si mette davanti.'),
  'Candelina Coraggiosa': s('lanterne', 'fiamma', ['sale', 'fendenti', 'vortice', 'sale'],
    [['soffio', 0, 500, 3500, 0.22, 0.6], ['fiato', 0.15, 84, 0.35, 0.55]],
    [['soffio', 0, 3000, 800, 0.14, 0.8], ['legno', 0.08, 1700, 0.5]],
    [['soffio', 0, 300, 4000, 0.45, 0.7], ['campana', 0.3, 91, 0.7, 0.6]],
    'La fiammella si riaccende.'),
  'Volpe Contabile': s('gazze', ['moneta', 'penna'], ['anello', 'fendenti', 'salti', 'pioggia'],
    [['verso', 0, 520, 820, 0.11, 0.7, 1400, 0], ['verso', 0.14, 600, 900, 0.11, 0.6, 1500, 0], ['legno', 0.3, 800, 0.4], ['legno', 0.37, 950, 0.4]],
    [['verso', 0, 900, 500, 0.1, 0.6, 1600, 0], ['legno', 0.05, 1100, 0.5]],
    [['legno', 0, 700, 0.5], ['legno', 0.07, 880, 0.5], ['monete', 0.14, 3, 0.2, 0.8]],
    'Fa i conti e trova una moneta.'),
  'Gazza Ladruncola': s('gazze', ['anello', 'penna'], ['anello', 'fendenti', 'vortice', 'pioggia'],
    [['verso', 0, 950, 750, 0.08, 0.7, 2200, 40], ['verso', 0.11, 1000, 780, 0.08, 0.7, 2200, 40], ['verso', 0.22, 900, 650, 0.13, 0.7, 2000, 40]],
    [['soffio', 0, 2500, 1200, 0.1, 0.6], ['verso', 0.05, 1100, 850, 0.08, 0.6, 2300, 35]],
    [['soffio', 0, 600, 3000, 0.2, 0.6], ['metallo', 0.18, 96, 0.3, 0.6]],
    'Sfreccia e porta via un po’ di forza.'),
  // ——— Livello 2 ———
  'Teiera Borbottona': s('dispensa', ['goccia', 'nebbia'], ['sale', 'onde', 'scoppio', 'pioggia'],
    [['bolle', 0, 6, 0.3, 0.5], ['fiato', 0.2, 91, 0.45, 0.45], ['verso', 0, 130, 110, 0.35, 0.5, 450, 14]],
    [['bolle', 0, 3, 0.08, 0.6], ['metallo', 0.02, 74, 0.2, 0.7]],
    [['fiato', 0, 93, 0.35, 0.5], ['soffio', 0.2, 2500, 700, 0.3, 0.8], ['vetro', 0.22, 1500, 0.6]],
    'Sbuffa e schizza tè bollente.'),
  'Cesto di Panini': s('dispensa', ['pane', 'briciola'], ['salti', 'scoppio', 'salti', 'scoppio'],
    [['scrocchi', 0, 5, 0.2, 0.5], ['verso', 0.14, 500, 650, 0.08, 0.6, 1200, 0], ['verso', 0.24, 620, 780, 0.08, 0.6, 1400, 0], ['verso', 0.34, 760, 940, 0.08, 0.6, 1600, 0]],
    [['legno', 0, 420, 0.8], ['scrocchi', 0.02, 4, 0.1, 0.6]],
    [['botto', 0, 150, 0.18, 0.6], ['verso', 0.08, 600, 900, 0.1, 0.6, 1500, 0], ['verso', 0.2, 700, 1050, 0.1, 0.6, 1700, 0]],
    'Ne saltano fuori i panini.'),
  'Fungo Brontolone': s('muschio', ['fungo', 'briciola'], ['stampo', 'onde', 'sale', 'sale'],
    [['verso', 0.05, 115, 85, 0.5, 0.8, 500, 9]],
    [['botto', 0, 85, 0.2, 0.9], ['verso', 0, 140, 100, 0.14, 0.5, 600, 0]],
    [['verso', 0, 95, 130, 0.3, 0.6, 550, 12], ['soffio', 0.15, 400, 1500, 0.35, 0.6]],
    'Borbotta spore su chi gli sta accanto.'),
  'Talpa Giardiniera': s('muschio', ['germoglio', 'goccia'], ['sale', 'scoppio', 'sale', 'salti'],
    [['soffio', 0, 300, 900, 0.12, 0.8], ['soffio', 0.16, 300, 1000, 0.12, 0.8], ['bolle', 0.3, 4, 0.2, 0.5]],
    [['botto', 0, 120, 0.12, 0.7], ['soffio', 0, 600, 200, 0.12, 0.8]],
    [['bolle', 0, 7, 0.35, 0.6], ['corda', 0.2, 72, 0.3, 0.5], ['corda', 0.3, 76, 0.4, 0.5]],
    'Annaffia e fa germogliare i vicini.'),
  'Guardiana di Ghisa': s('lanterne', ['scudo', 'fiamma'], ['stampo', 'onde', 'cupola', 'scoppio'],
    [['botto', 0, 62, 0.4, 0.9], ['metallo', 0.03, 50, 0.7, 0.6]],
    [['metallo', 0, 55, 0.3, 0.8], ['botto', 0, 70, 0.18, 0.8]],
    [['metallo', 0, 46, 0.8, 0.8], ['soffio', 0.05, 900, 300, 0.4, 0.5], ['campana', 0.25, 74, 0.5, 0.4]],
    'La brace passa a chi resta.'),
  'Falena di Vetro': s('lanterne', ['ala', 'cristallo'], ['anello', 'fendenti', 'scoppio', 'pioggia'],
    [['soffio', 0, 1800, 2600, 0.07, 0.5], ['soffio', 0.09, 1800, 2600, 0.07, 0.5], ['soffio', 0.18, 1800, 2600, 0.07, 0.5], ['vetro', 0.26, 2400, 0.6]],
    [['soffio', 0, 2000, 3200, 0.08, 0.6], ['vetro', 0.05, 2900, 0.5]],
    [['vetro', 0, 2000, 0.7], ['vetro', 0.07, 2600, 0.6], ['campana', 0.14, 96, 0.6, 0.5]],
    'Rotto il vetro, si infuria.'),
  'Furetto Borsaiolo': s('gazze', ['borsa', 'moneta'], ['salti', 'fendenti', 'pioggia', 'scoppio'],
    [['verso', 0, 800, 1200, 0.07, 0.5, 1900, 0], ['verso', 0.09, 900, 1300, 0.07, 0.5, 2000, 0], ['monete', 0.18, 4, 0.18, 0.6]],
    [['soffio', 0, 900, 2800, 0.09, 0.7], ['monete', 0.05, 2, 0.05, 0.6]],
    [['monete', 0, 9, 0.4, 0.8], ['soffio', 0, 500, 200, 0.2, 0.3]],
    'Il borsellino si rovescia.'),
  'Apprendista Stregato': s('avventori', ['bacchetta', 'stella'], ['vortice', 'raggiera', 'vortice', 'scoppio'],
    [['campana', 0, 81, 0.25, 0.4], ['campana', 0.07, 86, 0.25, 0.4], ['campana', 0.14, 83, 0.25, 0.4], ['soffio', 0.05, 800, 4000, 0.35, 0.4]],
    [['soffio', 0, 1200, 4500, 0.12, 0.6], ['campana', 0.08, 93, 0.2, 0.6]],
    [['soffio', 0, 400, 5000, 0.4, 0.6], ['campana', 0.2, 88, 0.3, 0.5], ['campana', 0.28, 95, 0.5, 0.5]],
    'La bacchetta impara a ogni magia.'),
  // ——— Livello 3 ———
  'Formaggio Stagionato': s('dispensa', ['formaggio', 'nebbia'], ['stampo', 'onde', 'onde', 'sale'],
    [['verso', 0, 90, 70, 0.45, 0.7, 380, 7], ['bolle', 0.1, 4, 0.3, 0.4]],
    [['verso', 0, 160, 80, 0.16, 0.7, 450, 0], ['bolle', 0.02, 2, 0.08, 0.6]],
    [['soffio', 0, 1200, 300, 0.5, 0.7], ['verso', 0.05, 75, 60, 0.45, 0.6, 320, 16]],
    'La puzza è il suo veleno.'),
  'Paiolo Vagante': s('dispensa', ['pentola', 'goccia'], ['salti', 'scoppio', 'sale', 'scoppio'],
    [['metallo', 0, 52, 0.45, 0.6], ['legno', 0.18, 300, 0.6], ['legno', 0.27, 330, 0.6], ['bolle', 0.3, 5, 0.25, 0.5]],
    [['metallo', 0, 58, 0.25, 0.9], ['bolle', 0.05, 2, 0.08, 0.4]],
    [['bolle', 0, 10, 0.45, 0.6], ['metallo', 0.35, 64, 0.5, 0.6]],
    'Ribolle quando cade una briciola.'),
  'Cervo Fiorito': s('muschio', ['fiore', 'foglia'], ['anello', 'scoppio', 'anello', 'pioggia'],
    [['fiato', 0, 64, 0.3, 0.6], ['fiato', 0.22, 71, 0.5, 0.6], ['campana', 0.4, 88, 0.4, 0.25]],
    [['botto', 0, 105, 0.15, 0.7], ['legno', 0, 560, 0.7]],
    [['campana', 0, 83, 0.35, 0.4], ['campana', 0.1, 88, 0.35, 0.4], ['fiato', 0.15, 76, 0.45, 0.5]],
    'Le corna fioriscono su un amico.'),
  'Armatura Vuota': s('lanterne', ['elmo', 'scudo'], ['stampo', 'fendenti', 'cupola', 'salti'],
    [['metallo', 0, 48, 0.3, 0.7], ['metallo', 0.16, 45, 0.3, 0.7], ['verso', 0.2, 160, 150, 0.45, 0.35, 400, 5]],
    [['soffio', 0, 1500, 3500, 0.1, 0.5], ['metallo', 0.06, 53, 0.25, 0.9]],
    [['metallo', 0, 60, 0.35, 0.6], ['verso', 0, 220, 330, 0.4, 0.4, 700, 0], ['campana', 0.2, 79, 0.5, 0.4]],
    'Passa il suo scudo a chi ha vicino.'),
  'Campanaro di Ottone': s('lanterne', ['campana', 'fiamma'], ['onde', 'onde', 'onde', 'scoppio'],
    [['campana', 0, 67, 0.6, 0.7], ['campana', 0.22, 72, 0.7, 0.6]],
    [['campana', 0, 74, 0.3, 0.8], ['botto', 0, 110, 0.1, 0.4]],
    [['campana', 0, 62, 0.8, 0.7], ['campana', 0.2, 69, 0.8, 0.6], ['campana', 0.4, 65, 0.9, 0.6]],
    'I rintocchi chiamano i moccoli.'),
  'Corvo Scrivano': s('gazze', ['pergamena', 'penna'], ['pioggia', 'fendenti', 'vortice', 'pioggia'],
    [['verso', 0, 560, 400, 0.17, 0.8, 1300, 55], ['verso', 0.23, 540, 380, 0.2, 0.8, 1300, 55], ['scrocchi', 0.45, 6, 0.18, 0.3]],
    [['verso', 0, 620, 480, 0.12, 0.7, 1400, 50], ['soffio', 0, 1500, 600, 0.1, 0.4]],
    [['scrocchi', 0, 11, 0.35, 0.5], ['campana', 0.3, 84, 0.4, 0.4]],
    'Scrive una magia nuova.'),
  'Gatta Strozzina': s('gazze', ['artiglio', 'moneta'], ['stampo', 'fendenti', 'anello', 'pioggia'],
    [['verso', 0, 480, 760, 0.18, 0.7, 1500, 0], ['verso', 0.17, 760, 430, 0.3, 0.7, 1100, 0], ['monete', 0.42, 3, 0.15, 0.5]],
    [['soffio', 0, 3000, 1200, 0.09, 0.8], ['verso', 0.03, 700, 950, 0.1, 0.5, 2000, 60]],
    [['monete', 0, 5, 0.25, 0.7], ['verso', 0.2, 140, 160, 0.4, 0.6, 500, 26]],
    'Fa le fusa sopra le monete avanzate.'),
  'Oca da Guardia': s('avventori', ['penna', 'scudo'], ['salti', 'scoppio', 'cupola', 'scoppio'],
    [['verso', 0, 340, 300, 0.17, 0.9, 1100, 30], ['verso', 0.2, 370, 310, 0.24, 0.9, 1150, 30]],
    [['verso', 0, 420, 330, 0.12, 0.8, 1250, 30], ['legno', 0.04, 650, 0.6]],
    [['verso', 0, 300, 380, 0.3, 0.9, 1000, 34], ['botto', 0.1, 90, 0.2, 0.6]],
    'Ali aperte: di qui non si passa.'),
  // ——— Livello 4 ———
  'Torta a Sorpresa': s('dispensa', ['torta', 'stella'], ['stampo', 'scoppio', 'scoppio', 'scoppio'],
    [['corda', 0, 67, 0.3, 0.6], ['corda', 0.1, 71, 0.3, 0.6], ['corda', 0.2, 74, 0.3, 0.6], ['verso', 0.32, 400, 900, 0.18, 0.5, 1400, 0]],
    [['botto', 0, 100, 0.16, 0.7], ['bolle', 0, 3, 0.08, 0.5]],
    [['botto', 0, 130, 0.25, 0.8], ['soffio', 0, 3000, 900, 0.25, 0.6], ['scrocchi', 0.05, 14, 0.4, 0.5]],
    'Scoppia e sparge briciole.'),
  'Tasso Erborista': s('muschio', ['ampolla', 'foglia'], ['anello', 'fendenti', 'vortice', 'pioggia'],
    [['scrocchi', 0, 10, 0.3, 0.6], ['verso', 0.28, 170, 210, 0.2, 0.7, 650, 0]],
    [['soffio', 0, 1800, 700, 0.1, 0.6], ['verso', 0.02, 200, 140, 0.14, 0.7, 700, 24]],
    [['scrocchi', 0, 8, 0.2, 0.5], ['bolle', 0.1, 5, 0.25, 0.5], ['corda', 0.3, 79, 0.4, 0.5]],
    'Pesta le erbe e si fa più forte.'),
  'Orso Sonnacchioso': s('muschio', ['sonno', 'zampa'], ['stampo', 'onde', 'sale', 'sale'],
    [['verso', 0, 75, 95, 0.4, 0.8, 350, 22], ['soffio', 0.4, 900, 350, 0.35, 0.5]],
    [['botto', 0, 58, 0.25, 1], ['verso', 0, 130, 80, 0.2, 0.7, 420, 26]],
    [['soffio', 0, 350, 900, 0.4, 0.6], ['verso', 0.4, 80, 65, 0.45, 0.7, 320, 20], ['fiato', 0.3, 55, 0.6, 0.3]],
    'Un pisolino e si irrobustisce.'),
  'Sentinella del Faro': s('lanterne', ['raggio', 'scudo'], ['raggiera', 'raggiera', 'raggiera', 'pioggia'],
    [['corno', 0, 57, 0.22, 0.6], ['corno', 0.22, 64, 0.5, 0.7], ['campana', 0.25, 83, 0.6, 0.3]],
    [['soffio', 0, 700, 2200, 0.12, 0.5], ['metallo', 0.07, 62, 0.25, 0.9]],
    [['corno', 0, 64, 0.2, 0.6], ['corno', 0.16, 69, 0.2, 0.6], ['corno', 0.32, 76, 0.55, 0.7]],
    'Il fascio di luce rinforza chi protegge.'),
  'Procione Alchimista': s('gazze', ['ampolla', 'stella'], ['salti', 'scoppio', 'sale', 'scoppio'],
    [['legno', 0, 1300, 0.4], ['legno', 0.05, 1500, 0.4], ['legno', 0.1, 1200, 0.4], ['vetro', 0.18, 1800, 0.6], ['bolle', 0.24, 4, 0.25, 0.5]],
    [['vetro', 0, 2200, 0.7], ['bolle', 0.02, 2, 0.08, 0.5]],
    [['bolle', 0, 6, 0.3, 0.6], ['vetro', 0.25, 2600, 0.5], ['soffio', 0.25, 800, 3000, 0.3, 0.5]],
    'Aggiunge un pizzico alle tue magie.'),
  'Gazza Spadaccina': s('gazze', ['lama', 'penna'], ['fendenti', 'fendenti', 'fendenti', 'pioggia'],
    [['soffio', 0, 1800, 6000, 0.12, 0.7], ['soffio', 0.13, 1800, 6000, 0.12, 0.7], ['metallo', 0.24, 89, 0.4, 0.5]],
    [['soffio', 0, 2500, 7000, 0.08, 0.8], ['metallo', 0.05, 87, 0.15, 0.6]],
    [['metallo', 0, 84, 0.15, 0.6], ['metallo', 0.1, 89, 0.15, 0.6], ['soffio', 0.15, 1000, 6500, 0.25, 0.7]],
    'Due stiletti, affilati dalle magie.'),
  'Menestrello Stonato': s('avventori', ['nota', 'spina'], ['sale', 'scoppio', 'sale', 'pioggia'],
    [['corda', 0, 60, 0.4, 0.7], ['corda', 0.14, 66, 0.4, 0.7], ['corda', 0.28, 61, 0.5, 0.7]],
    [['corda', 0, 49, 0.3, 0.8], ['legno', 0, 500, 0.6]],
    [['corda', 0, 64, 0.35, 0.6], ['corda', 0.08, 70, 0.35, 0.6], ['corda', 0.16, 75, 0.4, 0.6], ['verso', 0.3, 330, 290, 0.35, 0.3, 900, 8]],
    'Canta male, ma a ognuno qualcosa.'),
  // ——— Livello 5 ———
  'Gran Calderone': s('dispensa', ['pentola', 'goccia'], ['sale', 'onde', 'sale', 'scoppio'],
    [['bolle', 0, 9, 0.5, 0.6], ['metallo', 0.05, 40, 0.9, 0.6], ['verso', 0.3, 130, 160, 0.3, 0.5, 500, 0]],
    [['botto', 0, 70, 0.22, 0.9], ['bolle', 0.02, 3, 0.1, 0.5]],
    [['bolle', 0, 8, 0.35, 0.7], ['campana', 0.2, 72, 0.4, 0.3]],
    'Ogni nuovo arrivato esce dalla zuppa più robusto.'),
  'Vecchia Quercia Ciarliera': s('muschio', ['ghianda', 'foglia'], ['pioggia', 'scoppio', 'anello', 'pioggia'],
    [['verso', 0, 70, 120, 0.55, 0.7, 500, 17], ['fiato', 0.35, 60, 0.6, 0.5]],
    [['botto', 0, 65, 0.25, 0.9], ['scrocchi', 0, 6, 0.15, 0.7]],
    [['fiato', 0, 55, 0.6, 0.5], ['fiato', 0.15, 62, 0.6, 0.5], ['fiato', 0.3, 67, 0.7, 0.5], ['scrocchi', 0.1, 9, 0.5, 0.3]],
    'Racconta storie che fanno crescere il bosco.'),
  'Lampionaio Gigante': s('lanterne', ['lanterna', 'scudo'], ['stampo', 'onde', 'cupola', 'scoppio'],
    [['botto', 0, 52, 0.45, 0.9], ['botto', 0.28, 52, 0.45, 0.8], ['campana', 0.45, 69, 0.6, 0.5]],
    [['botto', 0, 60, 0.25, 1], ['metallo', 0.02, 57, 0.25, 0.6]],
    [['campana', 0, 69, 0.4, 0.5], ['campana', 0.13, 74, 0.4, 0.5], ['campana', 0.26, 78, 0.4, 0.5], ['campana', 0.39, 81, 0.6, 0.6]],
    'Accende i lampioni uno a uno.'),
  'Baronessa Cornacchia': s('gazze', ['ala', 'penna'], ['anello', 'fendenti', 'vortice', 'pioggia'],
    [['verso', 0, 380, 280, 0.25, 0.8, 1000, 42], ['corno', 0.28, 58, 0.2, 0.5], ['corno', 0.46, 65, 0.4, 0.5]],
    [['soffio', 0, 1200, 400, 0.14, 0.8], ['verso', 0.03, 420, 320, 0.12, 0.6, 1100, 45]],
    [['soffio', 0, 400, 1800, 0.3, 0.6], ['verso', 0.1, 340, 390, 0.25, 0.6, 950, 40], ['campana', 0.3, 77, 0.5, 0.4]],
    'Un colpo di ventaglio e le Gazze crescono.'),
  'Drago da Salotto': s('avventori', ['fiamma', 'drago'], ['stampo', 'scoppio', 'scoppio', 'sale'],
    [['verso', 0, 150, 95, 0.55, 0.9, 700, 28], ['soffio', 0.3, 600, 2500, 0.35, 0.5]],
    [['soffio', 0, 500, 2000, 0.14, 0.9], ['botto', 0.03, 75, 0.2, 0.7]],
    [['soffio', 0, 300, 3000, 0.6, 1], ['verso', 0, 110, 80, 0.5, 0.6, 600, 33], ['scrocchi', 0.2, 12, 0.45, 0.4]],
    'Senza alzarsi, sputa fuoco sul più grosso.'),
  // ——— Livello 6 ———
  'Sua Maestà la Credenza': s('dispensa', ['anta', 'piatto'], ['stampo', 'scoppio', 'scoppio', 'pioggia'],
    [['verso', 0, 85, 230, 0.45, 0.6, 800, 24], ['botto', 0.42, 48, 0.55, 1], ['vetro', 0.5, 1900, 0.4]],
    [['botto', 0, 55, 0.28, 1], ['vetro', 0.03, 1700, 0.5]],
    [['verso', 0, 80, 260, 0.35, 0.6, 850, 22], ['vetro', 0.3, 1500, 0.6], ['vetro', 0.4, 2100, 0.6], ['vetro', 0.52, 1800, 0.6], ['botto', 0.3, 60, 0.4, 0.8]],
    'Spalanca le ante e ne esce la dispensa intera.'),
  'Grande Rospo Lunare': s('muschio', ['luna', 'goccia'], ['onde', 'onde', 'onde', 'scoppio'],
    [['verso', 0, 130, 90, 0.25, 0.9, 550, 26], ['verso', 0.3, 140, 85, 0.35, 0.9, 550, 26], ['campana', 0.55, 79, 0.7, 0.3]],
    [['botto', 0, 62, 0.25, 1], ['verso', 0, 190, 90, 0.16, 0.7, 600, 30]],
    [['verso', 0, 100, 150, 0.35, 0.8, 500, 24], ['campana', 0.2, 74, 0.8, 0.5], ['campana', 0.35, 81, 0.8, 0.5], ['bolle', 0.2, 5, 0.4, 0.35]],
    'La luna sul suo capo fa crescere lo stagno.'),
  'Faro Errante': s('lanterne', ['raggio', 'cristallo'], ['raggiera', 'raggiera', 'cupola', 'raggiera'],
    [['corno', 0, 38, 0.7, 0.9], ['botto', 0.1, 46, 0.4, 0.6], ['botto', 0.45, 46, 0.4, 0.6]],
    [['botto', 0, 50, 0.3, 1], ['campana', 0.03, 62, 0.4, 0.6]],
    [['corno', 0, 45, 0.7, 0.7], ['campana', 0.15, 74, 0.8, 0.5], ['campana', 0.28, 81, 0.8, 0.5], ['soffio', 0, 500, 4000, 0.6, 0.4]],
    'La sua ultima luce protegge tutti.'),
  'Re dei Borsaioli': s('gazze', ['corona', 'moneta'], ['pioggia', 'fendenti', 'vortice', 'scoppio'],
    [['corno', 0, 62, 0.14, 0.6], ['corno', 0.15, 62, 0.14, 0.6], ['corno', 0.3, 69, 0.45, 0.7], ['monete', 0.35, 7, 0.35, 0.6]],
    [['soffio', 0, 2000, 6000, 0.09, 0.8], ['monete', 0.05, 3, 0.08, 0.6]],
    [['soffio', 0, 3500, 500, 0.35, 0.7], ['monete', 0.25, 10, 0.4, 0.7], ['corno', 0.45, 55, 0.35, 0.5]],
    'Sfila l’attacco al più forte e se lo tiene.'),
  // ——— Gettoni ———
  Briciola: s('dispensa', 'briciola', ['salti', 'scoppio', 'salti', 'pioggia'],
    [['verso', 0.02, 1000, 1500, 0.1, 0.6, 2400, 0]],
    [['legno', 0, 1400, 0.7], ['scrocchi', 0, 2, 0.04, 0.5]],
    [['verso', 0, 1200, 1700, 0.08, 0.6, 2600, 0]],
    'Piccola, ma conta.'),
  Moccolo: s('lanterne', ['fiamma', 'elmo'], ['sale', 'scoppio', 'cupola', 'sale'],
    [['soffio', 0.02, 800, 3000, 0.12, 0.6], ['campana', 0.1, 98, 0.25, 0.5]],
    [['metallo', 0, 93, 0.1, 0.6], ['soffio', 0, 2000, 800, 0.08, 0.5]],
    [['campana', 0, 91, 0.25, 0.6], ['metallo', 0.02, 84, 0.2, 0.4]],
    'Una fiammella che fa la guardia.'),
  ...CREATURE_NUOVE,
};

/** Magie e poteri hanno un solo momento: quando si usano. */
export interface Sortilegio {
  stile: Stile;
  forma: Forma;
  con?: Forma;
  gesto: Gesto;
  suono: Ricetta;
  racconto: string;
}

const m = (stile: Stile, forme: Forma | [Forma, Forma], gesto: Gesto, suono: Ricetta, racconto: string): Sortilegio => {
  const [forma, con] = Array.isArray(forme) ? forme : [forme, undefined];
  return { stile, forma, ...(con ? { con } : {}), gesto, suono, racconto };
};

export const MAGIE: Record<string, Sortilegio> = {
  'Zuppa Bollente': m('dispensa', ['fiamma', 'goccia'], 'sale', [['bolle', 0, 8, 0.4, 0.6], ['soffio', 0.1, 500, 2500, 0.4, 0.6]], 'La zuppa ribolle e dà grinta.'),
  'Pane di Ieri': m('dispensa', ['pane', 'briciola'], 'scoppio', [['scrocchi', 0, 12, 0.22, 0.8], ['corda', 0.18, 64, 0.3, 0.5]], 'Due fette, due creature.'),
  'Campanella di Servizio': m('avventori', ['campana', 'nota'], 'onde', [['campana', 0, 91, 0.3, 0.6], ['campana', 0.11, 91, 0.3, 0.6], ['campana', 0.22, 91, 0.6, 0.7]], 'Tre trilli e arriva la comanda.'),
  'Coperchio di Rame': m('dispensa', ['scudo', 'pentola'], 'cupola', [['metallo', 0, 50, 0.7, 0.9], ['botto', 0, 90, 0.2, 0.5]], 'Un coperchio fa da scudo.'),
  Brindisi: m('avventori', ['ampolla', 'goccia'], 'scoppio', [['vetro', 0, 1900, 0.8], ['vetro', 0.06, 2300, 0.7], ['bolle', 0.1, 5, 0.3, 0.4], ['corda', 0.15, 69, 0.4, 0.4]], 'Alla salute di ogni fazione.'),
  'Lanterna dei Desideri': m('lanterne', ['lanterna', 'stella'], 'anello', [['campana', 0, 76, 0.6, 0.5], ['campana', 0.14, 83, 0.6, 0.5], ['campana', 0.28, 88, 0.8, 0.6]], 'Tre fiammelle, tre desideri.'),
  'Lievito di Luna': m('muschio', ['luna', 'goccia'], 'onde', [['fiato', 0, 60, 0.3, 0.5], ['fiato', 0.2, 67, 0.3, 0.5], ['fiato', 0.4, 72, 0.5, 0.6], ['bolle', 0.1, 7, 0.6, 0.4]], 'Gonfia la salute come un impasto.'),
  'Ricetta Segreta': m('avventori', ['pergamena', 'cristallo'], 'vortice', [['scrocchi', 0, 7, 0.16, 0.4], ['corda', 0.15, 62, 0.4, 0.5], ['corda', 0.23, 68, 0.4, 0.5], ['corda', 0.31, 73, 0.6, 0.5], ['soffio', 0.2, 600, 3000, 0.4, 0.4]], 'Il profumo disegna una copia.'),
};

export const POTERI: Record<string, Sortilegio> = {
  Mestolata: m('dispensa', ['mestolo', 'goccia'], 'scoppio', [['legno', 0, 450, 0.9], ['metallo', 0.02, 62, 0.35, 0.6], ['legno', 0.18, 520, 0.9], ['metallo', 0.2, 67, 0.4, 0.6]], 'Due mestolate, una a sinistra e una a destra.'),
  Oroscopo: m('lanterne', ['stella', 'occhio'], 'anello', [['verso', 0, 390, 370, 0.25, 0.9, 500, 0], ['verso', 0.38, 390, 340, 0.45, 0.9, 500, 0], ['campana', 0.5, 96, 0.5, 0.25]], 'Il gufo legge le stelle.'),
  Sottosopra: m('muschio', ['corona', 'foglia'], 'vortice', [['verso', 0, 210, 150, 0.14, 0.8, 800, 34], ['soffio', 0.12, 400, 2500, 0.18, 0.5], ['soffio', 0.3, 2500, 400, 0.18, 0.5], ['verso', 0.48, 150, 230, 0.16, 0.8, 800, 34]], 'Un gracidio e tutto si capovolge.'),
  'Alla carica!': m('avventori', ['zanna', 'spina'], 'raggiera', [['corno', 0, 50, 0.18, 0.8], ['corno', 0.18, 57, 0.6, 0.9], ['botto', 0.18, 65, 0.4, 0.7], ['verso', 0.5, 120, 160, 0.25, 0.5, 600, 30]], 'Il corno di Grufolo.'),
  'Testa o croce': m('gazze', ['moneta', 'penna'], 'salti', [['metallo', 0, 96, 0.12, 0.6], ['metallo', 0.09, 96, 0.12, 0.5], ['metallo', 0.18, 96, 0.12, 0.45], ['metallo', 0.27, 96, 0.12, 0.4], ['metallo', 0.42, 93, 0.45, 0.7]], 'La moneta gira in aria.'),
  'Dalla cantina': m('dispensa', ['botte', 'ampolla'], 'sale', [['botto', 0, 100, 0.2, 0.7], ['botto', 0.16, 85, 0.25, 0.7], ['bolle', 0.3, 7, 0.35, 0.6]], 'Dalla botte sale una bottiglia buona.'),
  'Pentole addosso': m('lanterne', ['pentola', 'scudo'], 'cupola', [['metallo', 0, 55, 0.3, 0.7], ['metallo', 0.11, 62, 0.3, 0.7], ['metallo', 0.22, 58, 0.6, 0.8]], 'Un’altra pentola sull’armatura.'),
  'Conto in sospeso': m('avventori', ['nebbia', 'moneta'], 'sale', [['soffio', 0, 700, 300, 0.6, 0.6], ['fiato', 0.1, 57, 0.5, 0.3], ['monete', 0.45, 2, 0.15, 0.6]], 'Dalla nebbia tintinna una moneta.'),
  ...POTERI_NUOVI,
};

/** Le dieci carte forti con una scena propria: tutte quelle di livello 5 e 6, più la Torta. */
export interface Scena {
  /** La frase che compare sotto il nome. */
  motto: string;
  /** L'elemento disegnato solo per questa scena (vedi effetti-carte.css). */
  quadro: string;
  suono: Ricetta;
  /** Parte anche nello scontro, quando l'abilità scatta. */
  nelloScontro: boolean;
}

export const SCENE: Record<string, Scena> = {
  'Sua Maestà la Credenza': { motto: 'La dispensa si spalanca!', quadro: 'ante', nelloScontro: true,
    suono: [['verso', 0, 75, 240, 0.5, 0.6, 850, 22], ['botto', 0.45, 45, 0.7, 1], ['vetro', 0.55, 1500, 0.5], ['vetro', 0.66, 2100, 0.5], ['corno', 0.6, 50, 0.6, 0.5], ['corno', 0.6, 57, 0.6, 0.4]] },
  'Grande Rospo Lunare': { motto: 'Sorge la luna sullo stagno', quadro: 'luna-piena', nelloScontro: false,
    suono: [['fiato', 0, 50, 1.2, 0.4], ['campana', 0.15, 74, 1, 0.5], ['campana', 0.35, 81, 1, 0.5], ['verso', 0.55, 120, 80, 0.45, 0.9, 500, 24], ['bolle', 0.3, 6, 0.8, 0.3]] },
  'Faro Errante': { motto: 'L’ultima luce veglia su tutti', quadro: 'fascio', nelloScontro: true,
    suono: [['corno', 0, 38, 0.9, 0.9], ['corno', 0.5, 45, 0.8, 0.6], ['campana', 0.4, 74, 1, 0.5], ['campana', 0.55, 81, 1, 0.4], ['soffio', 0.1, 400, 4000, 0.9, 0.3]] },
  'Re dei Borsaioli': { motto: 'Ciò che è tuo è suo', quadro: 'bottino', nelloScontro: true,
    suono: [['corno', 0, 62, 0.14, 0.7], ['corno', 0.16, 62, 0.14, 0.7], ['corno', 0.32, 69, 0.55, 0.8], ['botto', 0.32, 70, 0.4, 0.7], ['monete', 0.45, 14, 0.7, 0.6]] },
  'Gran Calderone': { motto: 'La zuppa è servita', quadro: 'zuppa', nelloScontro: false,
    suono: [['bolle', 0, 18, 1, 0.6], ['metallo', 0.1, 38, 1.1, 0.7], ['verso', 0.4, 120, 170, 0.4, 0.5, 500, 0], ['campana', 0.7, 72, 0.6, 0.4]] },
  'Vecchia Quercia Ciarliera': { motto: 'C’era una volta un bosco…', quadro: 'cerchi', nelloScontro: false,
    suono: [['verso', 0, 65, 115, 0.6, 0.7, 500, 17], ['fiato', 0.3, 55, 0.8, 0.5], ['fiato', 0.45, 62, 0.8, 0.5], ['fiato', 0.6, 67, 0.8, 0.5], ['scrocchi', 0.1, 14, 0.9, 0.3]] },
  'Lampionaio Gigante': { motto: 'Che si accendano i lampioni', quadro: 'lampioni', nelloScontro: true,
    suono: [['botto', 0, 52, 0.45, 0.9], ['campana', 0.2, 69, 0.6, 0.5], ['campana', 0.36, 74, 0.6, 0.5], ['campana', 0.52, 78, 0.6, 0.5], ['campana', 0.68, 81, 0.9, 0.6]] },
  'Baronessa Cornacchia': { motto: 'La Baronessa apre il ventaglio', quadro: 'ventaglio', nelloScontro: false,
    suono: [['soffio', 0, 300, 2200, 0.5, 0.7], ['verso', 0.4, 390, 270, 0.3, 0.8, 1000, 42], ['corno', 0.55, 58, 0.25, 0.5], ['corno', 0.75, 65, 0.5, 0.6]] },
  'Drago da Salotto': { motto: 'Non fatemi alzare', quadro: 'vampata', nelloScontro: true,
    suono: [['verso', 0, 170, 85, 0.7, 0.9, 700, 28], ['soffio', 0.45, 300, 3200, 0.7, 1], ['botto', 0.5, 55, 0.6, 0.8], ['scrocchi', 0.6, 16, 0.7, 0.4]] },
  'Torta a Sorpresa': { motto: 'Sorpresa!', quadro: 'coriandoli', nelloScontro: true,
    suono: [['corda', 0, 67, 0.3, 0.6], ['corda', 0.12, 71, 0.3, 0.6], ['corda', 0.24, 74, 0.3, 0.6], ['botto', 0.4, 120, 0.3, 1], ['soffio', 0.4, 4000, 900, 0.4, 0.6], ['scrocchi', 0.45, 20, 0.7, 0.5]] },
  ...SCENE_NUOVE,
};
