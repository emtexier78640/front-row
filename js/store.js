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
const pote = (nom, casque, total, dernier) => ({ id: nom.toLowerCase(), nom, casque, hist: passe(total, dernier) });
const moi = (total, dernier) => ({ id: 'moi', hist: passe(total, dernier) });

/** Démo : une heure de ce matin (ou d'hier si elle n'est pas encore passée). */
const heure = (h) => { const [a, b] = h.split(':'), d = new Date(); d.setHours(a, b, 0, 0); if (d > new Date()) d.setDate(d.getDate() - 1); return +d; };
const groupesDemo = () => [
  { id: 'dimanche', nom: 'Les potes du dimanche', emoji: '🏁', image: null, mien: true, code: 'FR-7K2Q', enjeu: 'Le dernier paie les croissants', regles: { sprint: true }, lu: 1,
    membres: [pote('Hugo', 'norris', 142, 18), moi(138, 24), pote('Inès', 'antonelli', 97, 11), pote('Malo', 'verstappen', 81, 12),
      pote('Jade', 'colapinto', 74, 4), pote('Tom', 'sainz', 60, 9), pote('Nina', 'hamilton', 52, 7), pote('Sam', 'hulkenberg', 41, 3)],
    chat: [{ h: heure('09:12'), sys: 'Hugo et Inès ont fait leurs pronos' }, { h: heure('09:14'), de: 'Hugo', t: 'Monaco, qui ose autre chose que pole = victoire ?' },
      { h: heure('09:20'), de: 'moi', t: "Je tente Leclerc P1. Faut bien que quelqu'un y croie." },
      { h: heure('09:31'), de: 'Inès', call: ['norris', 'leclerc', 'verstappen'], ose: 3, jamais: 2 },
      { h: heure('09:42'), de: 'Malo', t: 'Rappel : celui qui finit dernier paie les croissants.' }] },
  { id: 'coloc', nom: 'La coloc', emoji: '🛋️', image: null, mien: false, code: 'FR-C0LC', enjeu: '', regles: { sprint: true }, lu: 0,
    membres: [moi(96, 24), pote('Hélène', 'russell', 88, 14), pote('Lou', 'gasly', 71, 9), pote('Idris', 'bearman', 64, 16), pote('Zoé', 'alonso', 39, 5)],
    chat: [{ h: heure('18:05'), de: 'Lou', t: 'Le perdant de Monaco fait la vaisselle.' }] },
];

const semaine = () => ({ calls: { qualifs: null, sprint: null, course: null }, paris: [], pose: false, offerts: OFFERTS, deadline: Date.now() + DELAI });

function initial() {
  const s = {
    onboarde: false, pseudo: '', photo: null, casque: 'content', interets: [], prefere: null, ecurie: null, manche: EN_LIGNE ? 0 : 7, solde: EN_LIGNE ? 0 : 420, points: EN_LIGNE ? 0 : 138,
    semaine: semaine(), resultats: [], avant: EN_LIGNE ? [] : passe(138, 24), champ: { pilotes: null, constructeurs: null }, grille28: null,
    groupes: EN_LIGNE ? [] : groupesDemo(), bloques: [], essai: null, zone: null, joueurs: [], reglages: { rappel: true, resultats: true, messages: true },
    pointsF1: Object.fromEntries(PILOTES.map((p) => [p.id, 0])), notifsLues: false, reactions: {}, session: null,
  };
  if (!EN_LIGNE) for (let i = 0; i < s.manche; i++) compterF1(s.pointsF1, simulerGP(GPS[i].s));
  return s;
}

export const classementPilotes = () => Object.keys(S.pointsF1).filter((id) => PIL[id] && !PIL[id].reserve).sort((a, b) => S.pointsF1[b] - S.pointsF1[a] || PIL[b].f - PIL[a].f);

export function classementEcuries(points = S.pointsF1) {
  const t = Object.fromEntries(ECURIES.map((e) => [e.id, 0]));
  for (const [id, v] of Object.entries(points)) t[PIL[id].e] += v;
  return Object.keys(t).sort((a, b) => t[b] - t[a]);
}
export const nouvelleSemaine = semaine;

/** Anciennes sauvegardes : plus de bonus, une heure par message, un perso par membre. */
function migrer(s) {
  delete s.semaine.bonus;
  const demo = groupesDemo();
  for (const g of s.groupes) {
    delete g.regles.bonus;
    const modele = demo.find((x) => x.id === g.id);
    g.enjeu ??= '';
    for (const m of g.membres) m.casque ??= modele?.membres.find((x) => x.id === m.id)?.casque ?? 'content';
  }
  return { ...initial(), ...s, reglages: { ...initial().reglages, ...s.reglages } };
}
function lire() {
  try {
    const s = JSON.parse(localStorage.getItem(CLE));
    if (s) return migrer(s);
    const v1 = EN_LIGNE ? null : JSON.parse(localStorage.getItem('front-row.v1'));
    if (!v1) return null;
    // Ancienne version : plus de type de groupe ni de joker
    const { jokers, ...reste } = v1;
    delete reste.semaine.joker;
    reste.groupes = reste.groupes.map(({ type, regles: { joker, ...regles }, ...g }) => ({ ...g, image: null, mien: true, lu: g.chat.length, regles }));
    return migrer({ ...initial(), ...reste, points: reste.resultats.reduce((t, r) => t + r.total, 138) });
  } catch { return null; }
}
export let S = lire() || initial();
export function save() {
  try { localStorage.setItem(CLE, JSON.stringify(S)); return true; } catch { return false; /* navigation privée ou mémoire pleine */ }
}
export function reset() { S = initial(); try { localStorage.removeItem('front-row.v1'); } catch { /* rien */ } save(); }

export const gp = () => GPS[S.manche];
/** Dernier GP couru (les annulés ne comptent pas), ou -1. */
export const dernierGP = () => { let i = S.manche - 1; while (S.annules?.includes(i)) i--; return i; };
export const fini = () => S.manche >= GPS.length;
export const ferme = () => Date.now() >= S.semaine.deadline;
/** Points gagnés sur un GP déjà couru (undefined si on n'en sait rien). */
export const pointsDe = (i) => S.resultats.find((r) => r.manche === i)?.total ?? S.avant[i];
export const total = (m) => m.hist.reduce((a, b) => a + b, 0);
export const nomDe = (m) => (m.id === 'moi' ? S.pseudo || 'Toi' : m.nom);
export const nbMessages = (g) => g.messages ?? g.chat.length;
export const nonLus = (g) => Math.max(0, nbMessages(g) - (g.lu || 0));
/** Dernier message affichable, et groupes rangés du plus récent au plus ancien. */
export const dernierMessage = (g) => g.chat.at(-1);
export const chatsRecents = () => [...S.groupes].sort((a, b) => (dernierMessage(b)?.h || 0) - (dernierMessage(a)?.h || 0));

/** Classement d'un groupe sur le dernier GP couru : c'est ce que montre l'onglet du Grand Prix. */
export const classementGP = (g) => [...g.membres].sort((a, b) => b.hist.at(-1) - a.hist.at(-1) || total(b) - total(a)).map((m, i) => ({ ...m, place: i + 1, total: m.hist.at(-1) }));
/** Classement d'un groupe sur la saison, avec le mouvement depuis le GP d'avant. */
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
    return { nom, casque: PILOTES[(i * 5) % PILOTES.length].id, points: 35 + ((i * 61) % 197), pays: chezMoi ? pays : ailleurs[i % ailleurs.length], region: local ? region : chezMoi ? autres[i % (autres.length || 1)] || '' : '' };
  });
}
export function classementZone(z) {
  const l = S.joueurs.filter((j) => z === 'monde' || (j.pays === S.zone.pays && (z === 'pays' || j.region === S.zone.region)));
  return [...l, { moi: true, nom: S.pseudo || 'Toi', points: S.points, pays: S.zone.pays, region: S.zone.region }].sort((a, b) => b.points - a.points).map((j, i) => ({ ...j, place: i + 1 }));
}
