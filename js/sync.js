// Lien avec le serveur (Supabase). Sans effet tant que js/config.js est vide.
import { CONFIG } from './config.js';
import { S, save, EN_LIGNE } from './store.js';
import { compterF1, OFFERTS } from './scoring.js';
import { GPS, PILOTES, ajouterRemplacants } from './data.js';

const CLE = 'front-row.session';
let session = null;
try { session = JSON.parse(localStorage.getItem(CLE)); } catch { /* pas de session */ }
export const connecte = () => !!session;

async function requete(chemin, corps, { jeton, methode = 'POST' } = {}) {
  let r;
  try {
    r = await fetch(CONFIG.supabaseUrl + chemin, { method: methode, headers: { apikey: CONFIG.supabaseCle, 'Content-Type': 'application/json', ...(jeton ? { Authorization: `Bearer ${jeton}` } : {}) }, body: JSON.stringify(corps) });
  } catch { throw new Error('Pas de connexion, réessaie dans un instant'); }
  const texte = await r.text();
  let d = null;
  try { d = texte ? JSON.parse(texte) : null; } catch { /* réponse vide ou inattendue */ }
  if (!r.ok) throw Object.assign(new Error(message(d, r.status)), { status: r.status });
  return d;
}
// Les messages écrits par nos fonctions SQL portent le code P0001 ; le reste est trop technique pour être affiché.
const message = (d, status) => (d?.code === 'P0001' ? d.message : status === 429 ? 'Trop d\'essais, attends un peu' : status === 403 && d?.error_code === 'otp_expired' ? 'Code faux ou expiré' : "Ça n'a pas marché, réessaie");

function ouvrir(d) {
  session = { acces: d.access_token, renouvellement: d.refresh_token, fin: Date.now() + (d.expires_in - 60) * 1000 };
  localStorage.setItem(CLE, JSON.stringify(session));
}
function fermerSession() { session = null; localStorage.removeItem(CLE); }
let enCours = null;
async function jeton() {
  if (!session) throw new Error('Reconnecte-toi');
  if (Date.now() < session.fin) return session.acces;
  // Un seul renouvellement à la fois : le jeton de renouvellement ne sert qu'une fois
  enCours ??= requete('/auth/v1/token?grant_type=refresh_token', { refresh_token: session.renouvellement }).then(ouvrir).catch((e) => { if (e.status === 400 || e.status === 401) fermerSession(); throw e; }).finally(() => { enCours = null; });
  await enCours;
  return session.acces;
}
export const appel = async (fn, args = {}) => requete(`/rest/v1/rpc/${fn}`, args, { jeton: await jeton() });

// --- Compte ---
export async function inscrire() { if (!session) ouvrir(await requete('/auth/v1/signup', { data: {} })); await profil(); }
export const profil = () => appel('enregistrer_profil', { p_pseudo: S.pseudo, p_photo: S.photo, p_casque: S.casque, p_prefere: S.prefere, p_ecurie: S.ecurie });
/** Associe un e-mail au compte, pour le retrouver sur un autre téléphone. */
export const lierEmail = async (email) => requete('/auth/v1/user', { email }, { jeton: await jeton(), methode: 'PUT' });
export const demanderCode = (email) => requete('/auth/v1/otp', { email, create_user: false });
export async function verifierCode(email, token) { ouvrir(await requete('/auth/v1/verify', { type: 'email', email, token })); }
export async function supprimer() { await appel('supprimer_compte'); fermerSession(); }

// --- État ---
export const imageSure = (x) => (typeof x === 'string' && /^data:image\/(webp|jpeg|png);base64,[A-Za-z0-9+/=]+$/.test(x) ? x : null);
const DATES = GPS.map((g) => g.dates), MOIS = ['janv.', 'févr.', 'mars'];
/** Saison d'essai : les premiers GP prennent les dates du faux week-end (la course est le dimanche). */
function dater(essai) { GPS.forEach((g, i) => { const c = essai?.courses[i], d = c && new Date(c); g.dates = d ? `${d.getUTCDate() - 2}-${d.getUTCDate()} ${MOIS[d.getUTCMonth()]}` : DATES[i]; }); }
/** Recopie dans S ce que dit le serveur. Renvoie false si le compte n'a pas encore de profil. */
export async function tirer() {
  const e = await appel('etat');
  if (!e) return false;
  dater(e.essai);
  const lus = Object.fromEntries(S.groupes.map((g) => [g.id, g.lu]));
  const { qualifs = null, sprint = null, course = null } = e.pronos;
  const faits = e.resultats.map((r) => r.resultat);
  const pointsF1 = Object.fromEntries(PILOTES.map((p) => [p.id, 0]));
  faits.forEach((r) => { ajouterRemplacants(r.remplacants); compterF1(pointsF1, r); });
  const champ = (t) => (e.saison[t] ? { ordre: e.saison[t].data, mult: +e.saison[t].mult } : null);
  Object.assign(S, {
    onboarde: true, prefere: e.prefere, ecurie: e.ecurie, pseudo: e.pseudo, photo: imageSure(e.photo), casque: e.casque, solde: e.solde, points: e.points, manche: e.manche, zone: e.zone, bloques: e.bloques || [], annules: e.annules || [], essai: e.essai || null, pointsF1,
    semaine: { calls: { qualifs, sprint, course }, paris: e.paris.map((x) => ({ ...x, cote: +x.cote })), pose: !!(qualifs || sprint || course), offerts: OFFERTS - e.paris.reduce((t, x) => t + x.offert, 0), deadline: e.cloture ? Date.parse(e.cloture) : 0 },
    champ: { pilotes: champ('pilotes'), constructeurs: champ('constructeurs') },
    grille28: e.saison.grille28 ? { sieges: e.saison.grille28.data, mult: +e.saison.grille28.mult } : null,
    resultats: e.resultats.map(({ manche, resultat, bilan }) => ({ manche, ...resultat, calls: { qualifs: null, sprint: null, course: null }, blocs: [], paris: [], net: 0, total: 0, humeur: 'endormi', ...(bilan || {}) })),
    groupes: e.groupes.map((g) => ({ ...g, image: imageSure(g.image), lu: lus[g.id] ?? 0, membres: g.membres.map((m) => ({ ...m, photo: imageSure(m.photo), hist: m.hist.length ? m.hist : [0] })),
        chat: g.chat.map((m) => ({ ...m, h: Date.parse(m.h), de: m.sys ? undefined : m.moi ? 'moi' : m.de || 'Ancien membre' })) })),
  });
  save();
  return true;
}
export { EN_LIGNE };
