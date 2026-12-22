// État du joueur, gardé dans le navigateur (localStorage). Pas de serveur dans cette version.
import { GPS, PILOTES, PIL, ECURIES } from './data.js';
import { simulerGP, classer } from './simulation.js';
import { OFFERTS } from './scoring.js';

const CLE = 'front-row.v1';
export const DELAI = (2 * 24 + 14) * 3600e3; // « Tour de formation dans 2 j 14 h »
const BAREME_F1 = [25, 18, 15, 12, 10, 8, 6, 4, 2, 1];
const BAREME_SPRINT = [8, 7, 6, 5, 4, 3, 2, 1];

/** Répartit un total sur 7 GP, le dernier gain étant fixé. */
const passe = (total, dernier) => {
  const h = Array(6).fill(Math.floor((total - dernier) / 6));
  h[0] += total - dernier - h.reduce((a, b) => a + b, 0);
  return [...h, dernier];
};
const pote = (nom, c, total, dernier) => ({ id: nom.toLowerCase(), nom, c, hist: passe(total, dernier) });
const moi = (c, total, dernier) => ({ id: 'moi', c, hist: passe(total, dernier) });

const groupesDemo = () => [
  { id: 'dimanche', nom: 'Les potes du dimanche', emoji: '🏁', type: 'potes', code: 'FR-7K2Q', regles: { bonus: true, sprint: true, joker: true },
    membres: [pote('Hugo', 'citron', 142, 18), moi('soft', 138, 24), pote('Inès', 'white', 97, 11), pote('Malo', 'soft', 81, 12),
      pote('Jade', 'citron', 74, 4), pote('Tom', 'lilac', 60, 9), pote('Nina', 'soft', 52, 7), pote('Sam', 'citron', 41, 3)],
    chat: [{ sys: 'Hugo a posé son call pour Monaco' }, { de: 'Hugo', c: 'citron', t: 'Monaco, qui ose autre chose que pole = victoire ?' },
      { de: 'moi', t: "Je tente Leclerc P1. Faut bien que quelqu'un y croie." },
      { de: 'Inès', c: 'soft', call: ['norris', 'leclerc', 'verstappen'], ose: 3, jamais: 2 },
      { de: 'Malo', c: 'lilac', t: 'Rappel : celui qui finit lanterne rouge paie les croissants.' }] },
  { id: 'coloc', nom: 'Coloc F1', emoji: '🛋️', type: 'potes', code: 'FR-C0LC', regles: { bonus: true, sprint: true, joker: false },
    membres: [moi('citron', 96, 24), pote('Hélène', 'citron', 88, 14), pote('Lou', 'soft', 71, 9), pote('Idris', 'lilac', 64, 16), pote('Zoé', 'white', 39, 5)],
    chat: [{ de: 'Lou', c: 'soft', t: 'Le perdant de Monaco fait la vaisselle.' }] },
  { id: 'famille', nom: 'La famille', emoji: '🏠', type: 'famille', code: 'FR-FAM1', regles: { bonus: true, sprint: false, joker: false },
    membres: [pote('Papa', 'lilac', 104, 13), moi('citron', 92, 24), pote('Mamie', 'soft', 77, 21), pote('Léo', 'white', 45, 6)], chat: [] },
];

const semaine = () => ({ calls: { qualifs: null, sprint: null, course: null }, bonus: {}, paris: [], pose: false, offerts: OFFERTS, joker: null, deadline: Date.now() + DELAI });

function initial() {
  const s = {
    onboarde: false, pseudo: '', casque: 'content', interets: [], manche: 7, solde: 420,
    semaine: semaine(), resultats: [], champ: { pilotes: null, constructeurs: null }, grille28: null,
    groupes: groupesDemo(), jokers: [], reglages: { rappel: true, resultats: true, messages: true },
    pointsF1: Object.fromEntries(PILOTES.map((p) => [p.id, 0])), notifsLues: false, reactions: {},
  };
  for (let i = 0; i < s.manche; i++) compterF1(s, simulerGP(GPS[i].s));
  return s;
}

export function compterF1(s, r) {
  r.course.forEach((id, i) => { if (!r.abandons.includes(id)) s.pointsF1[id] += BAREME_F1[i] || 0; });
  r.sprint?.forEach((id, i) => { s.pointsF1[id] += BAREME_SPRINT[i] || 0; });
}
export const classementPilotes = () => Object.keys(S.pointsF1).sort((a, b) => S.pointsF1[b] - S.pointsF1[a]);
export function classementEcuries() {
  const t = Object.fromEntries(ECURIES.map((e) => [e.id, 0]));
  for (const [id, v] of Object.entries(S.pointsF1)) t[PIL[id].e] += v;
  return Object.keys(t).sort((a, b) => t[b] - t[a]);
}
export const nouvelleSemaine = semaine;
export { classer };

function lire() {
  try { return JSON.parse(localStorage.getItem(CLE)); } catch { return null; }
}
export let S = lire() || initial();
export function save() {
  try { localStorage.setItem(CLE, JSON.stringify(S)); } catch { /* navigation privée : on continue sans mémoire */ }
}
export function reset() { S = initial(); save(); }

export const gp = () => GPS[S.manche];
export const fini = () => S.manche >= GPS.length;
export const ferme = () => Date.now() >= S.semaine.deadline;
export const total = (m) => m.hist.reduce((a, b) => a + b, 0);
export const nomDe = (m) => (m.id === 'moi' ? S.pseudo || 'Toi' : m.nom);

/** Classement d'un groupe, avec le mouvement depuis le GP d'avant. */
export function classement(g) {
  const avant = [...g.membres].sort((a, b) => total(b) - b.hist.at(-1) - (total(a) - a.hist.at(-1)));
  return [...g.membres].sort((a, b) => total(b) - total(a)).map((m, i) => ({ ...m, place: i + 1, total: total(m), mvt: avant.indexOf(m) - i }));
}
export const maPlace = (g) => classement(g).find((m) => m.id === 'moi');
export const mesPoints = () => total(S.groupes[0]?.membres.find((m) => m.id === 'moi') || { hist: [0] });
