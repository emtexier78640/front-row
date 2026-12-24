// Routeur, écrans et actions.
import { PILOTES, PIL, ECURIES, ECU, GPS, PAUSE_ETE, PARIS, COURT, aLaUne, OFFICIELS_28, CANDIDATS_28, CAND, INTERETS, EMOTIONS, ACTUS, VOCAB, REGIONS, PAYS, nomPays, drapeau } from './data.js';
import * as St from './store.js';
import { S, save, gp, fini, ferme, dernierGP, nomDe, total, classement, classementGP, maPlace, nonLus, nbMessages, dernierMessage, chatsRecents, pointsDe, EN_LIGNE } from './store.js';
import * as Sy from './sync.js';
import { CONFIG } from './config.js';
import { MISE_MIN, miseMax, gain, multiplicateur, scoreChampionnat, compterF1, humeur } from './scoring.js';
import { simulerGP, scorePote, depouiller } from './simulation.js';
import { ic, cadenas, esc, cote, pts, signe, logo, logoGrand, img, de, rond, retour, entete, bouton, onglets, tete, perso, rang, podium, heure, inter, nav, feuille, fermer, toast, triable, ligneTri, story, partager, copier, vignette, RACINE, NATIF } from './ui.js';
import qrcode from './vendor/qrcode.mjs';

const app = document.getElementById('app');
// État d'affichage, non sauvegardé
const U = { mode: null, brouillon: {}, zone: null, rangs: {}, vue: 'gp', champ: 'pilotes', ordreChamp: {}, filtreParis: 'une', filtreActu: 'Pour toi', regles: 'gp', pari: null, g28: null, siege: null, etape: 0, nouvelle: null, feux: false };

const SEANCES = () => [['qualifs', 'Qualifs'], ...(gp()?.s ? [['sprint', 'Sprint']] : []), ['course', 'Course']];
const groupe = (id) => S.groupes.find((g) => g.id === id);
const mult = () => multiplicateur(S.manche, PAUSE_ETE);
const precocite = () => `Points ${cote(mult())} ${{ 3: "jusqu'au premier Grand Prix, × 2 ensuite", 2: "jusqu'au 6e Grand Prix, × 1,5 ensuite", 1.5: "jusqu'à la pause d'été, × 1 après", 1: "jusqu'à la fin de la saison" }[mult()]}`;
const lien = (g) => `${CONFIG.site || `${location.origin}${location.pathname}`}#/rejoindre/${g.code}?n=${encodeURIComponent(g.nom)}`;
const moi = () => S.pseudo || 'Toi';

const reste = () => S.semaine.deadline - Date.now();
function rebours() {
  if (reste() <= 0) return 'Pronos fermés';
  const m = Math.ceil(reste() / 6e4), j = Math.floor(m / 1440), h = Math.floor((m % 1440) / 60);
  return j ? `${j} jour${j > 1 ? 's' : ''}` : h ? `${h} h ${m % 60} min` : `${m} min`;
}
/** Le grand compteur : temps qu'il reste pour poser ou modifier ses pronos. */
function compteur() {
  const s = Math.max(0, Math.floor(reste() / 1000));
  const blocs = [[Math.floor(s / 86400), 'jours'], [Math.floor(s / 3600) % 24, 'heures'], [Math.floor(s / 60) % 60, 'min'], [s % 60, 's']];
  return blocs.map(([n, l]) => `<span><b>${String(n).padStart(2, '0')}</b>${l}</span>`).join('');
}
const blocCompteur = () => `<div class="compteur" role="timer" aria-label="${rebours()}" data-compteur>${compteur()}</div><p class="jusqua">${ferme() ? 'Les pronos sont fermés pour ce Grand Prix' : 'avant la fermeture des pronos'}</p>`;
const fond = (g, voile = '#1c1b21cc, #1c1b2133 40%, #1c1b2166') => `style="background-image:linear-gradient(${voile}),url('${RACINE}assets/gp/${g.img}.webp')"`;

/** Photo choisie, sinon le perso de la personne. */
const avatar = (m, cls = '') => { const p = m.id === 'moi' ? S.photo : m.photo; return p ? `<img class="tete ${cls}" src="${p}" alt="">` : tete(m.id === 'moi' ? S.casque : m.casque, cls); };
const icone = (g, cls = '') => `<span class="icone ${cls}">${g.image ? `<img src="${g.image}" alt="">` : esc(g.emoji)}</span>`;
const totalNonLus = () => S.groupes.reduce((t, g) => t + nonLus(g), 0);
const menu = (actif) => nav(actif, totalNonLus());
/** Envoie au serveur, puis relit l'état. En démo, rien à faire : tout est déjà enregistré ici. */
const bloque = (id) => S.bloques?.find((b) => b.id === id);
function bloquer(id, oui, signaler = false) {
  const nom = S.groupes.flatMap((g) => g.membres).find((m) => m.id === id)?.nom || bloque(id)?.nom;
  S.bloques = (S.bloques || []).filter((b) => b.id !== id);
  if (oui) { S.bloques.push({ id, nom }); if (!EN_LIGNE) S.groupes.forEach((g) => { g.chat = g.chat.filter((m) => m.sys || m.de !== nom); g.lu = Math.min(g.lu || 0, g.chat.length); }); }
  save(); fermer(); rendre(); toast(oui ? `Tu as bloqué ${nom}${signaler ? ', signalement envoyé' : ''}` : `Tu as débloqué ${nom}`);
  return pousser('bloquer', { p_joueur: id, p_oui: oui, p_signaler: signaler });
}
async function pousser(fn, ...args) {
  if (!EN_LIGNE) return true;
  try { await Sy.appel(fn, ...args); await Sy.tirer(); rendre(); return true; }
  catch (e) { toast(e.message); try { await Sy.tirer(); rendre(); } catch { /* hors ligne */ } return false; }
}
const trio = (ids, cls) => podium(ids.map((id) => id && { image: tete(id), nom: CAND[id].nom }), cls);

// --- Brouillon d'un prono en cours : le podium remplit le haut de la grille, et inversement ---
function brouillon(s) {
  const pose = S.semaine.calls[s];
  return (U.brouillon[s] ??= {
    podium: pose ? pose.ordre.slice(0, 3) : [null, null, null],
    grille: pose?.mode === 'grille' ? [...pose.ordre] : null,
  });
}
const PLACES = PILOTES.map((p) => p.id);
const completer = (haut) => { const h = haut.filter(Boolean); return [...h, ...PLACES.filter((id) => !h.includes(id))]; };

// ============ Écrans ============
const E = {};
E.splash = () => ({ sombre: true, html: `<div class="splash">${perso('content')}${logoGrand}</div>`,
  mount() { const t = setTimeout(() => go(S.onboarde ? 'accueil' : 'intro', true), 1300); return () => clearTimeout(t); } });

const ligneTuto = (id, nom, sous, droite, cls = '') => `<div class="lr ${cls}">${tete(id)}<span class="qui">${nom}<small>${sous}</small></span><em>${droite}</em></div>`;
const INTRO = [
  ['malin', 'Pose ton call', 'Place tes pilotes avant les qualifs. Le podium suffit.', () => `<h3>Monaco</h3>${podium([['leclerc', 'Leclerc'], ['norris', 'Norris'], ['piastri', 'Piastri']].map(([id, nom]) => ({ image: tete(id), nom })), 'arrive')}`],
  ['euphorique', 'Marque des points', "Plus tu vises juste, plus tu gagnes. 100 % gratuit, jamais d'argent.", () => `<div class="titre-ligne"><h3>Résultat</h3><b class="gros-pts" data-monte="21">+21 pts</b></div>${ligneTuto('leclerc', 'Leclerc', 'P1, exact', '+15')}${ligneTuto('norris', 'Norris', 'Une place à côté', '+3')}${ligneTuto('piastri', 'Piastri', 'Une place à côté', '+3')}`],
  ['content', 'Défie tes potes', 'Un groupe, un classement, un chat. Et le classement mondial si tu joues solo.', () => `<h3>Les potes du dimanche</h3><div class="lr citron"><b>1</b>${tete('leclerc')}<span class="qui">Toi</span><em>159 pts</em></div><div class="lr"><b>2</b>${tete('norris')}<span class="qui">Hugo</span><em>142 pts</em></div><p class="mot-tuto">Qui paie les croissants ? 🥐</p>`],
  [null, 'Suis chaque Grand Prix', "La fiche du circuit et l'actu, court et sans jargon."],
];
const progres = (n, sur = 4) => `<div class="progres" role="img" aria-label="Étape ${n} sur ${sur}">${Array.from({ length: sur }, (_, i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('')}</div>`;
E.intro = () => {
  const [m, t, d, carte] = INTRO[U.etape], dernier = U.etape === INTRO.length - 1;
  const gpTuto = GPS.find((g) => g.nom === 'Monaco');
  const visuel = m ? `<div class="scene">${perso(m)}</div><section class="carte-tuto">${carte()}</section>`
    : `<section class="gp-tuto" ${fond(gpTuto, '#1c1b2199, #1c1b2100 26%, #1c1b2100 45%, #1c1b21 97%')}><small>${gpTuto.dates}</small><b>${gpTuto.nom}</b><div class="faits lilas"><div><b>${gpTuto.tours}</b>tours</div><div><b>${gpTuto.virages}</b>virages</div><div><b>Oui</b>Sprint</div></div><div class="lr"><span class="qui">Monaco passe au Sprint<small>Actu · pour la première fois</small></span></div></section>`;
  return { sombre: true, html: `${progres(U.etape + 1)}<button class="lien passer" data-go="inscription/1">Passer</button><div class="corps tuto t${U.etape + 1}">${visuel}<h1>${t}</h1><p>${d}</p></div>
    <footer class="pied">${bouton(dernier ? "C'est parti" : 'Suivant', 'data-a="introSuivant"')}</footer>`,
    mount(el) {
      // Les points montent de 0 à 21
      const x = el.querySelector('[data-monte]');
      if (!x || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      const fin = +x.dataset.monte, debut = performance.now() + 350;
      let suite;
      const pas = (t) => { const k = Math.max(0, Math.min(1, (t - debut) / 1100)); x.textContent = `+${Math.round(fin * k)} pts`; if (k < 1) suite = requestAnimationFrame(pas); };
      suite = requestAnimationFrame(pas);
      return () => cancelAnimationFrame(suite);
    } };
};

// Inscription en quatre étapes. Les mêmes écrans servent plus tard à modifier son profil.
E.inscription = ([etape]) => {
  const n = Math.min(4, Math.max(1, +etape || 1)), modif = S.onboarde;
  const suite = (attr, t = 'Continuer') => bouton(modif ? 'Enregistrer' : t, modif && n !== 3 ? 'data-a="profilFini"' : attr);
  const ecran = (scene, titre, corps, pied, sinon = '') => ({ sombre: true, html: `${modif ? '' : progres(n)}<header class="entete seule">${retour(modif ? 'profil' : n === 1 ? 'intro' : `inscription/${n - 1}`)}</header><div class="scene ${n === 2 ? 'deux' : ''}">${scene}</div>
    ${n === 3 ? '<form class="corps bas" data-form="compte">' : '<div class="corps bas">'}<h1>${titre}</h1>${corps}${n === 3 ? `<div class="pied">${pied}</div></form>` : `</div><footer class="pied">${sinon}${pied}</footer>`}` });
  if (n === 1) return ecran(perso(S.prefere || 'content'), 'Ton pilote préféré ?',
    `<div class="grille-persos">${PILOTES.map((p) => `<button data-a="prefere" data-v="${p.id}" aria-pressed="${S.prefere === p.id}">${img(`pilotes/${p.id}`)}${p.nom}</button>`).join('')}</div>`,
    suite('data-go="inscription/2"'), `<button class="lien centre" data-a="sansPilote">Je n'en ai pas</button>${EN_LIGNE && !modif ? '<button class="lien centre" data-a="retrouver">J\'ai déjà un compte</button>' : ''}`);
  if (n === 2) return ecran(S.ecurie ? PILOTES.filter((p) => p.e === S.ecurie).map((p) => perso(p.id)).join('') : perso('content'), 'Ton écurie préférée ?',
    `<div class="ecuries-choix">${ECURIES.map((e) => `<button data-a="ecurie" data-v="${e.id}" aria-pressed="${S.ecurie === e.id}"><i style="background:${e.c}"></i>${e.nom}</button>`).join('')}</div>`,
    suite('data-go="inscription/3"'), '<button class="lien centre" data-a="sansEcurie">Je n\'en ai pas</button>');
  if (n === 3) {
    const choix = [...new Set([S.prefere || 'leclerc', 'content', PILOTES.find((p) => p.e === (S.ecurie || 'ferrari') && p.id !== (S.prefere || 'leclerc')).id])];
    return { ...ecran(S.photo ? `<img class="ma-photo" src="${S.photo}" alt="">` : perso(S.casque), "C'est toi !",
      `<span class="etiquette">Ton image</span><div class="images">${choix.map((c) => `<button type="button" data-a="prendreCasque" data-v="${c}" aria-label="${CAND[c]?.nom || 'La mascotte'}" aria-pressed="${!S.photo && S.casque === c}">${tete(c)}</button>`).join('')}<button type="button" data-a="tousPersos">Tous</button><label class="photo" aria-label="Choisir une photo">${ic('image', 20)}<input type="file" accept="image/*" data-image="profil"></label></div>
      <label class="champ"><span>Ton pseudo</span><input name="pseudo" maxlength="16" required autocomplete="nickname" placeholder="Léa" value="${esc(S.pseudo)}"></label>
      <p class="gris petit">${EN_LIGNE ? `Ni e-mail ni mot de passe. En continuant, tu acceptes les <a href="${RACINE}confidentialite.html#conduite" target="_blank" rel="noopener">règles de bonne conduite</a>.` : 'Version démo : ton profil reste sur cet appareil.'}</p>`, suite('type="submit"')),
    mount(el) { el.querySelector('[name=pseudo]').addEventListener('input', (e) => { S.pseudo = e.target.value.trim(); }); } };
  }
  return ecran(perso('euphorique'), 'Ce qui te fait vibrer', `<div class="etiquettes">${INTERETS.map((t) => `<button aria-pressed="${S.interets.includes(t)}" data-a="interet" data-v="${t}">${t}</button>`).join('')}</div>`, suite('data-a="entrer"', "C'est parti"));
};

E.rejoindre = ([code], q) => ({ sombre: true, html: `<header class="entete seule">${retour(S.onboarde ? 'groupes' : 'intro')}</header><div class="scene">${perso('content')}</div><form class="corps bas" data-form="rejoindre">
    <h1>${q.get('n') ? esc(q.get('n')) : 'Tu as un code ?'}</h1><p class="gris">${code ? "Tu as reçu une invitation. Il n'y a plus qu'à entrer." : "Entre le code ou le lien qu'on t'a envoyé."}</p>
    <input type="hidden" name="nom" value="${esc(q.get('n') || '')}">
    <label class="champ"><span>Le code du groupe</span><input name="code" required placeholder="FR-7K2Q" autocapitalize="characters" value="${esc(code || '')}"></label>
    <div class="pied">${bouton('Rejoindre le groupe', 'type="submit"')}</div></form>` });

const numeroGP = (n) => (S.essai?.courses[n] ? `Essai ${n + 1} sur ${S.essai.courses.length}` : `GP ${n + 1} sur ${GPS.length}`);
const blocEssai = () => (S.essai ? `<div class="essai"><b>Saison d'essai</b><p>${S.essai.courses[S.manche] ? 'Les courses et les résultats sont inventés, pour tester.' : 'Tous les faux Grands Prix sont joués, merci !'} Tout le monde repart à zéro le ${new Date(S.essai.fin).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' }).replace(/^1 /, '1er ')}.</p><a href="mailto:contact@emmatexier.fr?subject=Mon%20avis%20sur%20Front%20Row">Donner mon avis</a></div>` : '');
E.accueil = () => {
  const g = fini() ? null : gp(), w = S.semaine, [semaine, saison] = g ? parisEnCours() : [[], []];
  const s = ['course', 'sprint', 'qualifs'].find((x) => w.calls[x]), rien = !s && !semaine.length;
  const arrivee = !EN_LIGNE && g && (!rien || ferme());
  const humeurs = ferme() ? 'concentre' : reste() < 36e5 ? 'stresse' : rien ? 'content' : 'malin';
  const ligne = ([r, m, t, d]) => `<button class="lp" data-go="${r}"><u>${m}</u><span class="qui">${t}${d ? `<small>${d}</small>` : ''}</span>${ic('chev', 16)}</button>`;
  return { sombre: true, html: `<div class="corps accueil"><section class="hero-gp" ${fond(g || GPS.at(-1))}>
      <header class="barre">${rond('agenda', 'data-go="calendrier"', 'La saison', 'nu')}${logo}<span class="cloche">${rond('bell', 'data-go="notifs"', 'Notifications', 'nu')}${S.notifsLues ? '' : '<i></i>'}</span></header>
      ${g ? `<button class="infos-gp" data-go="gp/${S.manche}"><small>${numeroGP(S.manche)}${g.s ? ' · Sprint' : ''}</small><h1>${g.nom}</h1><span>${g.dates} · Infos du Grand Prix ›</span></button>${blocCompteur()}${perso(humeurs, 'petit-perso')}`
    : `<div class="infos-gp"><small>${GPS.length} Grands Prix courus</small><h1>C'est fini</h1><span>Tu termines la saison avec ${pts(S.points)}</span></div>${perso('euphorique', 'petit-perso')}`}</section>
    <section class="panneau">${rien && g && !ferme() ? `<h2>Tes paris en cours</h2><div class="invite-pari"><b>Qui gagne ${g.nom === 'Monaco' ? 'à Monaco' : `le Grand Prix ${de(g.nom)}`}&nbsp;?</b><p>Pose ton podium, ça prend moins d'une minute.</p>${bouton('Faire un pari', 'data-go="parier"', 'moyen')}</div>` : ''}
      ${!rien ? `<h2>Ce week-end</h2>${s ? `<button class="carte-podium" data-go="call/${s}/${w.calls[s].mode}" aria-label="${s === 'course' ? 'Ta course' : s === 'sprint' ? 'Ta Sprint' : 'Tes qualifs'}, modifier">${trio(w.calls[s].ordre.slice(0, 3), 'bas')}</button>` : ''}${semaine.filter(([r]) => r !== `call/${s}`).map(ligne).join('')}` : ''}
      ${rien && ferme() && g ? `<h2>Tes paris en cours</h2><p class="gris">Tu n'as rien posé pour ce Grand Prix. Rendez-vous au prochain !</p>` : ''}
      ${saison.length ? `<h2>Toute la saison</h2>${saison.map(ligne).join('')}` : ''}
      ${arrivee ? `${bouton("Voir l'arrivée", 'data-a="simuler"', 'noir')}<p class="gris petit centre">Version démo : l'arrivée est simulée.</p>` : ''}
      ${!g && !EN_LIGNE ? bouton('Nouvelle saison', 'data-a="recommencer"') : ''}${blocEssai()}</section></div>${menu('accueil')}` };
};
/** Tout ce qui est posé et pas encore joué, en deux listes (week-end, saison) : [route, pastille, titre, détail]. */
function parisEnCours() {
  const w = S.semaine, semaine = [], saison = [];
  for (const [s, n] of SEANCES()) if (w.calls[s]) semaine.push([`call/${s}`, w.calls[s].mode === 'podium' ? 'Top 3' : '1-22', n, w.calls[s].ordre.slice(0, 3).map((id) => PIL[id].nom).join(', ')]);
  for (const x of w.paris) semaine.push(['paris', cote(x.cote), `${COURT[x.id][1]} : ${reponse(x).toLowerCase() === 'oui' || reponse(x) === 'Non' ? reponse(x).toLowerCase() : reponse(x)}`, `${pts(x.mise)} en jeu`]);
  if (S.champ.pilotes) saison.push(['saison/pilotes', cote(S.champ.pilotes.mult), `Champion : ${PIL[S.champ.pilotes.ordre[0]].nom}`]);
  if (S.champ.constructeurs) saison.push(['saison/constructeurs', cote(S.champ.constructeurs.mult), `Écurie championne : ${ECU[S.champ.constructeurs.ordre[0]].nom}`]);
  if (S.grille28) saison.push(['grille2028', cote(S.grille28.mult), 'Grille 2028', `${remplis(S.grille28.sieges)} baquet${remplis(S.grille28.sieges) > 1 ? 's' : ''} choisi${remplis(S.grille28.sieges) > 1 ? 's' : ''}`]);
  return [semaine, saison];
}
const reponse = (x) => PARIS.find((p) => p.id === x.id).o.find((o) => o.id === x.opt).nom;
const officiel = (e, i) => OFFICIELS_28[e]?.[i];
const remplis = (sieges) => Object.entries(sieges).flatMap(([e, x]) => x.filter((id, i) => id && !officiel(e, i))).length;
const LIBRES_28 = ECURIES.length * 2 - Object.values(OFFICIELS_28).flat().filter(Boolean).length;

E.parier = () => {
  const w = S.semaine, clos = fini() || ferme(), c = w.calls.course;
  const pose = (x) => (x ? '<span class="st">Posé ✓</span>' : '');
  const tuile = (r, t, d, gros, fait, off, cls = '') => `<button class="tuile ${cls}" data-go="${r}" ${off ? 'disabled' : ''}>${t}<small>${d}</small><em>${off ? 'Fermé' : gros}</em>${off ? '' : pose(fait)}</button>`;
  return { html: `${entete('Tu paries sur quoi ?', { vers: 'accueil' })}<div class="corps avec-nav">
    <button class="carte-lilas grand" data-go="call/course/podium" ${clos ? 'disabled' : ''}><b>Le podium</b><span>${clos ? (fini() ? 'La saison est finie' : 'Les pronos sont fermés') : 'Le plus rapide : 3 pilotes'}</span>${clos ? '' : `<em>${c?.mode === 'podium' ? 'Modifier mon podium' : 'Poser mon podium'}</em>`}${perso('malin')}</button>
    <div class="tuiles">${tuile('call/course/grille', 'La grille complète', 'Place les 22 pilotes', '1-22', c?.mode === 'grille', clos)}${tuile('paris', 'Les événements', 'Safety car, pluie, meilleur tour', w.paris.length ? `${w.paris.length} pari${w.paris.length > 1 ? 's' : ''}` : `${PARIS.filter((p) => !p.arrete && (gp()?.s || p.s !== 'Sprint')).length} paris`, w.paris.length, clos)}
    ${tuile('saison', 'Les championnats', 'Qui sera champion ?', cote(mult()), S.champ.pilotes || S.champ.constructeurs, fini())}${tuile('grille2028', "La saison d'après", 'Qui roulera où ?', '2028', S.grille28, fini(), 'noire')}</div></div>${menu('parier')}` };
};

const MOIS = ['janv', 'févr', 'mars', 'avril', 'mai', 'juin', 'juil', 'août', 'sept', 'oct', 'nov', 'déc'];
/** « 4-6 juin » → les trois jours du week-end, avec leur nom. */
function joursGP(g) {
  const jour = +g.dates.match(/\d+/)[0], mois = MOIS.findIndex((m) => g.dates.match(/[a-zéû]{3,}/i)[0].startsWith(m));
  return [0, 1, 2].map((i) => { const t = new Date(2027, mois, jour + i).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric' }); return t[0].toUpperCase() + t.slice(1); });
}
E.gp = ([i]) => {
  const n = +i, g = GPS[n];
  if (!g) return E.calendrier();
  const r = S.resultats.findIndex((x) => x.manche === n), ici = n === S.manche;
  const prog = g.s ? ['Qualifs de la Sprint', 'Sprint, puis qualifs', 'Course'] : ['Essais libres', 'Qualifs', 'Course'];
  const action = r >= 0 ? bouton('Voir mes résultats', `data-go="resultats/${r}"`) : ici && !ferme() ? bouton('Faire un pari', 'data-go="parier"') : '';
  return { sombre: true, html: `<div class="corps page-gp"><section class="hero-gp" ${fond(g)}><header class="barre">${rond('chev', 'data-a="retour"', 'Retour', 'nu')}${logo}<span class="rond nu"></span></header>
      <div class="infos-gp"><small>${numeroGP(n)}${g.s ? ' · Sprint' : ''}</small><h1>${g.nom}</h1><span>${g.circuit}, ${g.dates}</span></div>${ici ? blocCompteur() : `<p class="jusqua">${n < S.manche ? (S.annules?.includes(n) ? 'Annulé cette année' : pointsDe(n) === undefined ? 'Déjà couru' : `Déjà couru : ${signe(pointsDe(n))} pts pour toi`) : S.annules?.includes(n) ? 'Annulé cette année' : `À venir, à ${g.lieu}`}</p>`}</section>
    <section class="panneau"><div class="faits"><div><b>${String(g.km).replace('.', ',')} km</b>par tour</div><div><b>${g.tours}</b>tours</div><div><b>${g.virages}</b>virages</div></div>
      <h2>Le programme</h2><div class="programme">${joursGP(g).map((j, k) => `<div><span>${j}</span>${prog[k]}</div>`).join('')}</div>
      <div class="conseil">${g.note}${perso('malin')}</div>
      <p class="gris petit">${Math.round(g.km * g.tours)} km de course. Premier Grand Prix ici en ${g.depuis}. Longueur, tours et virages de la dernière édition connue.${g.nom === 'Turquie' ? ' Grand Prix prévu sous réserve de la validation du circuit.' : ''}</p></section></div>${action ? `<footer class="pied clair">${action}</footer>` : ''}` };
};

E.call = ([seance, m]) => {
  if (fini()) return E.accueil();
  const s = SEANCES().some(([x]) => x === seance) ? seance : 'course', qualif = s === 'qualifs', pose = S.semaine.calls[s];
  const mode = qualif ? 'grille' : ['podium', 'grille'].includes(m) ? m : pose?.mode || U.mode || 'podium';
  if (!qualif) U.mode = mode;
  U.seance = s; U.modeVu = mode;
  const b = brouillon(s), manque = b.podium.filter((x) => !x).length;
  if (mode === 'grille') b.grille ??= completer(b.podium);
  const seg = `<div class="sous-entete">${onglets(SEANCES().map(([id, n]) => [id, n + (S.semaine.calls[id] ? ' ✓' : '')]), s, 'seance')}</div>`;
  const pied = (t, off) => `<footer class="pied">${bouton(ferme() ? 'Les pronos sont fermés' : t, `data-a="valider" ${off || ferme() ? 'disabled' : ''}`)}</footer>`;
  if (mode === 'podium') return { html: `${entete('Ton podium', { vers: 'parier', droite: `<span class="compte">${3 - manque} sur 3</span>` })}${seg}<div class="corps">
      <section class="carte-lilas scene-podium">${podium(b.podium.map((id, i) => id && { image: tete(id), nom: PIL[id].nom, attr: `data-a="retirer" data-v="${i}" aria-label="P${i + 1} : ${PIL[id].nom}, retirer"` }))}</section>
      <div class="grille-persos quatre">${PILOTES.map((p) => `<button data-a="placer" data-v="${p.id}" aria-pressed="${b.podium.includes(p.id)}">${img(`pilotes/${p.id}`)}${p.nom}</button>`).join('')}</div></div>${pied(pose ? 'Mettre à jour mon podium' : 'Valider mon podium', manque)}` };
  return { html: `${entete(qualif ? 'Tes qualifs' : s === 'sprint' ? 'Ta Sprint' : 'Ta grille', { vers: 'parier', droite: '<span class="compte">22 pilotes</span>' })}${seg}<div class="corps">
      <ol class="tri grille" data-haut="${qualif ? 'Ton top 3' : 'Ton podium'}">${b.grille.map((id, i) => ligneTri(id, i, tete(id), PIL[id].nom, ECU[PIL[id].e].nom)).join('')}</ol></div>${pied(pose ? 'Mettre à jour ma grille' : 'Valider ma grille')}`,
    mount: (el) => triable(el.querySelector('.tri'), (o) => { b.grille = o; b.podium = o.slice(0, 3); }) };
};

E.lights = ([seance]) => {
  const c = S.semaine.calls, s = c[seance] ? seance : ['course', 'sprint', 'qualifs'].find((x) => c[x]);
  if (!s || fini()) return E.accueil();
  const anime = U.feux; U.feux = false;
  return { sombre: true, html: `<div class="corps lights ${anime ? 'anime' : ''}"><div class="feux"><i></i><i></i><i></i><i></i><i></i></div><div class="scene">${perso('euphorique')}</div>
    <section class="carte-tuto"><div class="titre-ligne"><h3>${gp().nom}</h3><b>${{ course: 'Ton podium', sprint: 'Ta Sprint', qualifs: 'Tes qualifs' }[s]}</b></div>${trio(c[s].ordre.slice(0, 3))}</section>
    <h1>Lights out !</h1><p>C'est posé. Tu peux changer d'avis jusqu'aux qualifs.</p></div>
    <footer class="pied">${bouton('Partager en story', `data-a="storyCall" data-v="${s}"`)}<button class="lien centre fort" data-a="finCall">Retour à l'accueil</button></footer>` };
};

E.resultats = ([i]) => {
  const n = i === undefined ? S.resultats.length - 1 : +i, r = S.resultats[n];
  if (!r) return E.calendrier();
  const s = r.calls.course ? 'course' : r.calls.sprint ? 'sprint' : null, c = r.calls[s], res = r[s], coef = s === 'sprint' ? 0.5 : 1;
  const g = S.groupes[0], nom = GPS[r.manche].nom;
  const gagne = (id, k) => { const d = Math.abs(res.indexOf(id) - k); return c.mode === 'podium' ? (d === 0 ? [15, 10, 8][k] : res.indexOf(id) < 3 ? 3 : 0) : [5, 2][d] || 0; };
  const lignes = c && res ? c.ordre.slice(0, 3).map((id, k) => {
    const p = res.indexOf(id), v = gagne(id, k) * coef;
    const phrase = p === k ? `Exact : ${p ? `il finit ${rang(p + 1)}` : 'il gagne'}` : c.mode === 'podium' && p > 2 ? 'Pas sur le podium' : `Tu disais ${rang(k + 1)}, ${p ? `il finit ${rang(p + 1)}` : 'il gagne'}`;
    return `<div class="lr">${tete(id)}<span class="qui">${PIL[id].nom}<small>${phrase}</small></span><em class="${v ? '' : 'zero'}">${v ? `+${String(v).replace('.', ',')}` : 0}</em></div>`;
  }) : [];
  const paris = r.paris.map((x) => { const net = x.retour - (x.mise - x.offert); return `<div class="lr"><span class="rond-emoji">${COURT[x.id][0]}</span><span class="qui">${COURT[x.id][1]}<small>${x.rendu ? 'Mise rendue. ' : ''}Tu disais ${reponse(x).toLowerCase() === 'oui' || reponse(x) === 'Non' ? reponse(x).toLowerCase() : reponse(x)}</small></span><em class="${net > 0 ? '' : 'zero'}">${net ? signe(net) : 0}</em></div>`; });
  const place = g && n === S.resultats.length - 1 && maPlace(g);
  const detail = [...r.blocs.filter((b) => b.lignes.length), ...(r.saison ? [{ nom: 'Fin de saison', ...r.saison }] : [])];
  return { sombre: true, html: `${entete(`${nom}, c'est fini`, { vers: 'accueil' })}<div class="corps bilan"><div class="scene">${perso(r.humeur)}</div>
    <section class="carte-tuto"><div class="titre-ligne"><h3>Tes points</h3><b class="total">${signe(r.total)}</b></div>${[...lignes, ...paris].join('') || `<div class="lr"><span class="qui">Rien de posé ce week-end<small>${PIL[r.course[0]].nom} gagne la course</small></span></div>`}</section>
    ${place ? `<button class="bandeau" data-go="groupe/${g.id}">${place.mvt > 0 ? 'Tu passes' : place.mvt < 0 ? 'Tu redescends' : 'Tu restes'} ${rang(place.place)} : ${esc(g.nom)}<span>${place.place === 1 ? '🏆' : '›'}</span></button>` : ''}
    ${detail.length ? `<details class="detail"><summary>Le détail de tes points</summary>${detail.map((b) => `<section><h3>${b.nom}<b>${signe(b.total)}</b></h3>${b.lignes.map(([l, v]) => `<div><span>${l}</span><b>+${v}</b></div>`).join('')}</section>`).join('')}</details>` : ''}
    ${S.essai ? '<p class="gris petit centre">Résultats inventés : saison d\'essai.</p>' : EN_LIGNE ? '' : '<p class="gris petit centre">Résultats simulés : version de démo.</p>'}</div><footer class="pied">${bouton('Partager en story', `data-a="storyResultat" data-v="${n}"`)}</footer>` };
};

E.paris = () => {
  if (fini()) return E.accueil();
  const une = aLaUne(S.manche, gp().s), f = U.filtreParis;
  const l = f === 'une' ? une.map((id) => PARIS.find((p) => p.id === id)) : PARIS.filter((p) => !p.arrete && p.s === f);
  const filtres = [['une', 'À la une'], ['Course', 'Course'], ['Qualifs', 'Qualifs'], ...(gp().s ? [['Sprint', 'Sprint']] : [])];
  const carte = (p) => {
    const x = S.semaine.paris.find((y) => y.id === p.id), pilotes = p.o.some((o) => PIL[o.id]);
    const opt = (o) => `<button aria-pressed="${x?.opt === o.id}" ${x || ferme() ? 'disabled' : ''} data-a="pari" data-v="${p.id}:${o.id}">${pilotes ? `${PIL[o.id] ? img(`pilotes/${o.id}`) : '<span class="autre">?</span>'}${o.nom}` : o.nom}<i>${cote(o.cote)}</i></button>`;
    return `<section class="evenement"><h3>${p.nom}</h3><div class="${pilotes ? 'choix-pilote defile' : 'choix-oui'}">${p.o.map(opt).join('')}</div>${x ? `<p><b>Tu joues ${pts(x.mise)}</b>${ferme() ? '' : `<button class="lien" data-a="annulerPari" data-v="${p.id}">Annuler</button>`}</p>` : ''}</section>`;
  };
  return { html: `${entete('Les événements', { vers: 'parier', droite: `<span class="compte">${pts(S.solde)}</span>` })}<div class="corps avec-nav">
    ${S.semaine.offerts ? `<div class="offert"><b>${pts(S.semaine.offerts)} offerts</b>pour jouer à chaque Grand Prix${perso('euphorique')}</div>` : ''}
    <div class="filtres">${filtres.map(([id, n]) => `<button aria-pressed="${id === f}" data-a="filtreParis" data-v="${id}">${n}</button>`).join('')}</div>${l.map(carte).join('')}</div>${menu('parier')}` };
};

E.saison = ([type]) => {
  if (type in S.champ) U.champ = type;
  const t = U.champ, pose = S.champ[t], m = mult(), pil = t === 'pilotes';
  U.ordreChamp[t] ??= pose ? [...pose.ordre] : pil ? St.classementPilotes() : St.classementEcuries();
  const o = U.ordreChamp[t], pastille = (id) => `<span class="tete pastille-ecurie" style="background:${ECU[id].c}">${ECU[id].nom[0]}</span>`;
  const champion = (id) => `<span>${pil ? 'Ton champion' : 'Ton écurie championne'}</span><b>${pil ? PIL[id].nom : ECU[id].nom}</b><small>${pts((pil ? 100 : 80) * m)} si tu as raison</small>${pil ? perso(id) : PILOTES.filter((p) => p.e === id).map((p) => perso(p.id)).join('')}`;
  return { html: `${entete('Qui sera champion ?', { vers: 'parier' })}<div class="sous-entete">${onglets([['pilotes', 'Pilotes'], ['constructeurs', 'Écuries']], t, 'champ')}</div>
    <div class="corps"><section class="champion ${pil ? '' : 'paire'}">${champion(o[0])}</section><p class="precocite">${precocite().replace(/^(Points × [\d,]+)/, '<b>$1</b>')}${pose ? `. Ton classement est posé à ${cote(pose.mult)}.` : ''}</p>
    <ol class="tri">${o.map((id, i) => (pil ? ligneTri(id, i, tete(id), PIL[id].nom, ECU[PIL[id].e].nom) : ligneTri(id, i, pastille(id), ECU[id].nom))).join('')}</ol></div>
    <footer class="pied">${bouton(pose ? `Mettre à jour, ${cote(m)}` : 'Valider mon classement', `data-a="validerChamp" ${fini() ? 'disabled' : ''}`)}</footer>`,
    mount: (el) => triable(el.querySelector('.tri'), (n) => { U.ordreChamp[t] = n; el.querySelector('.champion').innerHTML = champion(n[0]); }) };
};

const siegesVides = () => Object.fromEntries(ECURIES.map((e) => [e.id, OFFICIELS_28[e.id] ? [...OFFICIELS_28[e.id]] : [null, null]]));
E.grille2028 = () => {
  U.g28 ??= structuredClone(S.grille28?.sieges || siegesVides());
  return { sombre: true, html: `${entete('Qui roule où en 2028 ?', { vers: 'parier' })}<div class="corps">
    <section class="baquets-compte"><b>${remplis(U.g28)} sur ${LIBRES_28}</b><span>baquets remplis. ${precocite()}.</span>${perso('malin')}</section>
    ${ECURIES.map((e) => { const complet = officiel(e.id, 0) && officiel(e.id, 1); return `<section class="ecurie"><h3><i style="background:${e.c}"></i>${e.nom}${complet ? '<small>Déjà officiel</small>' : ''}</h3><div>${U.g28[e.id].map((id, i) => officiel(e.id, i) ? `<span>${tete(id)}${CAND[id].nom}${cadenas}</span>` : `<button class="${id ? 'pris' : 'vide'}" data-a="baquet" data-v="${e.id}:${i}">${id ? `${tete(id)}${CAND[id].nom}` : '+ Choisir'}</button>`).join('')}</div></section>`; }).join('')}</div>
    <footer class="pied">${bouton(S.grille28 ? `Mettre à jour, ${cote(mult())}` : 'Valider ma grille 2028', `data-a="valider28" ${fini() ? 'disabled' : ''}`)}</footer>` };
};

const trioGens = (l, valeur) => podium([0, 1, 2].map((i) => l[i] ? { image: avatar(l[i]), nom: esc(l[i].id === 'moi' ? 'Toi' : nomDe(l[i])), bas: `${i + 1}<small>${valeur(l[i])}</small>` } : { image: '<span class="vide"></span>', nom: '', bas: i + 1 }));
const rangGens = (m, valeur) => `<div class="lr ${m.id === 'moi' ? 'moi citron' : ''}"><b>${m.place.toLocaleString('fr-FR')}</b>${avatar(m)}<span class="qui">${esc(m.id === 'moi' ? 'Toi' : nomDe(m))}${m.sous ? `<small>${m.sous}</small>` : ''}</span><em>${valeur(m)}</em></div>`;
/** « de Hugo », « d'Inès » */
const deQui = (n) => `${/^([AEIOUYÉÈ]|H[ée]l)/i.test(n) ? "d'" : 'de '}${esc(n)}`;
/** À combien de points est la place du dessus. */
const ecart = (g) => {
  const c = classement(g), i = c.findIndex((m) => m.id === 'moi');
  if (c.length === 1) return 'Invite tes potes pour commencer';
  if (!i) { const d = c[0].total - c[1].total; return d ? `Tu mènes, ${pts(d)} d'avance` : `À égalité avec ${esc(nomDe(c[1]))}`; }
  const d = c[i - 1].total - c[i].total;
  return d ? `À ${pts(d)} ${deQui(nomDe(c[i - 1]))}` : `À égalité avec ${esc(nomDe(c[i - 1]))}`;
};
E.groupes = () => {
  const z = (U.zone ??= S.groupes.length ? 'groupes' : 'monde');
  const carte = (g, k) => { const c = classement(g), m = maPlace(g); return `<section class="carte-groupe ${k ? '' : 'lilas'}"><button data-go="groupe/${g.id}">${icone(g)}<span class="qui">${esc(g.nom)}<small>${ecart(g)}</small></span><b>${rang(m.place)}</b></button>
    <div class="tetes">${c.slice(0, 4).map((x) => avatar(x)).join('')}${c.length > 4 ? `<i>+${c.length - 4}</i>` : ''}<button class="bouton-chat" data-go="chat/${g.id}">Chat${nonLus(g) ? `<em>${nonLus(g)}</em>` : ''}</button></div></section>`; };
  const corps = z !== 'groupes' ? vueZone(z) : `${S.groupes.map(carte).join('')}
    <section class="nouveau-groupe"><b>Un nouveau groupe ?</b><p>Famille, potes, collègues : crée le tien.</p>${perso('content')}<div>${bouton('Créer', 'data-go="nouveau"', 'moyen')}${bouton("J'ai un code", 'data-go="rejoindre"', 'moyen sombre')}</div></section>`;
  return { html: `<header class="entete titre"><h1>Classements</h1></header><div class="sous-entete">${onglets([['monde', 'Monde'], ['pays', 'Pays'], ['region', 'Région'], ['groupes', 'Groupes']], z, 'zone')}</div><div class="corps avec-nav">${corps}</div>${menu('groupes')}`,
    mount() {
      if (EN_LIGNE && z !== 'groupes' && S.zone && !(Date.now() - U.rangs[z]?.lu < 60e3)) Sy.appel('classement', { p_zone: z }).then((d) => { U.rangs[z] = { ...d, lu: Date.now() }; if (U.zone === z && routeActuelle === 'groupes') rendre(); }).catch((e) => toast(e.message));
    } };
};
function vueZone(z) {
  if (!S.zone) return `<section class="carte-lilas entree-zone">${perso('euphorique')}<b>Joue contre le monde entier</b><p>Pas besoin de groupe. Si tu veux, entre dans les classements de ta région, de ton pays et du monde. On y voit ton pseudo, ton image et tes points. Tu peux en sortir quand tu veux.</p>${bouton('Entrer dans les classements', 'data-a="zoneChoix"', 'noir')}</section>`;
  let l, ma;
  if (EN_LIGNE) {
    const d = U.rangs[z];
    if (!d) return '<p class="gris centre">Chargement du classement…</p>';
    l = d.joueurs || []; ma = d.moi;
  } else l = St.classementZone(z);
  const gens = (j) => ({ ...j, id: j.moi ? 'moi' : '', photo: Sy.imageSure(j.photo), sous: z === 'monde' && j.pays ? `${drapeau(j.pays)} ${nomPays(j.pays)}` : '' });
  const L = l.map(gens), p = (m) => pts(m.points);
  const lieu = { region: S.zone.region || 'Ta région', pays: `${drapeau(S.zone.pays)} ${nomPays(S.zone.pays)}`, monde: '' }[z];
  return `${lieu ? `<p class="lieu">${esc(lieu)}</p>` : ''}<section class="carte-lilas scene-podium">${trioGens(L, p)}</section>
    ${L.slice(3).map((m) => rangGens(m, p)).join('')}${ma && !l.some((j) => j.moi) ? `<p class="points-suite">···</p>${rangGens(gens(ma), p)}` : ''}
    ${EN_LIGNE ? '' : '<p class="gris petit centre">Version démo : les autres joueurs sont fictifs.</p>'}<button class="lien centre" data-a="zoneChoix">Changer de région ou sortir</button>`;
}

E.groupe = ([id]) => {
  const g = groupe(id);
  if (!g) return E.groupes();
  const der = dernierGP(), saison = U.vue === 'saison' || der < 0, c = saison ? classement(g) : classementGP(g), p = (m) => pts(m.total);
  return { html: `<header class="entete">${retour('groupes')}<button class="titre-groupe" data-a="menuGroupe" data-v="${id}">${icone(g, 'mini')}<h1>${esc(g.nom)}</h1></button><button class="compte noir" data-go="chat/${id}">Chat${nonLus(g) ? `<em>${nonLus(g)}</em>` : ''}</button></header>
    <div class="sous-entete">${onglets(der >= 0 ? [['gp', GPS[der].nom], ['saison', 'Toute la saison']] : [['saison', 'Toute la saison']], saison ? 'saison' : 'gp', 'vue')}</div><div class="corps avec-nav">
    <section class="carte-lilas scene-podium">${trioGens(c, p)}</section>
    ${g.enjeu ? `<div class="enjeu"><span>${/🥐|croissant/i.test(g.enjeu) ? '🥐' : /caf/i.test(g.enjeu) ? '☕' : /vaisselle/i.test(g.enjeu) ? '🧽' : '🎲'}</span>${esc(g.enjeu)}</div>` : ''}
    ${c.slice(3).map((m) => rangGens(m, p)).join('')}
    <div class="duo">${bouton('Inviter', `data-go="inviter/${id}"`, 'noir')}${bouton('En story', `data-a="storyGrille" data-v="${id}"`, 'lilas')}</div></div>${menu('groupes')}` };
};

const auteur = (m) => (m.de === 'moi' ? 'Toi' : m.de);
E.chat = ([id]) => {
  if (!id && S.groupes.length === 1) id = S.groupes[0].id;
  const g = groupe(id);
  if (!g) return { html: `<header class="entete titre"><h1>Chat</h1></header><div class="corps avec-nav">
    ${chatsRecents().map((x, k) => { const m = dernierMessage(x), n = nonLus(x); return `<button class="ligne-chat ${!k && m ? 'lilas' : ''}" data-go="chat/${x.id}">${icone(x)}<span class="qui">${esc(x.nom)}<small>${m ? esc(m.sys || `${auteur(m)} : ${m.t || 'a partagé son podium'}`) : "Personne n'a encore écrit"}</small></span><span class="quand">${heure(m?.h)}${n ? `<em>${n > 99 ? '99+' : n}</em>` : ''}</span></button>`; }).join('') || `<section class="carte-lilas entree-zone">${perso('content')}<b>Pas encore de chat</b><p>Chaque groupe a le sien. Crée ton groupe pour commencer.</p>${bouton('Créer un groupe', 'data-go="nouveau"', 'noir')}</section>`}</div>${menu('chat')}` };
  g.lu = nbMessages(g); save();
  const photo = (q) => (q.id ? `<button class="qui-parle" data-a="joueur" data-v="${id}:${q.id}" aria-label="${esc(q.nom)}">${avatar({ ...q, id: '' })}</button>` : avatar({ id: '' }));
  const bulle = (m, i) => {
    if (m.sys) return `<p class="sys">${esc(m.sys)}</p>`;
    const mien = m.de === 'moi', qui = g.membres.find((x) => (m.auteur ? x.id === m.auteur : x.nom === m.de)) || {};
    if (m.call) return `<div class="msg ${mien ? 'moi' : ''}">${mien ? '' : photo(qui)}<div class="podium-chat"><b>${mien ? 'Ton podium' : `Le podium ${deQui(m.de)}`}</b>${trio(m.call.map((x) => PIL[x]?.id), 'mini')}</div></div>
      <div class="reac ${mien ? 'moi' : ''}">${[['ose', '🔥 Osé'], ['jamais', '🙈 Jamais']].map(([k, l]) => `<button aria-pressed="${m.vote === k}" data-a="voter" data-v="${id}:${i}:${k}">${l} ${m[k] || 0}</button>`).join('')}</div>`;
    return `<div class="msg ${mien ? 'moi' : ''}">${mien ? `<div class="bulle">${esc(m.t)}</div>` : `${photo(qui)}<button class="bulle" data-a="message" data-v="${id}:${i}"><small>${esc(m.de)}</small>${esc(m.t)}</button>`}</div>`;
  };
  return { html: `<header class="entete">${retour(S.groupes.length > 1 ? 'chat' : 'accueil')}<span class="titre-groupe">${icone(g, 'mini')}<h1>${esc(g.nom)}</h1></span><button class="compte noir" data-go="groupe/${id}">Classement</button></header>
    <div class="corps messages">${g.chat.map(bulle).join('') || '<p class="sys">Écris le premier message du groupe</p>'}</div>
    <form class="saisie" data-form="message" data-id="${id}">${rond('plus', `type="button" data-a="partagerCall" data-v="${id}"`, 'Partager mon podium', 'soft')}<input name="t" placeholder="Écris un message" aria-label="Écris un message" autocomplete="off" maxlength="300">${rond('envoi', 'type="submit"', 'Envoyer', 'citron')}</form>`,
    mount(el) { const c = el.querySelector('.messages'); c.scrollTop = c.scrollHeight; } };
};

const EMOJIS = ['🏎️', '🏁', '🏆', '🔥', '🥐', '🛋️', '🏠', '🍕', '🚦', '⛽', '🧠', '👑', '🐐', '💜', '⚡', '🎮'];
const ENJEUX = ['Le dernier paie les croissants', 'Le dernier fait la vaisselle', 'Le dernier offre le café'];
E.nouveau = ([id]) => {
  const g = id && groupe(id);
  if (!U.nouvelle || U.nouvelle.id !== id) U.nouvelle = g ? { id, nom: g.nom, emoji: g.emoji, image: g.image, enjeu: g.enjeu || '', regles: g.regles } : { id, nom: '', emoji: '🏎️', image: null, enjeu: '', regles: { sprint: true } };
  const n = U.nouvelle;
  return { html: `${entete(g ? 'Modifier le groupe' : 'Nouveau groupe', { vers: g ? `groupe/${id}` : 'groupes' })}<form class="corps" data-form="nouveau">
    <button type="button" class="image-groupe" data-a="choixIcone">${icone(n, 'grand')}<span><b>L'image du groupe</b><em>Photo ou emoji</em></span></button>
    <label class="champ clair"><span>Le nom</span><input name="nom" required maxlength="28" placeholder="Les potes du dimanche" value="${esc(n.nom)}"></label>
    <label class="champ clair"><span>L'enjeu, si vous en voulez un</span><input name="enjeu" maxlength="60" placeholder="Juste pour rire, sans argent" value="${esc(n.enjeu)}"></label>
    <div class="filtres defile">${ENJEUX.filter((x) => x !== n.enjeu).map((x) => `<button type="button" data-a="enjeu" data-v="${x}">${x}</button>`).join('')}</div>
    ${g ? '' : `<div class="reglages"><div>Compter la Sprint${inter(n.regles.sprint, 'regle', 'sprint', 'Compter la Sprint')}</div></div>`}
    <div class="pied">${bouton(g ? 'Enregistrer' : 'Créer le groupe', 'type="submit"')}</div></form>`,
    mount(el) { for (const c of ['nom', 'enjeu']) el.querySelector(`[name=${c}]`).addEventListener('input', (e) => { n[c] = e.target.value; }); } };
};

E.inviter = ([id]) => {
  const g = groupe(id);
  if (!g) return E.groupes();
  const q = qrcode(0, 'M');
  q.addData(lien(g)); q.make();
  return { html: `${entete('Invite qui tu veux', { vers: `groupe/${id}` })}<div class="corps invitation"><div class="scene">${perso('euphorique')}</div>
    <section class="carte-tuto"><h2>${g.image ? '' : `${esc(g.emoji)} `}${esc(g.nom)}</h2><div class="qr" role="img" aria-label="QR code d'invitation">${q.createSvgTag({ cellSize: 4, margin: 0, scalable: true })}</div><strong>${g.code}</strong><p>Scanne, ou entre ce code dans l'appli</p></section>
    ${EN_LIGNE ? '' : '<p class="gris petit centre">Version démo : le classement n\'est pas encore partagé entre vos téléphones.</p>'}</div>
    <footer class="pied">${bouton('Envoyer le lien', `data-a="envoyer" data-v="${id}"`)}<div class="duo">${bouton('Copier', `data-a="copierLien" data-v="${id}"`, 'lilas')}${bouton('En story', `data-a="storyInvite" data-v="${id}"`, 'lilas')}</div></footer>` };
};

/** Actus de mon pilote et de mon écurie d'abord. */
const pourToi = () => {
  const mots = [PIL[S.prefere]?.nom, ECU[S.ecurie]?.nom].filter(Boolean), note = (a) => mots.filter((m) => `${a.titre} ${a.chapo} ${a.texte.join(' ')}`.includes(m)).length;
  return [...ACTUS].sort((a, b) => note(b) - note(a));
};
E.actu = ([id]) => {
  const a = ACTUS.find((x) => x.id === id);
  if (a) {
    const r = S.reactions[id];
    return { html: `<div class="corps article"><div class="une-img ${a.img.startsWith('gp/') ? '' : 'meme'}">${rond('chev', 'data-go="actu"', 'Retour')}${img(a.img)}</div><div class="texte"><small>${a.cat}</small><h1>${a.titre}</h1>${a.texte.map((t) => `<p>${t}</p>`).join('')}
      <div class="reac grand">${['🔥', '😱', '😂', '🏁'].map((e) => `<button aria-pressed="${r === e}" data-a="reagir" data-v="${id}:${e}">${e}</button>`).join('')}</div>${a.source ? `<p class="gris petit">Source : ${a.source}</p>` : ''}</div></div>
      ${a.url ? `<footer class="pied"><a class="btn" href="${a.url}" target="_blank" rel="noopener">Lire sur le site</a></footer>` : ''}` };
  }
  const f = U.filtreActu, [une, ...reste_] = f === 'Pour toi' ? pourToi() : ACTUS.filter((x) => x.cat === f);
  return { html: `${entete('Actu', { vers: 'profil' })}<div class="corps"><div class="filtres">${['Pour toi', 'Pilotes', 'Écuries', 'Memes'].map((x) => `<button aria-pressed="${x === f}" data-a="filtreActu" data-v="${x}">${x}</button>`).join('')}</div>
    <button class="une" data-go="actu/${une.id}" style="background-image:linear-gradient(#1c1b2100 30%,#1c1b21ee),url('${RACINE}assets/${une.img}.webp')"><span>${une.gp && une.gp === gp()?.nom ? 'Cette semaine' : une.cat}</span><b>${une.titre}</b></button>
    ${reste_.map((x) => `<button class="actu" data-go="actu/${x.id}">${img(x.img)}<span><small>${x.cat}</small>${x.titre}</span></button>`).join('')}</div>` };
};

E.calendrier = () => {
  const debut = (g) => g.dates.replace(/^(\d+)(?:-\d+ | )(\D+?)(?:-.*)?$/, '$1 $2');
  const ligne = (g, i) => `<button class="ligne-gp" data-go="gp/${i}">${img(`gp/${g.img}`)}<span class="qui">${g.nom}<small>${debut(g)}${g.s ? ' · Sprint' : ''}${g.nom === 'Turquie' ? ' · sous réserve' : ''}</small></span>${S.annules?.includes(i) ? '<em class="zero">Annulé</em>' : i < S.manche && pointsDe(i) !== undefined ? `<em>${signe(pointsDe(i))} pts</em>` : ''}</button>`;
  const L = GPS.map((g, i) => [g, i]), passes = L.slice(0, S.manche), suite = L.slice(S.manche + 1), g = gp();
  return { html: `${entete('La saison 2027', { vers: 'accueil' })}<div class="corps">
    ${passes.length ? `<h2 class="sur">Déjà courus</h2>${passes.map(([x, i]) => ligne(x, i)).join('')}` : ''}
    ${g ? `<h2 class="sur ici">Cette semaine</h2><section class="gp-semaine" ${fond(g, '#1c1b2100, #1c1b21d9')}><button data-go="gp/${S.manche}"><b>${g.nom}</b>${debut(g)}${g.s ? ' · Sprint' : ''}</button>${ferme() ? '' : bouton('Faire un pari', 'data-go="parier"', 'moyen')}</section>` : ''}
    ${suite.length ? `<h2 class="sur">À venir</h2>${suite.map(([x, i]) => ligne(x, i)).join('')}` : ''}</div>`,
    mount(el) { const x = el.querySelector('.ici'); if (x) el.querySelector('.corps').scrollTop = Math.max(0, x.offsetTop - el.querySelector('.corps').offsetTop - 150); } };
};

const aCourse = (r) => r.calls.course;
const BADGES = [
  ['👑', 'En tête', "Prendre la tête d'un groupe", () => S.groupes.some((g) => g.membres.length > 1 && maPlace(g).place === 1)],
  ['🎯', 'Premier prono', 'Poser ton premier prono', () => S.semaine.pose || S.resultats.some((r) => Object.values(r.calls).some(Boolean))],
  ['⬆️', '+1 place', 'Gagner une place après un Grand Prix', () => S.groupes.some((g) => maPlace(g).mvt >= 1)],
  ['🔥', 'Bon pari', 'Avoir raison sur un événement', () => S.resultats.some((r) => r.paris.some((p) => p.ok))],
  ['🚀', '+3 places', "Gagner trois places d'un coup", () => S.groupes.some((g) => maPlace(g).mvt >= 3)],
  ['🏆', 'Podium parfait', "Trouver le podium dans l'ordre", () => S.resultats.some((r) => aCourse(r)?.ordre.slice(0, 3).every((x, i) => x === r.course[i]))],
  ['⏱️', 'La pole', 'Trouver la pole', () => S.resultats.some((r) => r.calls.qualifs?.ordre[0] === r.qualifs[0])],
  ['🔮', 'Grille 2028', 'Valider ta grille 2028', () => !!S.grille28],
];
E.profil = () => {
  const place = Math.min(...S.groupes.filter((g) => g.membres.length > 1).map((g) => maPlace(g).place));
  const pronos = S.resultats.filter((r) => Object.values(r.calls).some(Boolean)).length + (S.semaine.pose ? 1 : 0), on = BADGES.map((b) => b[3]());
  return { html: `<div class="corps avec-nav profil"><section class="tete-profil"><div><h1>${esc(moi())}</h1>${S.prefere ? `<span>Team ${PIL[S.prefere].nom}</span>` : ''}${S.ecurie ? `<span>${ECU[S.ecurie].nom}</span>` : ''}<button data-a="modifier">Modifier</button></div>${S.photo ? `<img class="ma-photo" src="${S.photo}" alt="">` : perso(S.casque)}</section>
    <div class="faits"><div><b>${S.points}</b>points</div><div><b>${Number.isFinite(place) ? rang(place) : '–'}</b>meilleure place</div><div><b>${pronos}</b>prono${pronos > 1 ? 's' : ''}</div></div>
    <div class="titre-ligne"><h2>Tes badges</h2><span class="gris">${on.filter(Boolean).length} sur ${BADGES.length}</span></div>
    <div class="badges">${BADGES.map(([e, n, d], i) => `<button class="${on[i] ? 'on' : ''}" data-a="badge" data-v="${i}" aria-label="${n}, ${on[i] ? 'gagné' : 'pas encore'}"><i>${e}</i>${n}</button>`).join('')}</div>
    <div class="trois-liens"><button data-go="actu">Actu</button><button data-go="regles">Règles</button><button data-go="reglages">Réglages</button></div></div>${menu('profil')}` };
};

E.reglages = () => {
  const ligne = (t, d, k) => `<div><span>${t}${d ? `<small>${d}</small>` : ''}</span>${inter(S.reglages[k], 'reglage', k, t)}</div>`;
  const aller = (t, a, cls = '') => `<button class="${cls}" data-a="${a}">${t}<u>›</u></button>`;
  return { html: `${entete('Réglages', { vers: 'profil' })}<div class="corps"><button class="carte-moi" data-a="modifier">${avatar({ id: 'moi' })}<span class="qui">${esc(moi())}<small>${[PIL[S.prefere]?.nom, ECU[S.ecurie]?.nom].filter(Boolean).join(' · ') || 'Pilote et écurie à choisir'}</small></span><em>Modifier</em></button>
    <h2 class="sur">Me prévenir</h2><div class="reglages">${ligne('Avant la fermeture', "Dans l'appli, tant que tu n'as rien posé", 'rappel')}${ligne('Mes points après la course', '', 'resultats')}${ligne('Les messages de mes groupes', '', 'messages')}</div>
    <h2 class="sur">Qui me voit</h2><div class="reglages"><div><span>Dans les classements<small>${S.zone ? `Monde, ${nomPays(S.zone.pays)}${S.zone.region ? `, ${esc(S.zone.region)}` : ''}` : 'Monde, Pays et Région'}</small></span>${inter(!!S.zone, S.zone ? 'zoneSortir' : 'zoneChoix', '', 'Dans les classements')}</div></div>
    <h2 class="sur">Mon compte</h2><div class="reglages">${EN_LIGNE ? aller('Sauvegarder avec mon e-mail', 'email') : ''}${aller('Joueurs bloqués', 'bloques')}${aller('Confidentialité et bonne conduite', 'confidentialite')}${aller(EN_LIGNE ? 'Supprimer mon compte' : 'Effacer mes données', 'deconnecter', 'rouge')}</div></div>` };
};

E.notifs = () => {
  const l = [], g = gp();
  if (S.reglages.messages) S.groupes.forEach((x) => { const n = nonLus(x); if (n) x.chat.slice(-n).filter((m) => m.de !== 'moi' && !m.moi).slice(-3).forEach((m) => l.push({ h: m.h, route: `chat/${x.id}`, image: m.sys ? '<span class="rond-emoji">🏁</span>' : avatar({ ...(x.membres.find((y) => (m.auteur ? y.id === m.auteur : y.nom === m.de)) || {}), id: '' }), t: m.sys || `${m.de} ${m.call ? 'a partagé son podium' : 't\'a écrit'}`, d: m.sys || m.call ? x.nom : `${x.nom} : « ${m.t} »` })); });
  const r = S.resultats.at(-1);
  if (S.reglages.resultats && r) {
    l.push({ h: r.h, route: 'resultats', image: '<span class="rond-emoji">🏁</span>', t: `${signe(r.total)} pts : Grand Prix ${de(GPS[r.manche].nom)}`, d: 'Touche pour voir le détail' });
    S.groupes.forEach((x) => { const m = maPlace(x); if (m.mvt > 0) l.push({ h: r.h, route: `groupe/${x.id}`, image: '<span class="rond-emoji">🏆</span>', t: `Tu passes ${rang(m.place)} du groupe`, d: x.nom }); });
  }
  l.sort((a, b) => (b.h || 0) - (a.h || 0));
  const jour = new Date().setHours(0, 0, 0, 0), ligne = (n) => `<button class="notif" data-go="${n.route}">${n.image}<span class="qui">${esc(n.t)}<small>${esc(n.d)}</small></span><time>${heure(n.h)}</time></button>`;
  const bloc = (t, x) => (x.length ? `<h2 class="sur">${t}</h2>${x.map(ligne).join('')}` : '');
  const urgent = g && !ferme() && !S.semaine.pose && S.reglages.rappel;
  S.notifsLues = true; save();
  return { html: `${entete('Notifications', { vers: 'accueil' })}<div class="corps">${urgent ? `<section class="urgent"><b>Il te reste ${rebours()} pour ${g.nom}</b>${bouton('Faire un pari', 'data-go="parier"', 'moyen noir')}${perso(reste() < 36e5 ? 'stresse' : 'content')}</section>` : ''}
    ${bloc("Aujourd'hui", l.filter((x) => x.h >= jour))}${bloc('Plus tôt', l.filter((x) => !(x.h >= jour)))}${!l.length && !urgent ? `<section class="carte-lilas entree-zone">${perso('endormi')}<b>Rien de neuf</b><p>Tu as tout vu. On te prévient dès que ça bouge.</p></section>` : ''}</div>` };
};

const T = (titre, l) => `<section class="bareme"><h3>${titre}</h3>${l.map(([a, b]) => `<div><span>${a}</span><b>${b}</b></div>`).join('')}</section>`;
const REGLES = {
  gp: () => `${T('Le podium', [['Le 1er exact', '15 pts'], ['Le 2e exact', '10 pts'], ['Le 3e exact', '8 pts'], ['Bon pilote, mauvaise marche', '3 pts'], ["Les trois dans l'ordre", '+10 pts']])}
    ${T('La grille complète', [['Un pilote à sa place exacte', '5 pts'], ['À une place près', '2 pts'], ['Le vainqueur', '+10 pts'], ["Le podium dans l'ordre", '+15 pts'], ['Le top 10 parfait', 'points × 2']])}
    <p class="gris petit">Podium ou grille complète : c'est l'un ou l'autre, pas les deux.</p>
    ${T('Les qualifs', [['La pole', '10 pts'], ["Le top 3 dans l'ordre", '+8 pts'], ['Une place exacte dans le top 10', '2 pts']])}
    ${T('La Sprint', [['Podium ou grille', 'points ÷ 2'], ['Le vainqueur', '+5 pts']])}
    ${T('Jusqu\'à quand ?', [['Tous les pronos du week-end', 'avant les premières qualifs']])}`,
  evenements: () => `${T('Comment ça marche', [['Tu choisis ta réponse', 'Oui, non, un pilote…'], ['Tu joues tes points', 'de 10 à 30 % de ton total'], ['À chaque Grand Prix', '50 pts offerts']])}
    ${T('Si tu as raison', [['Tu joues 50 pts à × 1,6', '+80 pts'], ['Tu joues 50 pts à × 4,5', '+225 pts']])}
    ${T('Si tu te trompes', [['Tu avais joué les points offerts', '0 pt'], ['Tu avais joué tes points', 'ils sont perdus']])}
    <p class="gris petit">Plus c'est rare, plus ça rapporte. Le chiffre ne change plus une fois que tu as joué.</p>`,
  saison: () => `${T('Les championnats', [['Le champion', '100 pts'], ["L'écurie championne", '80 pts'], ['Un pilote à sa place exacte', '10 pts'], ['Une écurie à sa place exacte', '8 pts']])}
    ${T('Plus tu joues tôt, plus ça rapporte', [['Avant le premier Grand Prix', '× 3'], ['Avant le 6e', '× 2'], ["Avant la pause d'été", '× 1,5'], ['Après', '× 1']])}
    ${T('La saison d\'après', [['Un pilote dans la bonne écurie', '10 pts'], ["Les deux pilotes d'une écurie", '+10 pts'], ['Un rookie bien placé', '+15 pts']])}
    ${T('Les mots à connaître', VOCAB)}`.replace('class="bareme"><h3>Les mots', 'class="bareme mots"><h3>Les mots'),
};
E.regles = () => ({ html: `${entete('Comment on gagne')}<div class="sous-entete">${onglets([['gp', 'Week-end'], ['evenements', 'Événements'], ['saison', 'Saison']], U.regles, 'regles')}</div>
    <div class="corps"><section class="carte-lilas vise"><b>Plus tu vises juste, plus tu gagnes</b><span>Des points, jamais d'argent</span>${perso('malin')}</section>${REGLES[U.regles]()}<p class="gris petit centre">Jeu de fans, non officiel. Aucun lien avec la Formule 1, la FIA, les écuries ni les pilotes, dont les noms et les marques leur appartiennent.</p></div>` });

// ============ Actions ============
const poserPari = (delta) => { const u = U.pari; const max = miseMax(S.solde, S.semaine.offerts); u.mise = Math.max(MISE_MIN, Math.min(max, delta)); vueMise(); };
function vueMise() {
  const { p, o, mise } = U.pari, max = miseMax(S.solde, S.semaine.offerts), non = ['oui', 'non'].includes(o.nom.toLowerCase());
  const rapides = [...new Set([10, 25, 50].filter((x) => x < max))];
  const html = `<p class="sur-lilas">${p.nom}</p><h2>${non ? `Tu dis ${o.nom.toLowerCase()}` : o.nom}</h2>
    <div class="mise"><button data-a="mise" data-v="${mise - 5}" aria-label="Moins">−</button><output>${pts(mise)}</output><button data-a="mise" data-v="${mise + 5}" aria-label="Plus">+</button></div>
    <div class="rapides">${rapides.map((x) => `<button aria-pressed="${x === mise}" data-a="mise" data-v="${x}">${x}</button>`).join('')}<button aria-pressed="${mise === max}" data-a="mise" data-v="${max}">Max ${max}</button></div>
    <div class="si-raison">Si tu as raison<b>+${pts(gain(mise, o.cote))}</b></div>${bouton(`Jouer ${pts(mise)}`, 'data-a="miser"')}`;
  const f = app.querySelector('.feuille.sombre');
  if (f) f.innerHTML = `<i class="poignee"></i>${html}`; else feuille(html, { sombre: true });
}
/** Choix du pilote d'un baquet 2028, en deux onglets. */
function vueSiege() {
  const { e, i, onglet } = U.siege, pris = Object.values(U.g28).flat(), l = CANDIDATS_28.filter((c) => !pris.includes(c.id) && c.rookie === (onglet === 'rookies'));
  const html = `<p class="gris">${ECU[e].nom} 2028</p><h2>Tu mets qui ?</h2><div class="filtres">${[['pilotes', 'Pilotes'], ['rookies', 'Rookies +15 pts']].map(([k, n]) => `<button aria-pressed="${k === onglet}" data-a="ongletSiege" data-v="${k}">${n}</button>`).join('')}</div>
    <div class="grille-persos quatre">${l.map((c) => `<button data-a="asseoir" data-v="${c.id}">${img(`pilotes/${c.id}`)}${c.nom}</button>`).join('')}</div>${U.g28[e][i] ? bouton(`Retirer ${CAND[U.g28[e][i]].nom}`, 'data-a="asseoir" data-v=""', 'lilas') : ''}`;
  const f = app.querySelector('.feuille.siege');
  if (f) f.innerHTML = `<i class="poignee"></i>${html}`; else feuille(html).firstChild.classList.add('siege');
}
function entrer() { S.onboarde = true; save(); go('accueil', true); enregistrerProfil(); }
const verifOuvert = () => { if (ferme()) { toast('Trop tard, les pronos sont fermés'); return false; } return true; };

const A = {
  retour: () => (history.length > 1 ? history.back() : go('accueil')),
  introSuivant() { if (U.etape < INTRO.length - 1) { U.etape++; rendre(); } else go('inscription/1'); },
  prefere(v) {
    if (!S.onboarde || S.casque === S.prefere) { S.casque = v; if (!S.onboarde) S.photo = null; }
    S.prefere = v; if (!S.onboarde) S.ecurie = PIL[v].e;
    save(); rendre();
  },
  ecurie(v) { S.ecurie = v; save(); rendre(); },
  sansPilote() { if (CAND[S.casque] && S.casque === S.prefere) S.casque = 'content'; S.prefere = null; if (!S.onboarde) S.ecurie = null; save(); if (S.onboarde) A.profilFini(); else go('inscription/2'); },
  sansEcurie() { S.ecurie = null; save(); if (S.onboarde) A.profilFini(); else go('inscription/3'); },
  profilFini() { save(); enregistrerProfil(); toast('Profil enregistré'); go('profil'); },
  modifier: () => feuille(`<h2>Ton profil</h2><div class="reglages">${[['3', 'Mon image et mon pseudo'], ['1', 'Mon pilote préféré'], ['2', 'Mon écurie préférée'], ['4', 'Ce qui me fait vibrer']].map(([n, t]) => `<button data-go="inscription/${n}">${t}<u>›</u></button>`).join('')}</div>`),
  tousPersos: () => feuille(`<h2>Choisis ton perso</h2><div class="grille-persos quatre">${[...PILOTES.map((p) => [p.id, p.nom]), ...EMOTIONS].map(([id, nom]) => `<button data-a="prendreCasque" data-v="${id}" aria-pressed="${!S.photo && S.casque === id}">${img(PIL[id] ? `pilotes/${id}` : `mascotte/${id}`)}${nom}</button>`).join('')}</div>`),
  badge(v) { const [e, n, d, ok] = BADGES[v]; toast(`${e} ${n} : ${ok() ? 'gagné !' : d.toLowerCase()}`); },
  interet(v) { S.interets = S.interets.includes(v) ? S.interets.filter((x) => x !== v) : [...S.interets, v]; save(); rendre(); },
  entrer,
  zone(v) { U.zone = v; rendre(); },
  zoneChoix() {
    const p = S.zone?.pays || 'FR';
    const d = feuille(`<h2>Ton classement</h2><form data-form="zone"><label class="champ clair"><span>Ton pays</span><select name="pays">${PAYS.map((x) => `<option value="${x.id}" ${x.id === p ? 'selected' : ''}>${x.nom}</option>`).join('')}</select></label><label class="champ clair" data-region></label>${bouton(S.zone ? 'Enregistrer' : 'Entrer dans les classements', 'type="submit"')}</form>${S.zone ? bouton('Sortir des classements', 'data-a="zoneSortir"', 'contour') : ''}`);
    const maj = () => { const l = REGIONS[d.querySelector('select').value]; d.querySelector('[data-region]').innerHTML = `<span>Ta région</span>${l ? `<select name="region">${l.map((x) => `<option ${x === S.zone?.region ? 'selected' : ''}>${x}</option>`).join('')}</select>` : `<input name="region" maxlength="60" placeholder="Facultatif" value="${esc(d.querySelector('select').value === S.zone?.pays ? S.zone.region || '' : '')}">`}`; };
    d.querySelector('select').addEventListener('change', maj); maj();
  },
  zoneSortir() { S.zone = null; S.joueurs = []; U.rangs = {}; save(); fermer(); rendre(); toast('Tu ne figures plus dans les classements'); pousser('choisir_zone', { p_pays: null, p_region: null }); },
  vue(v) { U.vue = v; rendre(); },
  champ: (v) => go(`saison/${v}`, true),
  seance: (v) => go(`call/${v}${v === 'qualifs' ? '' : `/${U.mode || 'podium'}`}`, true),
  regles(v) { U.regles = v; rendre(); app.querySelector('.corps').scrollTop = 0; },
  enjeu(v) { U.nouvelle.enjeu = v; rendre(); },
  filtreParis(v) { U.filtreParis = v; rendre(); },
  filtreActu(v) { U.filtreActu = v; rendre(); },
  placer(v) {
    const b = brouillon(U.seance), t = b.podium, i = t.indexOf(v);
    if (i >= 0) t[i] = null;
    else { const l = t.indexOf(null); if (l < 0) return toast('Podium complet : touche une marche pour la libérer'); t[l] = v; }
    b.grille = null; rendre();
  },
  retirer(v) { const b = brouillon(U.seance); b.podium[v] = null; b.grille = null; rendre(); },
  valider() {
    if (!verifOuvert()) return;
    const s = U.seance, b = brouillon(s), mode = U.modeVu, premier = !S.semaine.calls.course && s === 'course';
    S.semaine.calls[s] = { mode, ordre: [...b[mode]] };
    if (!EN_LIGNE && premier) S.groupes.forEach((g) => { if (g.membres.length > 1) { g.chat.push({ h: Date.now(), moi: true, sys: `${S.pseudo ? `${S.pseudo} a fait ses` : 'Tu as fait tes'} pronos pour ${gp().nom}` }); g.lu += 1; } });
    S.semaine.pose = true; U.feux = true; save(); go(`lights/${s}`);
    pousser('poser', { p_type: s, p_data: S.semaine.calls[s] });
  },
  /** Après le tout premier prono, on propose une fois les classements publics. */
  finCall() {
    if (S.zone || S.zoneProposee) return go('accueil');
    S.zoneProposee = true; save();
    feuille(`<div class="scene">${perso('euphorique')}</div><h2 class="centre">Te comparer au monde entier ?</h2><p class="gris centre">Ton pseudo, ton image et tes points seront visibles dans les classements Monde, Pays et Région. Tu peux en sortir quand tu veux.</p>${bouton('Entrer dans les classements', 'data-a="zoneChoix"')}${bouton('Plus tard', 'data-go="accueil"', 'contour')}`);
  },
  simuler() {
    feuille(`<div class="scene">${perso('stresse')}</div><h2 class="centre">Voir l'arrivée ${de(gp().nom)} ?</h2><p class="gris centre">Version démo : le week-end est simulé, puis tes pronos sont comptés. Tu ne pourras plus les modifier.</p>${bouton("Voir l'arrivée", 'data-a="arrivee"')}${bouton('Pas encore', 'data-a="fermer"', 'contour')}`);
  },
  arrivee: jouerArrivee,
  fermer: () => fermer(),
  pari(v) {
    const [id, opt] = v.split(':'), p = PARIS.find((x) => x.id === id);
    if (!verifOuvert()) return;
    if (miseMax(S.solde, S.semaine.offerts) < MISE_MIN) return toast('Plus assez de points pour jouer ce week-end');
    U.pari = { p, o: p.o.find((x) => x.id === opt), mise: 50 };
    poserPari(50);
  },
  mise: (v) => poserPari(+v),
  miser() {
    if (!U.pari || !verifOuvert()) return;
    const { p, o, mise } = U.pari, offert = Math.min(S.semaine.offerts, mise);
    S.semaine.offerts -= offert; S.solde -= mise - offert;
    S.semaine.paris.push({ id: p.id, opt: o.id, cote: o.cote, mise, offert });
    U.pari = null; save(); fermer(); rendre(); toast(`C'est joué : +${pts(gain(mise, o.cote))} si tu as raison`);
    pousser('miser', { p_pari: p.id, p_opt: o.id, p_mise: mise });
  },
  annulerPari(v) {
    if (!verifOuvert()) return;
    const x = S.semaine.paris.find((y) => y.id === v);
    S.semaine.offerts += x.offert; S.solde += x.mise - x.offert;
    S.semaine.paris = S.semaine.paris.filter((y) => y !== x); save(); rendre();
    pousser('annuler_pari', { p_pari: v });
  },
  validerChamp() { S.champ[U.champ] = { ordre: [...U.ordreChamp[U.champ]], mult: mult() }; save(); rendre(); toast(`Classement posé, points ${cote(mult())}`); pousser('poser_saison', { p_type: U.champ, p_data: S.champ[U.champ].ordre }); },
  baquet(v) { const [e, i] = v.split(':'); U.siege = { e, i: +i, onglet: 'pilotes' }; vueSiege(); },
  ongletSiege(v) { U.siege.onglet = v; vueSiege(); },
  asseoir(v) { const { e, i } = U.siege; U.g28[e][i] = v || null; fermer(); rendre(); },
  valider28() {
    const vides = LIBRES_28 - remplis(U.g28);
    S.grille28 = { sieges: structuredClone(U.g28), mult: mult() }; save(); rendre();
    toast(vides ? `Grille validée, encore ${vides} baquet${vides > 1 ? 's' : ''} libre${vides > 1 ? 's' : ''}` : 'Grille 2028 validée');
    pousser('poser_saison', { p_type: 'grille28', p_data: S.grille28.sieges });
  },
  voter(v) {
    const [g, i, k] = v.split(':'), m = groupe(g).chat[i];
    if (m.vote) m[m.vote]--;
    m.vote = m.vote === k ? null : k;
    if (m.vote) m[k] = (m[k] || 0) + 1;
    save(); rendre();
    pousser('voter', { p_message: m.id, p_choix: m.vote });
  },
  message(v) {
    const [g, i] = v.split(':'), m = groupe(g).chat[i], q = groupe(g).membres.find((x) => (m.auteur ? x.id === m.auteur : x.nom === m.de));
    feuille(`<h2>Ce message</h2><p class="gris">${esc(m.t)}</p>${bouton('Signaler et masquer', `data-a="signaler" data-v="${v}"`)}${q ? bouton(`Bloquer ${esc(q.nom)}`, `data-a="joueur" data-v="${g}:${q.id}"`, 'contour') : ''}${bouton('Annuler', 'data-a="fermer"', 'contour')}`);
  },
  joueurs(v) {
    const l = groupe(v).membres.filter((m) => m.id !== 'moi');
    feuille(`<h2>Les joueurs</h2>${l.length ? `<p class="gris">Touche quelqu'un pour le bloquer ou le signaler.</p><div class="reglages">${l.map((m) => `<button data-a="joueur" data-v="${v}:${m.id}">${esc(m.nom)}<u>${bloque(m.id) ? 'Bloqué' : '›'}</u></button>`).join('')}</div>` : "<p class=\"gris\">Personne d'autre ici pour l'instant.</p>"}${bouton('Fermer', 'data-a="fermer"', 'contour')}`);
  },
  joueur(v) {
    const [g, id] = v.split(':'), m = groupe(g).membres.find((x) => x.id === id);
    if (bloque(id)) return A.debloquerDemande(id);
    feuille(`<h2>Bloquer ${esc(m.nom)} ?</h2><p class="gris">Tu ne verras plus ses messages ni sa photo, dans aucun groupe. Son score reste au classement. Personne n'est prévenu.</p>${bouton('Bloquer', `data-a="bloquer" data-v="${id}"`)}${bouton('Bloquer et signaler', `data-a="bloquerSignaler" data-v="${id}"`, 'contour')}${bouton('Annuler', 'data-a="fermer"', 'contour')}`);
  },
  bloquer: (id) => bloquer(id, true),
  bloquerSignaler: (id) => bloquer(id, true, true),
  debloquer: (id) => bloquer(id, false),
  debloquerDemande(id) { const b = bloque(id); feuille(`<h2>Débloquer ${esc(b.nom)} ?</h2><p class="gris">Tu reverras ses messages et sa photo.</p>${bouton('Débloquer', `data-a="debloquer" data-v="${id}"`)}${bouton('Annuler', 'data-a="fermer"', 'contour')}`); },
  bloques: () => feuille(`<h2>Joueurs bloqués</h2>${S.bloques?.length ? `<div class="reglages">${S.bloques.map((b) => `<button data-a="debloquerDemande" data-v="${b.id}">${esc(b.nom)}<u>Débloquer</u></button>`).join('')}</div>` : '<p class="gris">Personne. Pour bloquer quelqu\'un, touche sa photo dans un chat.</p>'}${bouton('Fermer', 'data-a="fermer"', 'contour')}`),
  signaler(v) {
    const [g, i] = v.split(':'), [m] = groupe(g).chat.splice(i, 1);
    if (!EN_LIGNE) groupe(g).lu = groupe(g).chat.length;
    save(); fermer(); rendre(); toast('Message signalé et masqué'); pousser('signaler', { p_message: m.id });
  },
  partagerCall(v) {
    const c = S.semaine.calls.course;
    if (!c) return toast('Fais ton prono de la course avant de le partager');
    if (EN_LIGNE) return pousser('partager_call', { p_groupe: v });
    groupe(v).chat.push({ h: Date.now(), de: 'moi', call: c.ordre.slice(0, 3), ose: 0, jamais: 0 }); save(); rendre();
  },
  regle(v) { U.nouvelle.regles[v] = !U.nouvelle.regles[v]; rendre(); },
  choixIcone() {
    feuille(`<h2>L'icône du groupe</h2>${fichier('groupe', 'Choisir une image')}${U.nouvelle.image ? bouton("Retirer l'image", 'data-a="emoji" data-v=""', 'contour') : ''}<div class="emojis">${EMOJIS.map((e) => `<button data-a="emoji" data-v="${e}">${e}</button>`).join('')}</div>`);
  },
  emoji(v) { U.nouvelle.image = null; if (v) U.nouvelle.emoji = v; fermer(); rendre(); },
  menuGroupe(v) {
    const g = groupe(v);
    feuille(`<h2>${esc(g.nom)}</h2>${g.mien ? bouton("Changer le nom ou l'image", `data-go="nouveau/${v}"`) : ''}${bouton('Inviter', `data-go="inviter/${v}"`, 'lilas')}${bouton('Ouvrir le chat', `data-go="chat/${v}"`, 'lilas')}${bouton('Bloquer ou signaler un joueur', `data-a="joueurs" data-v="${v}"`, 'contour')}${bouton('Quitter le groupe', `data-a="quitter" data-v="${v}"`, 'contour')}`);
  },
  quitter: (v) => feuille(`<div class="scene">${perso('triste')}</div><h2 class="centre">Quitter ${esc(groupe(v).nom)} ?</h2><p class="gris centre">Tu ne verras plus son classement ni son chat.</p>${bouton('Quitter', `data-a="quitterOui" data-v="${v}"`)}${bouton('Rester', 'data-a="fermer"', 'contour')}`),
  async quitterOui(v) { if (EN_LIGNE && !await pousser('quitter', { p_groupe: v })) return; S.groupes = S.groupes.filter((g) => g.id !== v); save(); go('groupes', true); },
  copierLien: (v) => copier(lien(groupe(v)), 'Lien copié'),
  async envoyer(v) {
    const g = groupe(v), text = `Rejoins « ${g.nom} » sur Front Row, code ${g.code}`;
    if (!await partager({ text, url: lien(g) })) copier(`${text} : ${lien(g)}`, 'Message copié');
  },
  storyInvite: (v) => story({ gp: gp()?.img || 'monaco', mascotte: 'content', titre: groupe(v).nom, grand: groupe(v).code, sous: "Entre ce code dans l'appli", phrase: 'Rejoins mon groupe', bas: 'Front Row, le prono Grand Prix entre potes' }),
  storyCall: (s) => story({ gp: gp().img, titre: { course: 'Mon podium', sprint: 'Ma Sprint', qualifs: 'Mes qualifs' }[s], droite: gp().nom, trio: S.semaine.calls[s].ordre.slice(0, 3), phrase: 'Tu fais mieux ?', bas: signature() }),
  storyResultat(v) { const r = S.resultats[v], g = GPS[r.manche]; story({ gp: g.img, mascotte: r.humeur, titre: 'Mes points', droite: g.nom, grand: signe(r.total), sous: r.total > 0 ? 'Et toi, tu as fait combien ?' : 'La prochaine sera la bonne', phrase: `${g.nom}, c'est fini`, bas: signature() }); },
  storyGrille(v) { const g = groupe(v), m = maPlace(g), p = classement(g)[0]; story({ gp: (gp() || GPS.at(-1)).img, mascotte: m.place === 1 ? 'euphorique' : 'malin', titre: g.nom, grand: rang(m.place), sous: m.place === 1 ? `${pts(m.total)}, je mène` : `à ${pts(p.total - m.total)} de la tête`, phrase: m.place === 1 ? 'Qui me rattrape ?' : 'Je remonte', bas: `Rejoins-moi : ${g.code}` }); },
  reagir(v) { const [id, e] = v.split(':'); S.reactions[id] = S.reactions[id] === e ? null : e; save(); rendre(); },
  prendreCasque(v) { S.casque = v; S.photo = null; save(); fermer(); rendre(); if (S.onboarde) enregistrerProfil(); },
  email: () => feuille(`<h2>Sauvegarder ton compte</h2><p class="gris">Ajoute ton e-mail pour retrouver tes points et tes groupes sur un autre téléphone.</p><form data-form="email"><label class="champ clair"><span>Ton e-mail</span><input type="email" name="email" required autocomplete="email"></label>${bouton('Envoyer la confirmation', 'type="submit"')}</form>`),
  retrouver: () => feuille(`<h2>Retrouver ton compte</h2><p class="gris">On t'envoie un code sur l'e-mail associé à ton compte.</p><form data-form="retrouver"><label class="champ clair"><span>Ton e-mail</span><input type="email" name="email" required autocomplete="email"></label>${bouton('Recevoir un code', 'type="submit"')}</form>`),
  reglage(v) { S.reglages[v] = !S.reglages[v]; save(); rendre(); },
  confidentialite: () => feuille(`<h2>Confidentialité</h2><p class="gris">${EN_LIGNE ? "Ton pseudo, ta photo, tes pronos et tes messages sont gardés sur le serveur de Front Row. Les membres de tes groupes voient ton pseudo, ta photo, tes points et tes messages. Les classements publics sont facultatifs." : "Ton pseudo, ta photo, tes pronos et tes groupes sont gardés dans ce navigateur. Rien n'est envoyé à un serveur."}</p><a class="btn contour" href="${RACINE}confidentialite.html" target="_blank" rel="noopener">Tout lire</a>${bouton('Compris', 'data-a="fermer"')}`),
  deconnecter: () => feuille(`<div class="scene">${perso('triste')}</div><h2 class="centre">${EN_LIGNE ? 'Supprimer ton compte' : 'Effacer tes données'} ?</h2><p class="gris centre">Tes pronos, tes points et tes messages seront supprimés${EN_LIGNE ? ', pour toujours' : ' de cet appareil'}.</p>${bouton('Tout effacer', 'data-a="effacer"')}${bouton('Annuler', 'data-a="fermer"', 'contour')}`),
  async effacer() { if (EN_LIGNE && Sy.connecte()) { try { await Sy.supprimer(); } catch (e) { return toast(e.message); } } St.reset(); purger(); U.etape = 0; go('intro', true); },
  recommencer() { const { pseudo, photo, casque, interets, prefere, ecurie, zone } = S; St.reset(); Object.assign(S, { pseudo, photo, casque, interets, prefere, ecurie, onboarde: true }); if (zone) St.activerZone(zone.pays, zone.region); save(); purger(); rendre(); },
};
const fichier = (cible, t) => `<label class="btn fichier">${ic('image', 20)}${t}<input type="file" accept="image/*" data-image="${cible}"></label>`;
async function enregistrerProfil() { if (EN_LIGNE && Sy.connecte()) try { await Sy.profil(); } catch (e) { toast(e.message); } }
function purger() { Object.assign(U, { brouillon: {}, ordreChamp: {}, g28: null, pari: null, nouvelle: null, mode: null, siege: null, filtreParis: 'une', rangs: {}, zone: null }); }
const signature = () => (S.groupes[0]?.mien ? `Rejoins-moi : ${S.groupes[0].code}` : 'Front Row, le prono Grand Prix entre potes');

function jouerArrivee() {
  const w = S.semaine, r = simulerGP(gp().s), d = depouiller(w, r);
  compterF1(S.pointsF1, r);
  const bloc = (n) => d.blocs.find((b) => b.nom === n)?.total || 0;
  S.solde += d.calls + d.retour;
  for (const g of S.groupes) {
    const moi = d.total - (g.regles.sprint ? 0 : bloc('Sprint'));
    for (const m of g.membres) m.hist.push(m.id === 'moi' ? moi : scorePote(r));
  }
  S.joueurs.forEach((j) => { j.points += scorePote(r); });
  const res = { h: Date.now(), manche: S.manche, qualifs: r.qualifs, sprint: r.sprint, course: r.course, calls: w.calls, blocs: d.blocs, paris: d.paris, net: d.net, total: d.total, humeur: humeur(d.total) };
  S.manche++;
  if (fini()) {
    const l = [['pilotes', St.classementPilotes()], ['constructeurs', St.classementEcuries()]].filter(([t]) => S.champ[t])
      .map(([t, ordre]) => [`Championnat ${t === 'pilotes' ? 'pilotes' : 'écuries'} (${cote(S.champ[t].mult)})`, scoreChampionnat(S.champ[t].ordre, ordre, t, S.champ[t].mult)]);
    if (l.length) {
      const tot = l.reduce((a, [, v]) => a + v, 0);
      res.saison = { total: tot, lignes: l }; res.total += tot; S.solde += tot;
      S.groupes.forEach((g) => { g.membres.find((m) => m.id === 'moi').hist[g.membres.find((m) => m.id === 'moi').hist.length - 1] += tot; });
    }
  }
  S.resultats.push(res); S.points += res.total;
  S.semaine = St.nouvelleSemaine(); S.notifsLues = false;
  U.brouillon = {}; U.mode = null; U.filtreParis = 'une'; U.vue = 'gp';
  save(); fermer(); go('resultats');
}

const F = {
  async compte(d) {
    S.pseudo = d.pseudo.trim();
    if (!S.pseudo) return toast('Choisis un pseudo');
    save();
    if (S.onboarde) return A.profilFini();
    if (EN_LIGNE) { try { await Sy.inscrire(); } catch (e) { return toast(e.message); } }
    if (U.apres) { const h = U.apres; U.apres = null; S.onboarde = true; save(); location.hash = h; return rendre(); }
    go('inscription/4');
  },
  async email(d) { try { await Sy.lierEmail(d.email); fermer(); toast('Regarde tes e-mails pour confirmer'); } catch (e) { toast(e.message); } },
  async retrouver(d) {
    try { await Sy.demanderCode(d.email); } catch (e) { return toast(e.message); }
    feuille(`<h2>Entre le code reçu</h2><form data-form="code"><input type="hidden" name="email" value="${esc(d.email)}"><label class="champ clair"><span>Code</span><input name="code" required inputmode="numeric" autocomplete="one-time-code"></label>${bouton('Me connecter', 'type="submit"')}</form>`);
  },
  async code(d) { try { await Sy.verifierCode(d.email, d.code.trim()); if (await Sy.tirer()) go('accueil', true); else toast('Aucun profil sur ce compte'); } catch (e) { toast(e.message); } },
  async zone(d) {
    if (EN_LIGNE) { fermer(); U.rangs = {}; return pousser('choisir_zone', { p_pays: d.pays, p_region: d.region || null }); }
    St.activerZone(d.pays, (d.region || '').trim()); save(); fermer(); rendre();
  },
  async rejoindre(d) {
    const m = d.code.toUpperCase().match(/FR-[A-Z0-9]{4,6}/);
    if (!m) return toast('Le code ressemble à FR-7K2Q');
    if (EN_LIGNE) {
      try { const id = await Sy.appel('rejoindre', { p_code: m[0] }); await Sy.tirer(); return go(`groupe/${id}`, true); } catch (e) { return toast(e.message); }
    }
    const g = S.groupes.find((x) => x.code === m[0]) || creer({ nom: (d.nom || `Groupe ${m[0]}`).slice(0, 28), emoji: '🏁', image: null, mien: false, enjeu: '', regles: { sprint: true } }, m[0]);
    S.onboarde = true; save(); go(`groupe/${g.id}`, true);
  },
  async nouveau(d) {
    const nom = d.nom.trim(), enjeu = d.enjeu.trim(), { id, emoji, image, regles } = U.nouvelle;
    if (!nom) return toast('Donne un nom à ton groupe');
    if (id) {
      if (EN_LIGNE && !await pousser('modifier_groupe', { p_groupe: id, p_nom: nom, p_emoji: emoji, p_image: image, p_enjeu: enjeu })) return;
      if (!EN_LIGNE) Object.assign(groupe(id), { nom, emoji, image, enjeu });
      U.nouvelle = null;
      if (!save()) toast('Mémoire pleine : essaie sans image');
      return go(`groupe/${id}`, true);
    }
    let g;
    if (EN_LIGNE) {
      try { g = { id: await Sy.appel('creer_groupe', { p_nom: nom, p_emoji: emoji, p_image: image, p_regles: regles, p_enjeu: enjeu }) }; await Sy.tirer(); } catch (e) { return toast(e.message); }
    } else {
      const abc = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
      g = creer({ nom, emoji, image, enjeu, regles, mien: true }, `FR-${Array.from({ length: 4 }, () => abc[Math.floor(Math.random() * abc.length)]).join('')}`);
    }
    U.nouvelle = null; S.onboarde = true;
    if (!save()) toast('Mémoire pleine : essaie sans image');
    go(`inviter/${g.id}`, true);
  },
  message(d, f) {
    const t = d.t.trim(), g = groupe(f.dataset.id);
    if (!t) return;
    g.chat.push({ h: Date.now(), de: 'moi', t }); if (!EN_LIGNE) g.lu = g.chat.length;
    f.reset(); save(); rendre(); app.querySelector('.saisie input').focus();
    pousser('ecrire', { p_groupe: g.id, p_texte: t });
  },
};
function creer(g, code) { const n = { ...g, id: code.toLowerCase(), code, chat: [], lu: 0, membres: [{ id: 'moi', hist: [0] }] }; S.groupes.push(n); return n; }

// ============ Routeur ============
let demonter = null, routeActuelle = '';
function go(r, remplacer = false) {
  fermer();
  const h = `#/${r}`;
  if (location.hash === h) return rendre();
  if (remplacer) location.replace(h); else location.hash = h;
}
function rendre() {
  const [chemin, q = ''] = location.hash.replace(/^#\/?/, '').split('?');
  const [nom, ...params] = chemin.split('/').map((x) => { try { return decodeURIComponent(x); } catch { return x; } });
  const libres = ['splash', 'intro', 'inscription', 'rejoindre', 'regles'];
  let ecran = Object.hasOwn(E, nom) ? nom : 'splash';
  if (!S.onboarde && !libres.includes(ecran)) ecran = 'intro';
  if (EN_LIGNE && !Sy.connecte() && ['rejoindre', 'nouveau'].includes(ecran)) { U.apres = location.hash; ecran = 'inscription'; params.splice(0, params.length, '3'); }
  const meme = routeActuelle === chemin;
  const defile = [...app.querySelectorAll('.corps, .defile')].map((x) => [x.scrollTop, x.scrollLeft]);
  const saisie = meme && app.querySelector('.saisie input')?.value, ecrit = meme && document.activeElement?.closest?.('.saisie');
  const focus = meme && document.activeElement?.closest?.('[data-a]');
  demonter?.();
  const v = E[ecran](params, new URLSearchParams(q));
  app.innerHTML = `<div class="ecran ${v.sombre ? 'sombre' : ''} e-${ecran} ${meme ? '' : 'entre'}"><div class="statut" aria-hidden="true">${new Date().toLocaleTimeString('fr-FR', { hour: 'numeric', minute: '2-digit' })}</div>${v.html}</div>`;
  if (meme) {
    app.querySelectorAll('.corps, .defile').forEach((x, i) => { if (defile[i]) [x.scrollTop, x.scrollLeft] = defile[i]; });
    if (focus) app.querySelector(`[data-a="${focus.dataset.a}"][data-v="${CSS.escape(focus.dataset.v || '')}"]`)?.focus({ preventScroll: true });
  }
  if (saisie) app.querySelector('.saisie input').value = saisie;
  if (ecrit) app.querySelector('.saisie input')?.focus({ preventScroll: true });
  routeActuelle = chemin;
  demonter = v.mount?.(app) || null;
}

app.addEventListener('click', (e) => {
  const b = e.target.closest('[data-go],[data-a]');
  if (!b || b.disabled) return;
  if (b.dataset.go !== undefined) return go(b.dataset.go);
  A[b.dataset.a](b.dataset.v);
});
app.addEventListener('submit', (e) => { e.preventDefault(); F[e.target.dataset.form](Object.fromEntries(new FormData(e.target)), e.target); });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') fermer(); });
window.addEventListener('hashchange', () => { fermer(); rendre(); });
app.addEventListener('change', async (e) => {
  const cible = e.target.dataset.image, f = e.target.files?.[0];
  if (!cible || !f) return;
  let v;
  try { v = await vignette(f); } catch (x) { return toast(x.message); }
  fermer();
  if (cible === 'profil') { S.photo = v; if (!save()) toast('Mémoire pleine : image non gardée'); rendre(); if (S.onboarde) enregistrerProfil(); } else { U.nouvelle.image = v; rendre(); }
});

let etaitFerme = ferme();
setInterval(() => {
  document.querySelectorAll('[data-rebours]').forEach((x) => { x.textContent = rebours(); });
  document.querySelectorAll('[data-compteur]').forEach((x) => { x.innerHTML = compteur(); });
  if (ferme() !== etaitFerme) { etaitFerme = ferme(); if (!app.querySelector('.voile')) rendre(); }
}, 1000);

// --- En ligne : on relit le serveur au démarrage, puis régulièrement (5 s dans un chat, 60 s ailleurs) ---
let derniereLecture = 0;
async function relire() {
  if (!Sy.connecte() || document.hidden) return;
  derniereLecture = Date.now();
  const avant = JSON.stringify(S);
  try { await Sy.tirer(); } catch { return; }
  const occupe = app.querySelector('.voile, .glisse') || (document.activeElement?.matches?.('input, select') && !document.activeElement.closest('.saisie'));
  if (JSON.stringify(S) !== avant && !occupe) rendre();
}
if (EN_LIGNE) {
  relire();
  setInterval(() => { if (Date.now() - derniereLecture > (routeActuelle.startsWith('chat') ? 5e3 : 60e3)) relire(); }, 1000);
  document.addEventListener('visibilitychange', relire);
}
if (!NATIF && 'serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register(`${RACINE}sw.js`).catch(() => { /* l'appli marche aussi sans */ });
rendre();
