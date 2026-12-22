// État du joueur. En démo, tout vit dans le navigateur ; en ligne, c'est une copie locale de ce que renvoie le serveur.
import { GPS, PILOTES, PIL, ECURIES, REGIONS } from './data.js';
import { simulerGP } from './simulation.js';
import { OFFERTS, compterF1 } from './scoring.js';
import { CONFIG } from './config.js';

export const EN_LIGNE = !!CONFIG.supabaseUrl;
const CLE = EN_LIGNE ? 'front-row.ligne' : 'front-row.v2';
export const DELAI = (2 * 24 + 14) * 3600e3; // démo : les pronos ferment dans 2 j 14 h

/** Démo : répartit un total sur 7 GP, le dernier gain étant fixé. */
const passe = (total, dernier) => {
  const h = Array(6).fill(Math.floor((total - dernier) / 6));
  h[0] += total - dernier - h.reduce((a, b) => a + b, 0);
  return [...h, dernier];
};
const pote = (nom, c, total, dernier) => ({ id: nom.toLowerCase(), nom, c, hist: passe(total, dernier) });
const moi = (c, total, dernier) => ({ id: 'moi', c, hist: passe(total, dernier) });

const groupesDemo = () => [
  { id: 'dimanche', nom: 'Les potes du dimanche', emoji: '🏁', image: null, mien: true, code: 'FR-7K2Q', regles: { bonus: true, sprint: true }, lu: 1,
    membres: [pote('Hugo', 'citron', 142, 18), moi('soft', 138, 24), pote('Inès', 'white', 97, 11), pote('Malo', 'soft', 81, 12),
      pote('Jade', 'citron', 74, 4), pote('Tom', 'lilac', 60, 9), pote('Nina', 'soft', 52, 7), pote('Sam', 'citron', 41, 3)],
    chat: [{ sys: 'Hugo a posé son call pour Monaco' }, { de: 'Hugo', c: 'citron', t: 'Monaco, qui ose autre chose que pole = victoire ?' },
      { de: 'moi', t: "Je tente Leclerc P1. Faut bien que quelqu'un y croie." },
      { de: 'Inès', c: 'soft', call: ['norris', 'leclerc', 'verstappen'], ose: 3, jamais: 2 },
      { de: 'Malo', c: 'lilac', t: 'Rappel : celui qui finit lanterne rouge paie les croissants.' }] },
  { id: 'coloc', nom: 'Coloc F1', emoji: '🛋️', image: null, mien: false, code: 'FR-C0LC', regles: { bonus: true, sprint: true }, lu: 0,
    membres: [moi('citron', 96, 24), pote('Hélène', 'citron', 88, 14), pote('Lou', 'soft', 71, 9), pote('Idris', 'lilac', 64, 16), pote('Zoé', 'white', 39, 5)],
    chat: [{ de: 'Lou', c: 'soft', t: 'Le perdant de Monaco fait la vaisselle.' }] },
];

const semaine = () => ({ calls: { qualifs: null, sprint: null, course: null }, bonus: {}, paris: [], pose: false, offerts: OFFERTS, deadline: Date.now() + DELAI });

function initial() {
  const s = {
    onboarde: false, pseudo: '', photo: null, casque: 'content', interets: [], manche: EN_LIGNE ? 0 : 7, solde: EN_LIGNE ? 0 : 420, points: EN_LIGNE ? 0 : 138,
    semaine: semaine(), resultats: [], champ: { pilotes: null, constructeurs: null }, grille28: null,
    groupes: EN_LIGNE ? [] : groupesDemo(), zone: null, joueurs: [], reglages: { rappel: true, resultats: true, messages: true },
    pointsF1: Object.fromEntries(PILOTES.map((p) => [p.id, 0])), notifsLues: false, reactions: {}, session: null,
  };
  if (!EN_LIGNE) for (let i = 0; i < s.manche; i++) compterF1(s.pointsF1, simulerGP(GPS[i].s));
  return s;
}

export const classementPilotes = () => Object.keys(S.pointsF1).sort((a, b) => S.pointsF1[b] - S.pointsF1[a] || PIL[b].f - PIL[a].f);

export function classementEcuries(points = S.pointsF1) {
  const t = Object.fromEntries(ECURIES.map((e) => [e.id, 0]));
  for (const [id, v] of Object.entries(points)) t[PIL[id].e] += v;
  return Object.keys(t).sort((a, b) => t[b] - t[a]);
}
export const nouvelleSemaine = semaine;

function lire() {
  try {
    const s = JSON.parse(localStorage.getItem(CLE));
    if (s) return s;
    const v1 = EN_LIGNE ? null : JSON.parse(localStorage.getItem('front-row.v1'));
    if (!v1) return null;
    // Ancienne version : plus de type de groupe ni de joker
    const { jokers, ...reste } = v1;
    delete reste.semaine.joker;
    reste.groupes = reste.groupes.map(({ type, regles: { joker, ...regles }, ...g }) => ({ ...g, image: null, mien: true, lu: g.chat.length, regles }));
    return { ...initial(), ...reste, points: reste.resultats.reduce((t, r) => t + r.total, 138) };
  } catch { return null; }
}
export let S = lire() || initial();
export function save() {
  try { localStorage.setItem(CLE, JSON.stringify(S)); return true; } catch { return false; /* navigation privée ou mémoire pleine */ }
}
export function reset() { S = initial(); try { localStorage.removeItem('front-row.v1'); } catch { /* rien */ } save(); }

export const gp = () => GPS[S.manche];
export const fini = () => S.manche >= GPS.length;
export const ferme = () => Date.now() >= S.semaine.deadline;
export const total = (m) => m.hist.reduce((a, b) => a + b, 0);
export const nomDe = (m) => (m.id === 'moi' ? S.pseudo || 'Toi' : m.nom);
export const nbMessages = (g) => g.messages ?? g.chat.length;
export const nonLus = (g) => Math.max(0, nbMessages(g) - (g.lu || 0));

/** Classement d'un groupe, avec le mouvement depuis le GP d'avant. */
export function classement(g) {
  const avant = [...g.membres].sort((a, b) => total(b) - b.hist.at(-1) - (total(a) - a.hist.at(-1)));
  return [...g.membres].sort((a, b) => total(b) - total(a)).map((m, i) => ({ ...m, place: i + 1, total: total(m), mvt: avant.indexOf(m) - i }));
}
export const maPlace = (g) => classement(g).find((m) => m.id === 'moi');

// --- Classements région / pays / monde (démo : joueurs fictifs) ---
const PRENOMS = 'Anaïs Bilal Chloé Dario Élise Farid Gaël Hana Ilyes Juliette Kenzo Louise Mathis Noémie Oscar Paola Quentin Rosa Sacha Théa Ugo Valentine Wassim Yanis Zélie Aki Bruna Caio Dina Emil Freya Giulia Hiro Ivana Jack Kaya Liam Mei Nils Olga'.split(' ');
export function activerZone(pays, region) {
  S.zone = { pays, region };
  if (EN_LIGNE) return;
  const ailleurs = ['IT', 'GB', 'BR', 'JP', 'ES', 'NL', 'US', 'AU'].filter((p) => p !== pays), autres = (REGIONS[pays] || []).filter((r) => r !== region);
  S.joueurs = PRENOMS.map((nom, i) => {
    const local = i % 3 === 0, chezMoi = local || i % 3 === 1;
    return { nom, c: ['citron', 'lilac', 'soft', 'white'][i % 4], points: 35 + ((i * 61) % 197), pays: chezMoi ? pays : ailleurs[i % ailleurs.length], region: local ? region : chezMoi ? autres[i % (autres.length || 1)] || '' : '' };
  });
}
export function classementZone(z) {
  const l = S.joueurs.filter((j) => z === 'monde' || (j.pays === S.zone.pays && (z === 'pays' || j.region === S.zone.region)));
  return [...l, { moi: true, nom: S.pseudo || 'Toi', c: 'citron', points: S.points, pays: S.zone.pays, region: S.zone.region }].sort((a, b) => b.points - a.points).map((j, i) => ({ ...j, place: i + 1 }));
}
