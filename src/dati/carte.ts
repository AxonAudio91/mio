// Testi e numeri delle carte nascono da docs/dati/carte.json: il motore li legge da qui.
import dati from '../../docs/dati/carte.json';

export const CARTE = dati;
export type Creatura = (typeof dati.creature)[number];
export type Eroe = (typeof dati.eroi)[number];
