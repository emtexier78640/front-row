// Routeur, écrans et actions.
import { PILOTES, PIL, ECURIES, ECU, GPS, PAUSE_ETE, PARIS, BONUS, OFFICIELS_28, CANDIDATS_28, CAND, INTERETS, EMOTIONS, ACTUS, VOCAB } from './data.js';
import * as St from './store.js';
import { S, save, gp, fini, ferme, total, nomDe, classement, maPlace, mesPoints } from './store.js';
import { MISE_MIN, miseMax, gain, multiplicateur, scoreChampionnat } from './scoring.js';
import { simulerGP, scorePote, depouiller } from './simulation.js';
import { ic, cadenas, esc, cote, pts, signe, logo, img, de, rond, entete, info, bouton, onglets, initiale, avatarPilote, inter, nav, frise, feuille, fermer, toast, choisir, norm, triable, ligneTri, story, copier } from './ui.js';
import qrcode from './vendor/qrcode.mjs';

const app = document.getElementById('app');
// État d'affichage, non sauvegardé
const U = { seance: 'course', mode: null, brouillon: {}, onglet: 'potes', vue: 'gp', champ: 'pilotes', ordreChamp: {}, filtreParis: 'Tous', filtreActu: 'Tout', pari: null, g28: null, etape: 0, nouvelle: null, feux: false };

const SEANCES = () => [['qualifs', 'Qualifs'], ...(gp()?.s ? [['sprint', 'Sprint']] : []), ['course', 'Course']];
const pilotesListe = () => PILOTES.map((p) => ({ id: p.id, nom: `${p.prenom} ${p.nom}`, info: ECU[p.e].nom, img: `pilotes/${p.id}` }));
const groupe = (id) => S.groupes.find((g) => g.id === id);
const mult = () => multiplicateur(S.manche, PAUSE_ETE);
const lien = (g) => `${location.origin}${location.pathname}#/rejoindre/${g.code}?n=${encodeURIComponent(g.nom)}`;

function rebours() {
  const ms = S.semaine.deadline - Date.now();
  if (ms <= 0) return 'Calls fermés';
  const m = Math.ceil(ms / 6e4), j = Math.floor(m / 1440), h = Math.floor((m % 1440) / 60);
  return `Tour de formation dans ${j ? `${j} j ${h} h` : h ? `${h} h ${m % 60} min` : `${m} min`}`;
}
const pastilleRebours = () => `<span data-rebours>${rebours()}</span>`;

// --- Brouillon du call en cours ---
function brouillon(s = U.seance) {
  const pose = S.semaine.calls[s];
  U.brouillon[s] ??= { grille: pose?.mode === 'grille' ? [...pose.ordre] : PILOTES.map((p) => p.id), podium: pose?.mode === 'podium' ? [...pose.ordre] : [null, null, null], mode: pose?.mode || 'grille' };
  return U.brouillon[s];
}

// ============ Écrans ============
const E = {};

E.splash = () => ({ sombre: true, html: `<div class="splash">${img('mascotte/base', 'fondu')}${logo}</div>`,
  mount() { const t = setTimeout(() => go(S.onboarde ? 'accueil' : 'intro', true), 1300); return () => clearTimeout(t); } });

const INTRO = [
  ['malin', 'Pose ton call', "Toute ta grille d'arrivée, ou juste le podium, en moins d'une minute."],
  ['euphorique', 'Défie tes potes', 'Un classement par groupe de potes, toute la saison. Qui prend la pole ?'],
  ['fan', "Suis l'actu", "L'essentiel de la F1, court et sans jargon."],
];
E.intro = () => {
  const [m, t, d] = INTRO[U.etape];
  return { sombre: true, html: `<div class="corps intro"><button class="lien passer" data-go="compte">Passer</button>
    <div class="illu">${img(`mascotte/${m}`, 'fondu')}</div><h1 class="t1">${t}</h1><p class="gris">${d}</p></div>
    <footer class="pied-intro"><span class="points">${INTRO.map((_, i) => `<i class="${i === U.etape ? 'ici' : ''}"></i>`).join('')}</span>${bouton('Suivant', 'data-a="introSuivant"', 'court')}</footer>` };
};

E.compte = () => ({ sombre: true, html: `${entete('Créer ton profil', { vers: 'intro' })}<form class="corps" data-form="compte">
    <div class="illu petite">${img('mascotte/content', 'fondu')}</div>
    <label class="champ"><span>Ton pseudo</span><input name="pseudo" maxlength="16" required autocomplete="nickname" placeholder="Léa" value="${esc(S.pseudo)}"></label>
    <p class="gris petit">Ton profil reste sur cet appareil. Pas d'e-mail ni de mot de passe dans cette version.</p>
    <div class="pousse"></div>${bouton('Continuer', 'type="submit"')}</form>` });

E.vibrer = () => ({ sombre: true, html: `<header class="entete">${rond('chev', 'data-go="compte"', 'Retour')}</header><div class="corps vibrer">
    <h1 class="t1">Qu'est-ce qui te fait vibrer ?</h1><p class="gris">Choisis ce que tu aimes, on règle ta grille pour toi.</p>
    <div class="etapes"><i class="on"></i><i class="on"></i><i></i><i></i><i></i></div>
    <div class="vrac">${INTERETS.map(([n, c, r, x, y]) => `<button class="chip ${c}" style="left:${x}px;top:${y}px;--r:${r}deg" aria-pressed="${S.interets.includes(n)}" data-a="interet" data-v="${n}">${n}</button>`).join('')}</div></div>
    <footer class="pied">${bouton('Continuer', 'data-go="rejoindre"')}</footer>` });

E.rejoindre = ([code], q) => ({ sombre: true, html: `<header class="entete">${rond('chev', `data-go="${S.onboarde ? 'grilles' : 'vibrer'}"`, 'Retour')}</header><form class="corps" data-form="rejoindre">
    <h1 class="t1">Rejoins ta grille</h1><p class="gris centre">Un pote t'a envoyé un code ? C'est ici.</p>
    <input type="hidden" name="nom" value="${esc(q.get('n') || '')}">
    <label class="champ"><span>Code ou lien d'invitation</span><input name="code" required placeholder="FR-7K2Q" autocapitalize="characters" value="${esc(code || '')}"></label>
    ${bouton('Rejoindre', 'type="submit"')}<div class="ou">ou</div>
    <button type="button" class="carte-lilas" data-go="nouvelle"><b>Créer ma grille</b><span>Un nom, un emoji, et tu invites tes potes.</span></button>
    <div class="pousse"></div><button type="button" class="lien centre" data-a="entrer">Plus tard</button></form>` });

E.accueil = () => {
  const w = S.semaine;
  let titre, texte, action;
  if (fini()) [titre, texte, action] = ['La saison est finie', `Tu termines avec ${pts(S.solde)}`, bouton('Nouvelle saison', 'data-a="recommencer"', 'pilule')];
  else if (w.pose || ferme()) [titre, texte, action] = [`${gp().nom} ce week-end`, w.pose ? 'Ton call est posé, à toi le drapeau' : 'Les calls sont fermés', bouton("Voir l'arrivée", 'data-a="simuler"', 'pilule')];
  else [titre, texte, action] = [`${gp().nom} ce week-end`, 'Pose ton call avant les qualifs', bouton('Poser mon call', 'data-go="call"', 'pilule')];
  const gs = S.groupes.filter((g) => g.type === U.onglet);
  return { sombre: true, html: `<header class="barre">${rond('grid', 'data-a="menu"', 'Tous les calls', 'nu')}${logo}<span class="cloche">${rond('bell', 'data-go="notifs"', 'Notifications', 'nu')}${S.notifsLues ? '' : '<i></i>'}</span></header>
    <div class="corps panneau">
      <section class="carte-gp">${img(w.pose ? 'mascotte/euphorique' : 'mascotte/base', 'fondu')}<h2>${titre}</h2><p>${texte}</p>${action}</section>
      <div class="raccourcis"><button data-go="grille/${S.groupes[0]?.id || ''}"><i>${ic('users')}</i>Ma grille</button><button data-go="inviter/${S.groupes[0]?.id || ''}"><i>${ic('invite')}</i>Inviter</button><button data-go="actu"><i>${ic('news', 20)}</i>Actu F1</button></div>
      <div class="titre-ligne"><h2>Tes grilles</h2><button class="lien" data-go="grilles">Voir tout</button></div>
      ${onglets([['potes', 'Potes'], ['famille', 'Famille']], U.onglet, 'onglet', 'citron')}
      <div class="deux">${gs.map(carteGrille).join('')}</div>
      <div class="titre-ligne"><h2>Tous les calls</h2></div>
      <div class="programme">${programme()}</div>
    </div>${nav('accueil')}` };
};
const carteGrille = (g) => {
  const m = maPlace(g);
  return `<button class="carte-grille" data-go="chat/${g.id}"><span class="dedans">${pile(g)}<b>${esc(g.nom)}</b><small>${g.membres.length} membre${g.membres.length > 1 ? 's' : ''}</small></span><span class="bas"><b>P${m.place}</b><span>${pts(m.total)}</span></span></button>`;
};
const pile = (g) => `<span class="pile">${classement(g).slice(0, 3).map((m) => initiale(nomDe(m), m.c)).join('')}</span>`;
const PROG = [['call', 'P1 → P22', 'Ta grille', 'Place les 22 pilotes, ou juste le podium.'], ['paris', '× 2,4', 'Les événements', 'Mise tes points sur une cote.'],
  ['saison', '×', 'Les championnats', 'Pilotes et constructeurs de l\'année.'], ['grille2028', 'N+1', "La saison d'après", 'Qui roule où en 2028.']];
const programme = () => PROG.map(([r, s, t, d]) => `<button data-go="${r}"><em>${r === 'saison' ? cote(mult()) : s}</em><span><b>${t}</b><small>${d}</small></span></button>`).join('');

E.call = ([seance]) => {
  if (fini()) return E.accueil();
  if (seance && SEANCES().some(([s]) => s === seance)) U.seance = seance;
  if (!SEANCES().some(([s]) => s === U.seance)) U.seance = 'course';
  const s = U.seance, b = brouillon(), qualif = s === 'qualifs';
  const podium = !qualif && b.mode === 'podium';
  const manque = b.podium.filter((x) => !x).length;
  const verbe = S.semaine.calls[s] ? 'Mettre à jour' : 'Valider';
  const mode = qualif ? '<span class="puce on">Grille de départ</span>' : ['grille', 'podium'].map((m) => `<button class="puce ${b.mode === m ? 'on' : ''}" aria-pressed="${b.mode === m}" data-a="mode" data-v="${m}">${m === 'grille' ? 'Grille complète' : 'Podium seul'}</button>`).join('');
  const aide = podium ? (manque ? `Encore ${manque} pilote${manque > 1 ? 's' : ''} à placer` : 'Touche une marche pour changer') : { qualifs: '10 pts pour le poleman, 2 pts par place exacte en Q3', sprint: 'Barème de la course × 0,5, +5 pts pour le vainqueur', course: '5 pts par pilote à sa place exacte' }[s];
  return { html: `${entete(`${gp().nom}, ton call`, { pastille: pastilleRebours(), droite: info, vers: 'accueil' })}
    <div class="sous-entete">${onglets(SEANCES().map(([id, n]) => [id, n + (S.semaine.calls[id] ? ' ✓' : '')]), s, 'seance')}
    <div class="modes">${mode}<span>${podium ? '3 pilotes' : '22 pilotes'}</span></div></div>
    <div class="corps">${podium ? vuePodium(b.podium) : `<ol class="tri">${b.grille.map((id, i) => ligneTri(id, i, avatarPilote(id), PIL[id].nom, ECU[PIL[id].e].nom)).join('')}</ol>`}</div>
    <footer class="pied"><p>${aide}</p>${bouton(`${verbe} ${podium ? 'mon podium' : 'ma grille'}`, `data-a="valider" ${(podium && manque) || ferme() ? 'disabled' : ''}`)}</footer>`,
    mount(el) {
      const ul = el.querySelector('.tri');
      if (ul) triable(ul, (o) => { b.grille = o; });
      el.querySelector('.recherche input')?.addEventListener('input', (e) => {
        const q = norm(e.target.value);
        el.querySelectorAll('.pilotes button').forEach((x) => { x.hidden = !norm(x.textContent).includes(q); });
      });
    } };
};
const vuePodium = (t) => `<section class="podium">${[1, 0, 2].map((i) => {
  const p = t[i] && PIL[t[i]];
  return `<button class="marche m${i + 1} ${p ? '' : 'vide'}" data-a="retirer" data-v="${i}" ${p ? '' : 'disabled'} aria-label="P${i + 1} : ${p ? `${p.nom}, retirer` : 'à toi'}">
    <span class="medaillon">${p ? p.nom[0] : ic('plus')}</span><b>${p ? p.nom : 'À toi'}</b><small>${p ? ECU[p.e].nom : ''}</small><span class="bloc">P${i + 1}</span></button>`;
}).join('')}</section>
  <label class="recherche">${ic('search')}<input type="search" placeholder="Rechercher un pilote" aria-label="Rechercher un pilote"></label>
  <div class="pilotes">${[...PILOTES].sort((a, b) => t.includes(b.id) - t.includes(a.id)).map((p) => {
    const i = t.indexOf(p.id);
    return `<button data-a="placer" data-v="${p.id}" ${i >= 0 ? 'class="place"' : ''}>${initiale(p.nom, ['citron', 'lilac', 'soft'][i] || 'soft')}<span><b>${p.nom}</b><small>${i >= 0 ? `Placé P${i + 1}` : ECU[p.e].nom}</small></span></button>`;
  }).join('')}</div>`;

E.bonus = () => ({ html: `${entete('Bonus (facultatif)', { pastille: '+3 pts par bonne réponse', vers: 'call/course' })}<div class="corps espace">
    ${BONUS.map((b) => { const c = S.semaine.bonus[b.id]; return `<section class="carte"><div class="titre-ligne"><h3>${b.nom}</h3><span class="pastille">+3 pts</span></div><button class="select ${c ? 'on' : ''}" data-a="bonus" data-v="${b.id}">${c ? `${img(`pilotes/${c}`, 'mini')}${PIL[c].nom}` : 'Choisir un pilote'}</button></section>`; }).join('')}
    </div><footer class="pied">${bouton('Poser mon call', 'data-a="poser"')}</footer>` });

E.lights = () => {
  const c = S.semaine.calls, nom = gp()?.nom, principal = c.course || c.sprint || c.qualifs;
  if (!principal) return E.accueil();
  const b = BONUS.filter((x) => S.semaine.bonus[x.id]);
  const autres = SEANCES().filter(([s]) => c[s]).map(([, n]) => n).join(', ');
  const anime = U.feux; U.feux = false;
  return { sombre: true, html: `<div class="corps lights ${anime ? 'anime' : ''}"><div class="halo"></div>${rond('close', 'data-go="accueil"', 'Fermer', 'fermer')}
    ${img('mascotte/base', 'medaille')}<div class="feux"><i></i><i></i><i></i><i></i><i></i></div><h1 class="display">Lights out !</h1><p class="gris">Ton call est posé. Rendez-vous au drapeau à damier.</p>
    <section class="recap"><div class="titre-ligne"><b>Ton call pour ${nom}</b><small>Modifiable jusqu'aux qualifs</small></div>
      <div class="trois">${principal.ordre.slice(0, 3).map((id, i) => `<span><b>P${i + 1}</b>${PIL[id].nom}</span>`).join('')}</div>
      <div class="titre-ligne"><small>${b.length ? `Bonus : ${b.map((x) => `${x.court} pour ${PIL[S.semaine.bonus[x.id]].nom}`).join(', ')}` : `Posé : ${autres}`}</small>${b.length ? `<b class="jaune">+${b.length * 3} pts possibles</b>` : ''}</div></section></div>
    <footer class="pied serre">${bouton(`${ic('share', 18)}Partager en story`, 'data-a="storyCall"')}${bouton('Voir ma grille', `data-go="grille/${S.groupes[0]?.id || ''}"`, 'contour')}</footer>` };
};

E.resultats = ([i]) => {
  const r = S.resultats[i ?? S.resultats.length - 1];
  if (!r) return E.calendrier();
  const g = S.groupes[0], c = r.calls.course || r.calls.sprint;
  const res = r.calls.course ? r.course : r.sprint;
  const top = c ? c.ordre.slice(0, 3) : [];
  return { html: `${entete('Drapeau à damier', { pastille: `Grand Prix ${de(GPS[r.manche].nom)}`, vers: 'accueil' })}<div class="corps espace">
    <section class="bilan">${img(`mascotte/${r.humeur}`, 'fondu')}<b>${signe(r.total)} pts</b></section>
    <section class="carte"><h3>Le podium</h3>${res && c ? top.map((id, k) => { const ok = res[k] === id, la = res.slice(0, 3).includes(id); return `<div class="verdict"><b>P${k + 1}</b>${avatarPilote(id)}<span class="qui"><b>${PIL[id].nom}</b><small>Vrai P${k + 1} : ${PIL[res[k]].nom}</small></span><em class="${ok ? 'ok' : la ? 'presque' : 'ko'}">${ok ? 'Exact' : la ? 'Presque' : 'Raté'}</em></div>`; }).join('') : `<p class="gris">Pas de call course ce week-end. Vainqueur : ${PIL[r.course[0]].nom}.</p>`}</section>
    ${r.blocs.map((b) => `<section class="carte detail"><div class="titre-ligne"><h3>${b.nom}</h3><b>${signe(b.total)} pts</b></div>${b.lignes.map(([l, v]) => `<div><span>${l}</span><b>+${v}</b></div>`).join('') || '<p class="gris">Rien cette fois.</p>'}</section>`).join('')}
    ${r.paris.length ? `<section class="carte detail"><div class="titre-ligne"><h3>Tes paris</h3><b>${signe(r.net)} pts</b></div>${r.paris.map((x) => { const p = PARIS.find((y) => y.id === x.id); return `<div><span>${p.nom} <b>${p.o.find((o) => o.id === x.opt).nom}</b></span><b class="${x.ok ? 'ok' : 'ko'}">${x.ok ? `+${x.retour}` : 'Perdu'}</b></div>`; }).join('')}</section>` : ''}
    ${r.saison ? `<section class="carte detail"><div class="titre-ligne"><h3>Fin de saison</h3><b>+${r.saison.total} pts</b></div>${r.saison.lignes.map(([l, v]) => `<div><span>${l}</span><b>+${v}</b></div>`).join('')}</section>` : ''}
    ${g ? `<div class="titre-ligne"><h2>Ta grille</h2><button class="lien" data-go="grille/${g.id}">Voir tout</button></div><div class="rangs">${autourDeMoi(g).map(rang).join('')}</div>` : ''}
    <p class="gris petit centre">Résultats simulés : version de démo.</p></div>
    <footer class="pied">${bouton('Partager mon résultat', `data-a="storyResultat" data-v="${S.resultats.indexOf(r)}"`)}</footer>` };
};
const autourDeMoi = (g) => { const c = classement(g), i = c.findIndex((m) => m.id === 'moi'); const d = Math.max(0, Math.min(i - 1, c.length - 3)); return c.slice(d, d + 3); };
const rang = (m) => `<div class="rang ${m.id === 'moi' ? 'moi' : ''}"><b>#${m.place}</b>${initiale(nomDe(m), m.c)}<span class="qui"><b>${esc(nomDe(m))}${m.id === 'moi' && S.pseudo ? ' (toi)' : ''}</b><small>${signe(m.hist.at(-1))} pts ce GP</small></span><b>${pts(m.total)}</b><i class="mvt ${m.mvt > 0 ? 'haut' : m.mvt < 0 ? 'bas' : ''}" title="${m.mvt > 0 ? 'En hausse' : m.mvt < 0 ? 'En baisse' : 'Stable'}"></i></div>`;

E.paris = () => {
  if (fini()) return E.accueil();
  const l = PARIS.filter((p) => (gp().s || p.s !== 'Sprint') && (U.filtreParis === 'Tous' || p.s === U.filtreParis));
  const filtres = ['Tous', 'Course', 'Qualifs', ...(gp().s ? ['Sprint'] : [])];
  return { html: `${entete(`${gp().nom}, tes paris`, { pastille: `Solde : ${pts(S.solde)}`, citron: true, droite: info, vers: 'accueil' })}
    <div class="sous-entete filtres">${filtres.map((f) => `<button class="puce noire ${f === U.filtreParis ? 'on' : ''}" aria-pressed="${f === U.filtreParis}" data-a="filtreParis" data-v="${f}">${f}</button>`).join('')}</div>
    <div class="corps espace">${S.semaine.offerts ? `<p class="offert">${pts(S.semaine.offerts)} de mise offerts pour ce GP</p>` : ''}
    ${l.map((p) => { const x = S.semaine.paris.find((y) => y.id === p.id); return `<section class="carte pari"><div class="haut"><span class="puce noire on mini-puce">${p.s}</span><small>${x ? `Misé : ${pts(x.mise)}` : 'Cote figée à la mise'}</small>${x && !ferme() ? `<button class="lien" data-a="annulerPari" data-v="${p.id}">Annuler</button>` : ''}</div>
      <h3>${p.nom}</h3><div class="options ${p.o.length > 2 ? 'defile' : ''}">${p.o.map((o) => `<button class="${x?.opt === o.id ? 'on' : ''}" ${x || ferme() ? 'disabled' : ''} data-a="pari" data-v="${p.id}:${o.id}"><b>${o.nom}</b><em>${cote(o.cote)}</em></button>`).join('')}</div></section>`; }).join('')}</div>` };
};

E.saison = () => {
  const t = U.champ, pose = S.champ[t], m = mult();
  U.ordreChamp[t] ??= pose ? [...pose.ordre] : t === 'pilotes' ? St.classementPilotes() : St.classementEcuries();
  const o = U.ordreChamp[t], base = t === 'pilotes' ? 100 : 80;
  return { html: `${entete('Saison 2027', { pastille: "Classement final de l'année", droite: info, vers: 'accueil' })}
    <div class="sous-entete">${onglets([['pilotes', 'Pilotes'], ['constructeurs', 'Constructeurs']], t, 'champ')}</div>
    <div class="corps">${frise(m, "la pause d'été")}<ol class="tri">${o.map((id, i) => (t === 'pilotes' ? ligneTri(id, i, avatarPilote(id), PIL[id].nom, ECU[PIL[id].e].nom) : ligneTri(id, i, `<span class="ini pil" style="background:${ECU[id].c}">${ECU[id].nom[0]}</span>`, ECU[id].nom))).join('')}</ol></div>
    <footer class="pied"><p>${pose ? `Validé à ${cote(pose.mult)}. Si tu changes, ce sera ${cote(m)}.` : `Champion trouvé : ${base} pts ${cote(m)} = ${base * m} pts`}</p>${bouton(pose ? 'Changer mon classement' : 'Valider mon classement', `data-a="validerChamp" ${fini() ? 'disabled' : ''}`)}</footer>`,
    mount: (el) => triable(el.querySelector('.tri'), (n) => { U.ordreChamp[t] = n; }) };
};

E.grille2028 = () => {
  U.g28 ??= structuredClone(S.grille28?.sieges || Object.fromEntries(ECURIES.map((e) => [e.id, OFFICIELS_28[e.id] ? [...OFFICIELS_28[e.id]] : [null, null]])));
  const m = mult();
  return { sombre: true, html: `${entete('Ta grille 2028', { pastille: 'Clôture au premier GP 2028', droite: info, vers: 'accueil' })}<div class="corps">
    ${frise(m, "la pause d'été 2027", true)}<div class="ecuries">${ECURIES.map((e) => { const off = OFFICIELS_28[e.id] || []; return `<section><h3><i style="background:${e.c}"></i>${e.nom}${off.filter(Boolean).length === 2 ? '<small>· Duo officiel</small>' : ''}</h3><div>${U.g28[e.id].map((id, i) => off[i] ? `<span class="baquet officiel">${cadenas}${CAND[id].nom}</span>` : `<button class="baquet ${id ? 'pris' : ''}" data-a="baquet" data-v="${e.id}:${i}">${id ? CAND[id].nom : '+ Choisir'}</button>`).join('')}</div></section>`; }).join('')}</div></div>
    <footer class="pied"><p>${S.grille28 ? `Validée à ${cote(S.grille28.mult)} · 10 pts par bon baquet` : 'Baquets officiels verrouillés · 10 pts par bon baquet'}</p>${bouton('Valider ma grille 2028', 'data-a="valider28"')}</footer>` };
};

E.grilles = () => ({ html: `<header class="entete gauche"><h1 class="t1">Mes grilles</h1>${rond('plus', 'data-go="nouvelle"', 'Créer une grille', 'citron')}</header><div class="corps espace avec-nav">
    <label class="recherche">${ic('search')}<input type="search" placeholder="Rechercher" aria-label="Rechercher une grille"></label>
    ${S.groupes.map((g) => `<button class="ligne-grille" data-go="grille/${g.id}">${pile(g)}<span class="qui"><b>${g.emoji} ${esc(g.nom)}</b><small>${g.membres.length} membre${g.membres.length > 1 ? 's' : ''}</small></span><span class="puce noire on">P${maPlace(g).place}</span></button>`).join('') || '<p class="gris centre">Aucune grille pour le moment.</p>'}
    ${bouton('Rejoindre avec un code', 'data-go="rejoindre"', 'contour')}</div>${nav('grilles')}`,
  mount(el) { el.querySelector('input').addEventListener('input', (e) => { const q = norm(e.target.value); el.querySelectorAll('.ligne-grille').forEach((b) => { b.hidden = !norm(b.textContent).includes(q); }); }); } });

E.grille = ([id]) => {
  const g = groupe(id);
  if (!g) return E.grilles();
  const c = classement(g), saison = U.vue === 'saison';
  const gagnes = (m) => m.hist.filter((v, i) => v === Math.max(...g.membres.map((x) => x.hist[i] ?? 0)) && v > 0).length;
  const dernier = S.manche ? GPS[S.manche - 1].nom : 'La saison';
  return { html: `${entete('Ta grille', { vers: 'grilles', pastille: esc(g.nom), droite: rond('share', `data-a="storyGrille" data-v="${id}"`, 'Partager') })}
    <div class="sous-entete">${onglets([['gp', 'Grand Prix'], ['saison', 'Saison']], U.vue, 'vue')}</div><div class="corps avec-nav">
    <section class="podium-potes">${img('mascotte/trophee', 'trophee')}<h2>${saison ? 'Saison 2027' : dernier}</h2><p>${saison ? `${S.manche} GP courus` : 'Après le drapeau à damier'}</p>
      <button class="marches" data-go="chat/${id}" aria-label="Ouvrir le chat de la grille">${[1, 0, 2].map((i) => c[i] ? `<span class="m${i + 1}">${initiale(nomDe(c[i]), c[i].c, 'gros')}<b>${esc(nomDe(c[i]))}${c[i].id === 'moi' && S.pseudo ? ' (toi)' : ''}</b><span class="bloc"><strong>${i + 1}</strong>${pts(c[i].total)}</span></span>` : '<span></span>').join('')}</button></section>
    <div class="rangs">${saison ? c.map((m) => `<div class="rang ${m.id === 'moi' ? 'moi' : ''}"><b>#${m.place}</b>${initiale(nomDe(m), m.c)}<span class="qui"><b>${esc(nomDe(m))}</b><small>${gagnes(m)} GP gagné${gagnes(m) > 1 ? 's' : ''} · ${Math.round(m.total / m.hist.length)} pts par GP</small></span><b>${pts(m.total)}</b></div>`).join('') : c.slice(3).map(rang).join('')}</div>
    ${g.regles.joker && !fini() ? joker(g) : ''}
    <div class="duo">${bouton('Le chat', `data-go="chat/${id}"`, 'noir')}${bouton('Inviter', `data-go="inviter/${id}"`, 'contour')}</div></div>${nav('grilles')}` };
};
const joker = (g) => S.semaine.joker === g.id ? '<p class="offert">Joker joué : tes points comptent double ici ce week-end</p>'
  : S.jokers.includes(g.id) ? '' : `<button class="carte-lilas" data-a="joker" data-v="${g.id}"><b>Jouer mon joker</b><span>Une fois par saison : tes points du GP comptent double dans cette grille.</span></button>`;

E.chat = ([id]) => {
  const g = groupe(id);
  if (!g) return E.grilles();
  const bulle = (m, i) => {
    if (m.sys) return `<p class="sys">${esc(m.sys)}</p>`;
    const corps = m.call ? `<div class="bulle call"><b>${m.de === 'moi' ? 'Ton call' : `Le call ${/^[AEIOUYÉÈH]/i.test(m.de) ? "d'" : 'de '}${esc(m.de)}`}</b><div>${m.call.map((x, k) => `<span><b>P${k + 1}</b>${PIL[x].nom}</span>`).join('')}</div>
      <div class="reac">${[['ose', 'Osé'], ['jamais', 'Jamais']].map(([k, l]) => `<button aria-pressed="${m.vote === k}" data-a="voter" data-v="${id}:${i}:${k}">${l} ${m[k] || 0}</button>`).join('')}</div></div>`
      : `<div class="bulle">${m.de === 'moi' ? '' : `<small>${esc(m.de)}</small>`}${esc(m.t)}</div>`;
    return `<div class="msg ${m.de === 'moi' ? 'moi' : ''}">${m.de === 'moi' ? '' : initiale(m.de, m.c)}${corps}</div>`;
  };
  return { html: `<header class="tete-chat">${rond('chev', 'data-go="accueil"', 'Retour')}${pile(g)}<div><h1>${esc(g.nom)}</h1><small>${g.membres.length} pote${g.membres.length > 1 ? 's' : ''}</small></div>${rond('trophy', `data-go="grille/${id}"`, 'Classement', 'citron')}</header>
    <div class="corps messages">${g.chat.map(bulle).join('') || `<p class="sys">Écris le premier message de la grille</p>`}</div>
    <form class="saisie" data-form="message" data-id="${id}">${rond('plus', `type="button" data-a="partagerCall" data-v="${id}"`, 'Partager mon call', 'soft')}<input name="t" placeholder="Écris un message" aria-label="Écris un message" autocomplete="off" maxlength="300">${rond('send', 'type="submit"', 'Envoyer', 'citron')}</form>`,
    mount(el) { const c = el.querySelector('.messages'); c.scrollTop = c.scrollHeight; } };
};

E.nouvelle = () => {
  U.nouvelle ??= { nom: '', emoji: '🏎️', type: 'potes', regles: { bonus: true, sprint: true, joker: false } };
  const n = U.nouvelle;
  return { html: `${entete('Nouvelle grille')}<form class="corps espace" data-form="nouvelle">
    <button type="button" class="emoji" data-a="emoji" aria-label="Changer l'emoji">${n.emoji}</button>
    <label class="champ clair"><span>Nom de la grille</span><input name="nom" required maxlength="28" placeholder="Les potes du dimanche" value="${esc(n.nom)}"></label>
    ${onglets([['potes', 'Potes'], ['famille', 'Famille']], n.type, 'typeGrille')}
    ${[['bonus', 'Bonus activés'], ['sprint', 'Points du sprint'], ['joker', 'Joker une fois par saison']].map(([k, l]) => `<div class="carte reglage"><b>${l}</b>${inter(n.regles[k], 'regle', k, l)}</div>`).join('')}
    <div class="pousse"></div>${bouton('Créer la grille', 'type="submit"')}</form>`,
    mount(el) { el.querySelector('input').addEventListener('input', (e) => { n.nom = e.target.value; }); } };
};

E.inviter = ([id]) => {
  const g = groupe(id);
  if (!g) return E.grilles();
  const q = qrcode(0, 'M');
  q.addData(lien(g)); q.make();
  return { html: `${entete('Invite tes potes', { vers: 'grille/' + id })}<div class="corps espace">
    <section class="ticket"><small>Ton ticket paddock</small><div class="qr" role="img" aria-label="QR code d'invitation">${q.createSvgTag({ cellSize: 4, margin: 0, scalable: true })}</div><strong>${g.code}</strong><b>${g.emoji} ${esc(g.nom)}</b><span>Scanne le code ou entre-le dans Front Row.</span></section>
    <p class="gris petit centre">Version démo : le classement reste sur chaque appareil, il n'est pas encore partagé entre vous.</p></div>
    <footer class="pied serre">${bouton('Copier le lien', `data-a="copierLien" data-v="${id}"`)}${bouton('Partager en story', `data-a="storyInvite" data-v="${id}"`, 'lilas')}${bouton('Envoyer par message', `data-a="envoyer" data-v="${id}"`, 'lilas')}</footer>` };
};

E.actu = ([id]) => {
  const a = ACTUS.find((x) => x.id === id);
  if (a) {
    const r = S.reactions[id];
    return { html: `<div class="corps article"><div class="une-img">${rond('chev', 'data-go="actu"', 'Retour')}${img(a.img)}</div><div class="texte"><span class="pastille">${a.cat}</span><h1 class="t1">${a.titre}</h1>${a.texte.map((t) => `<p>${t}</p>`).join('')}
      <div class="reac grand">${['🔥', '😱', '😂', '🏁'].map((e) => `<button aria-pressed="${r === e}" data-a="reagir" data-v="${id}:${e}">${e}</button>`).join('')}</div>${a.source ? `<span class="pastille">Source : ${a.source}</span>` : ''}</div></div>
      ${a.url ? `<footer class="pied"><a class="btn" href="${a.url}" target="_blank" rel="noopener">Lire sur le site</a></footer>` : ''}` };
  }
  const l = ACTUS.filter((x) => U.filtreActu === 'Tout' || x.cat === U.filtreActu), [une, ...reste] = l;
  return { html: `<header class="entete gauche"><h1 class="t1">Actu F1</h1></header><div class="sous-entete filtres">${['Tout', 'Pilotes', 'Écuries', 'Memes'].map((f) => `<button class="puce noire ${f === U.filtreActu ? 'on' : ''}" aria-pressed="${f === U.filtreActu}" data-a="filtreActu" data-v="${f}">${f}</button>`).join('')}</div>
    <div class="corps espace avec-nav"><button class="une" data-go="actu/${une.id}">${img(une.img, 'fondu')}<span><h2>${une.titre}</h2><p>${une.chapo}</p></span></button>
    ${reste.map((x) => `<button class="actu" data-go="actu/${x.id}">${img(x.img)}<span><small>${x.cat}</small><b>${x.titre}</b><p>${x.chapo}</p></span></button>`).join('')}</div>${nav('actu')}` };
};

E.calendrier = () => ({ html: `${entete('La saison', { vers: 'accueil' })}<div class="corps espace avec-nav">
    ${fini() ? '' : `<section class="carte-gp prochain">${img('mascotte/concentre', 'fondu')}<h2>${gp().nom}</h2><p>${gp().dates} · ${gp().lieu}<br>${pastilleRebours()}</p>${bouton(S.semaine.pose || ferme() ? "Voir l'arrivée" : 'Poser mon call', S.semaine.pose || ferme() ? 'data-a="simuler"' : 'data-go="call"', 'pilule')}</section>`}
    <div class="gps">${GPS.map((g, i) => { const [j, ...m] = g.dates.split(' '); const r = S.resultats.findIndex((x) => x.manche === i); const etat = i < S.manche ? 'Fait' : i === S.manche ? 'En cours' : 'À venir';
      return `<${r >= 0 ? `button data-go="resultats/${r}"` : 'div'} class="gp ${i === S.manche ? 'ici' : ''}"><span class="date"><b>${j.split('-')[0]}</b>${m[0].slice(0, 5)}</span><span class="qui"><b>${g.nom}</b><small>${g.lieu}${g.s ? ' · Sprint' : ''}${g.nom === 'Turquie' ? ' · sous réserve' : ''}</small></span><span class="pastille ${etat === 'En cours' ? 'citron' : ''}">${r >= 0 ? signe(S.resultats[r].total) + ' pts' : etat}</span></${r >= 0 ? 'button' : 'div'}>`; }).join('')}</div></div>${nav('calendrier')}` });

const BADGES = [
  ['P1', 'Pole sitter', 'Prendre la tête d\'une grille', () => S.groupes.some((g) => g.membres.length > 1 && maPlace(g).place === 1)],
  ['↑1', 'Undercut', 'Gagner une place après un GP', () => S.groupes.some((g) => maPlace(g).mvt >= 1)],
  ['+3', 'Remontada', 'Gagner trois places d\'un coup', () => S.groupes.some((g) => maPlace(g).mvt >= 3)],
  ['3/3', 'Grand chelem', 'Trouver le podium exact', () => S.resultats.some((r) => r.calls.course && r.calls.course.ordre.slice(0, 3).every((x, i) => x === r.course[i]))],
  ['1er', 'Premier call', 'Poser ton premier call', () => S.semaine.pose || S.resultats.some((r) => r.calls.course)],
  ['×', 'Flambeur', 'Gagner un pari', () => S.resultats.some((r) => r.paris.some((p) => p.ok))],
  ['N+1', 'Visionnaire', 'Valider ta grille 2028', () => !!S.grille28],
  ['Q', 'Poleman', 'Trouver la pole', () => S.resultats.some((r) => r.calls.qualifs?.ordre[0] === r.qualifs[0])],
];
E.profil = () => ({ html: `<div class="corps espace avec-nav profil"><button class="casque" data-a="casque" aria-label="Changer de casque">${img(`mascotte/${S.casque}`)}</button><h1 class="t1">${esc(S.pseudo || 'Toi')}</h1><p class="gris centre">${S.interets.length ? S.interets.slice(0, 3).join(' · ') : 'Touche le casque pour le changer'}</p>
    <div class="stats"><div><b>${S.solde}</b>Points</div><div><b>P${Math.min(...S.groupes.map((g) => maPlace(g).place), 99) === 99 ? '–' : Math.min(...S.groupes.map((g) => maPlace(g).place))}</b>Meilleure place</div><div><b>${S.resultats.filter((r) => Object.values(r.calls).some(Boolean)).length + (S.semaine.pose ? 1 : 0)}</b>Calls posés</div></div>
    <h2>Badges</h2><div class="badges">${BADGES.map(([s, n, d, ok]) => `<div class="${ok() ? 'on' : ''}" title="${d}"><i>${s}</i><b>${n}</b><small>${d}</small></div>`).join('')}</div>
    <button class="carte reglage" data-go="reglages"><b>Paramètres</b><span class="droite">${ic('chev')}</span></button><button class="carte reglage" data-go="regles"><b>Règles et points</b><span class="droite">${ic('chev')}</span></button></div>${nav('profil')}` });

E.reglages = () => ({ html: `${entete('Réglages', { vers: 'profil' })}<div class="corps espace"><small class="gris">Notifications</small>
    ${[['rappel', 'Rappel avant le tour de formation'], ['resultats', 'Résultats du GP'], ['messages', 'Messages de la grille']].map(([k, l]) => `<div class="carte reglage"><b>${l}</b>${inter(S.reglages[k], 'reglage', k, l)}</div>`).join('')}
    <small class="gris">Compte</small><button class="carte reglage" data-a="monCompte"><b>Mon compte</b></button><button class="carte reglage" data-a="confidentialite"><b>Confidentialité</b></button><button class="carte reglage" data-go="regles"><b>Aide</b></button><button class="carte reglage rouge" data-a="deconnecter"><b>Effacer mes données</b></button></div>` });

E.notifs = () => {
  const r = S.resultats.at(-1), l = [];
  if (!fini() && S.reglages.rappel) l.push(['concentre', S.semaine.pose ? 'Ton call est posé' : `${gp().nom} : pose ton call`, rebours(), S.semaine.pose ? 'lights' : 'call']);
  if (r && S.reglages.resultats) l.push([r.humeur, `Drapeau à damier : ${signe(r.total)} pts`, `Grand Prix ${de(GPS[r.manche].nom)}`, 'resultats']);
  if (S.reglages.messages) S.groupes.forEach((g) => { const m = g.chat.at(-1); if (m && m.de && m.de !== 'moi') l.push(['content', g.nom, `${m.de} : ${m.t || 'a partagé son call'}`, `chat/${g.id}`]); });
  S.notifsLues = true; save();
  return { html: `${entete('Notifications', { vers: 'accueil' })}<div class="corps espace">${l.map(([m, t, d, v]) => `<button class="actu" data-go="${v}">${img(`mascotte/${m}`)}<span><b>${esc(t)}</b><p>${esc(d)}</p></span></button>`).join('') || `<div class="vide-etat">${img('mascotte/endormi')}<p class="gris">Rien de neuf, la mascotte dort.</p></div>`}</div>` };
};

const T = (titre, l) => `<section class="carte detail"><h3>${titre}</h3>${l.map(([a, b]) => `<div><span>${a}</span><b>${b}</b></div>`).join('')}</section>`;
E.regles = () => ({ html: `${entete('Règles et points')}<div class="corps espace regles"><p class="gris">Tout se joue en points, jamais en argent.</p>
    <h2>Chaque week-end</h2><p class="gris">La grille d'arrivée est le cœur du jeu. Le mode podium sert à jouer vite, les deux ne se cumulent pas.</p>
    ${T("Grille d'arrivée (course)", [['Un pilote à sa place exacte', '5 pts / pilote'], ['Un pilote à une place près', '2 pts / pilote'], ['Le vainqueur', '+10 pts'], ["Le podium dans l'ordre", '+15 pts'], ['Le top 10 parfait', 'Grille × 2']])}
    ${T('Mode podium', [['P1 exact', '15 pts'], ['P2 exact', '10 pts'], ['P3 exact', '8 pts'], ['Bon pilote, mauvaise marche', '3 pts'], ['Podium parfait', '+10 pts']])}
    ${T('Qualifs', [['Le poleman', '10 pts'], ["Le top 3 dans l'ordre", '+8 pts'], ['Un pilote à sa place exacte en Q3', '2 pts / pilote']])}
    ${T('Sprint', [["Grille d'arrivée de la Sprint", 'Barème course × 0,5'], ['Vainqueur de la Sprint', '+5 pts']])}
    <h2>Paris sur les événements</h2><p class="gris">Tu mises une partie de tes points. Si tu as raison, tu gagnes ta mise multipliée par la cote.</p>
    ${T('Comment ça marche', [['Mise par pari', 'De 10 pts à 30 % du solde'], ['Mise offerte', '50 pts par GP'], ['Si tu gagnes', '50 pts × 2,4 = 120 pts'], ['Si tu perds', 'La mise est perdue'], ['Cotes', 'Figées à la mise'], ['Clôture', 'Au départ de la séance']])}
    <h2>Sur la saison</h2>${T('Championnats', [['Le champion pilotes', '100 pts'], ['Le champion constructeurs', '80 pts'], ['Un pilote à sa place exacte', '10 pts / pilote'], ['Une écurie à sa place exacte', '8 pts / écurie']])}
    ${T('Multiplicateur de précocité', [['Avant le premier GP', '× 3'], ['Avant le 6e GP', '× 2'], ["Avant la pause d'été", '× 1,5'], ["Après la pause d'été", '× 1'], ['Tu changes ton call', 'Celui du moment']])}
    ${T("La saison d'après", [['Un pilote dans la bonne écurie', '10 pts / baquet'], ["Les deux pilotes d'une écurie", '+10 pts'], ['Un rookie bien placé', '+15 pts'], ['Baquets déjà officialisés', 'Verrouillés, sans points']])}
    <h2>Le vocabulaire</h2><section class="carte vocab">${VOCAB.map(([a, b]) => `<p><b>${a}</b> ${b}</p>`).join('')}</section></div>` });

// ============ Actions ============
const poserPari = (delta) => { const u = U.pari; const max = miseMax(S.solde, S.semaine.offerts); u.mise = Math.max(MISE_MIN, Math.min(max, delta)); vueMise(); };
function vueMise() {
  const { p, o, mise } = U.pari, max = miseMax(S.solde, S.semaine.offerts);
  const rapides = [...new Set([10, 25, 50].filter((x) => x < max))];
  const html = `<small class="lilas-t">Ta mise</small><h2>${p.nom.replace(/ \?$/, '').replace('…', '')} : ${o.nom.toLowerCase() === 'oui' || o.nom === 'Non' ? o.nom.toLowerCase() : o.nom}</h2>
    <div class="mise"><button data-a="mise" data-v="${mise - 5}" aria-label="Moins">−</button><output>${pts(mise)}</output><button data-a="mise" data-v="${mise + 5}" aria-label="Plus">+</button></div>
    <div class="rapides">${rapides.map((x) => `<button class="${x === mise ? 'on' : ''}" data-a="mise" data-v="${x}">${x}</button>`).join('')}<button class="${mise === max ? 'on' : ''}" data-a="mise" data-v="${max}">Max ${max}</button></div>
    <div class="titre-ligne"><span class="gris">Gain potentiel ${mise} ${cote(o.cote)}</span><b class="jaune">${pts(gain(mise, o.cote))}</b></div>${bouton(`Miser ${pts(mise)}`, 'data-a="miser"')}`;
  const f = app.querySelector('.feuille.sombre');
  if (f) f.innerHTML = `<i class="poignee"></i>${html}`; else feuille(html, { sombre: true });
}
function entrer() { S.onboarde = true; save(); go('accueil', true); }
const verifOuvert = () => { if (ferme()) { toast('Trop tard, les calls sont fermés'); return false; } return true; };

const A = {
  retour: () => (history.length > 1 ? history.back() : go('accueil')),
  introSuivant() { if (U.etape < 2) { U.etape++; rendre(); } else go('compte'); },
  interet(v) { S.interets = S.interets.includes(v) ? S.interets.filter((x) => x !== v) : [...S.interets, v]; save(); rendre(); },
  entrer,
  menu: () => feuille(`<h2>Tous les calls</h2><div class="programme">${programme()}</div>${bouton('Règles et points', 'data-go="regles"', 'contour')}`),
  onglet(v) { U.onglet = v; rendre(); },
  vue(v) { U.vue = v; rendre(); },
  champ(v) { U.champ = v; rendre(); },
  seance: (v) => go(`call/${v}`, true),
  mode(v) { brouillon().mode = v; rendre(); },
  filtreParis(v) { U.filtreParis = v; rendre(); },
  filtreActu(v) { U.filtreActu = v; rendre(); },
  placer(v) {
    const t = brouillon().podium, i = t.indexOf(v);
    if (i >= 0) t[i] = null;
    else { const l = t.indexOf(null); if (l < 0) return toast('Podium complet : touche une marche pour la libérer'); t[l] = v; }
    rendre();
  },
  retirer(v) { brouillon().podium[v] = null; rendre(); },
  valider() {
    if (!verifOuvert()) return;
    const s = U.seance, b = brouillon(), mode = s === 'qualifs' ? 'grille' : b.mode;
    S.semaine.calls[s] = { mode, ordre: [...b[mode]] };
    save();
    if (s === 'course') return go('bonus');
    toast(`Call ${s === 'qualifs' ? 'qualifs' : 'Sprint'} posé`);
    const suite = SEANCES().find(([x]) => !S.semaine.calls[x]);
    if (suite) go(`call/${suite[0]}`, true); else { S.semaine.pose = true; save(); go('lights'); }
  },
  bonus: (v) => choisir(BONUS.find((b) => b.id === v).nom, pilotesListe(), (id) => { if (!verifOuvert()) return; S.semaine.bonus[v] = id; save(); rendre(); }),
  poser() {
    if (!verifOuvert()) return;
    if (!S.semaine.pose) S.groupes.forEach((g) => { if (g.membres.length > 1) g.chat.push({ sys: `${S.pseudo || 'Tu'} ${S.pseudo ? 'a' : 'as'} posé son call pour ${gp().nom}`.replace('as posé son', 'as posé ton') }); });
    S.semaine.pose = true; U.feux = true; save(); go('lights');
  },
  simuler() {
    feuille(`${img('mascotte/stresse', 'ronde')}<h2 class="centre">Voir l'arrivée ${de(gp().nom)} ?</h2><p class="gris centre">Version démo : le week-end est simulé, puis tes calls et tes paris sont comptés. Tu ne pourras plus les modifier.</p>${bouton('Agiter le drapeau à damier', 'data-a="arrivee"')}${bouton('Pas encore', 'data-a="fermer"', 'contour')}`);
  },
  arrivee: jouerArrivee,
  fermer: () => fermer(),
  pari(v) {
    const [id, opt] = v.split(':'), p = PARIS.find((x) => x.id === id);
    if (!verifOuvert()) return;
    if (miseMax(S.solde, S.semaine.offerts) < MISE_MIN) return toast('Plus assez de points pour miser ce week-end');
    U.pari = { p, o: p.o.find((x) => x.id === opt), mise: 50 };
    poserPari(50);
  },
  mise: (v) => poserPari(+v),
  miser() {
    if (!U.pari || !verifOuvert()) return;
    const { p, o, mise } = U.pari, offert = Math.min(S.semaine.offerts, mise);
    S.semaine.offerts -= offert; S.solde -= mise - offert;
    S.semaine.paris.push({ id: p.id, opt: o.id, cote: o.cote, mise, offert });
    U.pari = null; save(); fermer(); rendre(); toast(`${pts(mise)} misés à ${cote(o.cote)}`);
  },
  annulerPari(v) {
    if (!verifOuvert()) return;
    const x = S.semaine.paris.find((y) => y.id === v);
    S.semaine.offerts += x.offert; S.solde += x.mise - x.offert;
    S.semaine.paris = S.semaine.paris.filter((y) => y !== x); save(); rendre();
  },
  validerChamp() { S.champ[U.champ] = { ordre: [...U.ordreChamp[U.champ]], mult: mult() }; save(); rendre(); toast(`Classement validé à ${cote(mult())}`); },
  baquet(v) {
    const [e, i] = v.split(':'), pris = Object.values(U.g28).flat();
    const l = CANDIDATS_28.filter((c) => !pris.includes(c.id)).map((c) => ({ ...c, img: PIL[c.id] ? `pilotes/${c.id}` : 'mascotte/content', droite: c.rookie ? '+15 pts' : '' }));
    if (U.g28[e][i]) l.unshift({ id: '', nom: 'Libérer le baquet', info: CAND[U.g28[e][i]].nom });
    choisir(ECU[e].nom, l, (id) => { U.g28[e][i] = id || null; rendre(); });
  },
  valider28() {
    const vides = Object.values(U.g28).flat().filter((x) => !x).length;
    S.grille28 = { sieges: structuredClone(U.g28), mult: mult() }; save(); rendre();
    toast(vides ? `Grille validée, encore ${vides} baquet${vides > 1 ? 's' : ''} libre${vides > 1 ? 's' : ''}` : 'Grille 2028 validée');
  },
  joker(v) { S.semaine.joker = v; S.jokers.push(v); save(); rendre(); },
  voter(v) {
    const [g, i, k] = v.split(':'), m = groupe(g).chat[i];
    if (m.vote) m[m.vote]--;
    m.vote = m.vote === k ? null : k;
    if (m.vote) m[k] = (m[k] || 0) + 1;
    save(); rendre();
  },
  partagerCall(v) {
    const c = S.semaine.calls.course;
    if (!c) return toast('Pose ton call course avant de le partager');
    groupe(v).chat.push({ de: 'moi', call: c.ordre.slice(0, 3), ose: 0, jamais: 0 }); save(); rendre();
  },
  typeGrille(v) { U.nouvelle.type = v; rendre(); },
  regle(v) { U.nouvelle.regles[v] = !U.nouvelle.regles[v]; rendre(); },
  emoji() { const l = ['🏎️', '🏁', '🏆', '🔥', '🥐', '🛋️', '🏠', '🍕', '🚦', '⛽', '🧠', '👑']; U.nouvelle.emoji = l[(l.indexOf(U.nouvelle.emoji) + 1) % l.length]; rendre(); },
  copierLien: (v) => copier(lien(groupe(v)), 'Lien copié'),
  async envoyer(v) {
    const g = groupe(v), text = `Rejoins « ${g.nom} » sur Front Row, code ${g.code}`;
    if (navigator.share) { try { await navigator.share({ text, url: lien(g) }); } catch { /* annulé */ } } else copier(`${text} : ${lien(g)}`, 'Message copié');
  },
  storyInvite: (v) => story({ titre: 'Rejoins ma grille', grand: groupe(v).code, sous: groupe(v).nom, mascotte: 'content' }),
  storyCall() { const c = S.semaine.calls.course || S.semaine.calls.sprint || S.semaine.calls.qualifs; story({ titre: `Mon call pour ${gp().nom}`, lignes: c.ordre.slice(0, 3).map((id, i) => `P${i + 1}  ${PIL[id].nom}`), mascotte: 'malin' }); },
  storyResultat(v) { const r = S.resultats[v], m = S.groupes[0] && maPlace(S.groupes[0]); story({ titre: `Mon Grand Prix ${de(GPS[r.manche].nom)}`, grand: `${signe(r.total)} pts`, sous: m ? `P${m.place} dans ma grille` : '', mascotte: r.humeur }); },
  storyGrille(v) { const m = maPlace(groupe(v)), p = classement(groupe(v))[0]; story({ titre: S.manche ? `Ma place après ${GPS[S.manche - 1].nom}` : 'Ma place', grand: `P${m.place}`, sous: m.place === 1 ? `${pts(m.total)}, en pole` : `${pts(m.total)}, à ${pts(p.total - m.total)} de la pole` }); },
  reagir(v) { const [id, e] = v.split(':'); S.reactions[id] = S.reactions[id] === e ? null : e; save(); rendre(); },
  casque: () => choisir('Ton casque', EMOTIONS.map(([id, nom]) => ({ id, nom, img: `mascotte/${id}` })), (id) => { S.casque = id; save(); rendre(); }),
  reglage(v) { S.reglages[v] = !S.reglages[v]; save(); rendre(); },
  monCompte: () => feuille(`<h2>Mon compte</h2><form data-form="pseudo"><label class="champ clair"><span>Ton pseudo</span><input name="pseudo" maxlength="16" required value="${esc(S.pseudo)}"></label>${bouton('Enregistrer', 'type="submit"')}</form>`),
  confidentialite: () => feuille(`<h2>Confidentialité</h2><p class="gris">Ton pseudo, tes calls et tes grilles sont gardés dans ce navigateur. Rien n'est envoyé à un serveur.</p>${bouton('Compris', 'data-a="fermer"')}`),
  deconnecter: () => feuille(`${img('mascotte/triste', 'ronde')}<h2 class="centre">Effacer tes données ?</h2><p class="gris centre">Tes calls, tes points et tes grilles seront supprimés de cet appareil.</p>${bouton('Tout effacer', 'data-a="effacer"')}${bouton('Annuler', 'data-a="fermer"', 'contour')}`),
  effacer() { St.reset(); purger(); U.etape = 0; go('intro', true); },
  recommencer() { const { pseudo, casque, interets } = S; St.reset(); Object.assign(S, { pseudo, casque, interets, onboarde: true }); save(); purger(); rendre(); },
};
function purger() { Object.assign(U, { brouillon: {}, ordreChamp: {}, g28: null, pari: null, nouvelle: null, seance: 'course' }); }

function jouerArrivee() {
  const w = S.semaine, r = simulerGP(gp().s), d = depouiller(w, r);
  St.compterF1(S, r);
  const bloc = (n) => d.blocs.find((b) => b.nom === n)?.total || 0;
  S.solde += d.calls + d.retour;
  for (const g of S.groupes) {
    let moi = d.total - (g.regles.bonus ? 0 : bloc('Bonus')) - (g.regles.sprint ? 0 : bloc('Sprint'));
    if (w.joker === g.id && moi > 0) moi *= 2;
    for (const m of g.membres) m.hist.push(m.id === 'moi' ? moi : scorePote(r));
  }
  const humeur = d.total >= 60 ? 'euphorique' : d.total >= 25 ? 'malin' : d.total > 0 ? 'content' : d.total < 0 ? 'enerve' : 'triste';
  const res = { manche: S.manche, qualifs: r.qualifs, sprint: r.sprint, course: r.course, calls: w.calls, blocs: d.blocs, paris: d.paris, net: d.net, total: d.total, humeur };
  S.manche++;
  if (fini()) {
    const l = [['pilotes', St.classementPilotes()], ['constructeurs', St.classementEcuries()]].filter(([t]) => S.champ[t])
      .map(([t, ordre]) => [`Championnat ${t} (${cote(S.champ[t].mult)})`, scoreChampionnat(S.champ[t].ordre, ordre, t, S.champ[t].mult)]);
    if (l.length) {
      const tot = l.reduce((a, [, v]) => a + v, 0);
      res.saison = { total: tot, lignes: l }; res.total += tot; S.solde += tot;
      S.groupes.forEach((g) => { g.membres.find((m) => m.id === 'moi').hist[g.membres.find((m) => m.id === 'moi').hist.length - 1] += tot; });
    }
  }
  S.resultats.push(res);
  S.semaine = St.nouvelleSemaine(); S.notifsLues = false;
  U.brouillon = {}; U.seance = 'course';
  save(); fermer(); go('resultats');
}

const F = {
  compte(d) { S.pseudo = d.pseudo.trim(); if (!S.pseudo) return toast('Choisis un pseudo'); save(); go('vibrer'); },
  pseudo(d) { if (!d.pseudo.trim()) return toast('Choisis un pseudo'); S.pseudo = d.pseudo.trim(); save(); fermer(); rendre(); },
  rejoindre(d) {
    const m = d.code.toUpperCase().match(/FR-[A-Z0-9]{4}/);
    if (!m) return toast('Le code ressemble à FR-7K2Q');
    let g = S.groupes.find((x) => x.code === m[0]);
    if (!g) { g = creer({ nom: (d.nom || `Grille ${m[0]}`).slice(0, 28), emoji: '🏁', type: 'potes', regles: { bonus: true, sprint: true, joker: false } }, m[0]); }
    S.onboarde = true; save(); go(`grille/${g.id}`, true);
  },
  nouvelle(d) {
    const nom = d.nom.trim();
    if (!nom) return toast('Donne un nom à ta grille');
    const abc = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    const g = creer({ ...U.nouvelle, nom }, `FR-${Array.from({ length: 4 }, () => abc[Math.floor(Math.random() * abc.length)]).join('')}`);
    U.nouvelle = null; S.onboarde = true; save(); go(`inviter/${g.id}`, true);
  },
  message(d, f) { const t = d.t.trim(); if (!t) return; groupe(f.dataset.id).chat.push({ de: 'moi', t }); save(); rendre(); app.querySelector('.saisie input').focus(); },
};
function creer(g, code) { const n = { ...g, id: code.toLowerCase(), code, chat: [], membres: [{ id: 'moi', c: 'citron', hist: [0] }] }; S.groupes.push(n); return n; }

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
  const libres = ['splash', 'intro', 'compte', 'vibrer', 'rejoindre', 'nouvelle', 'regles'];
  let ecran = Object.hasOwn(E, nom) ? nom : 'splash';
  if (!S.onboarde && !libres.includes(ecran)) ecran = 'intro';
  const meme = routeActuelle === chemin;
  const defile = [...app.querySelectorAll('.corps, .options.defile')].map((x) => [x.scrollTop, x.scrollLeft]);
  const focus = meme && document.activeElement?.closest?.('[data-a]');
  demonter?.();
  const v = E[ecran](params, new URLSearchParams(q));
  app.innerHTML = `<div class="ecran ${v.sombre ? 'sombre' : ''} e-${ecran} ${meme ? '' : 'entre'}"><div class="statut" aria-hidden="true">${new Date().toLocaleTimeString('fr-FR', { hour: 'numeric', minute: '2-digit' })}</div>${v.html}</div>`;
  if (meme) {
    app.querySelectorAll('.corps, .options.defile').forEach((x, i) => { if (defile[i]) [x.scrollTop, x.scrollLeft] = defile[i]; });
    if (focus) app.querySelector(`[data-a="${focus.dataset.a}"][data-v="${CSS.escape(focus.dataset.v || '')}"]`)?.focus({ preventScroll: true });
  }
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
setInterval(() => document.querySelectorAll('[data-rebours]').forEach((x) => { x.textContent = rebours(); }), 30e3);
rendre();
