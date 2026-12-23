// Robot des résultats : lit le GP sur l'API publique Jolpica, ajoute les événements saisis à la main, compte les points de tout le monde.
// Usage : SUPABASE_URL=… SUPABASE_SERVICE_KEY=… node serveur/depouiller.mjs <manche de 1 à 24> [--essai]
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { PIL, PILOTES, ECU, ajouterRemplacants } from '../js/data.js';
import { depouiller } from '../js/simulation.js';
import { compterF1, humeur, scoreChampionnat } from '../js/scoring.js';

const SAISON = 2027;
const VIDE = { piloteDuJour: null, penalites: null, safetyCar: null, vsc: null, drapeauRouge: null, drapeauRougeQ: null, safetyCarSprint: null, pluie: null };
const ALIAS = { max_verstappen: 'verstappen', arvid_lindblad: 'lindblad', kevin_magnussen: 'magnussen', rafael_camara: 'camara' };
const EQUIPES = { aston_martin: 'aston', red_bull: 'redbull', rb: 'racingbulls' };
const id = (r) => {
  const x = r.Driver.driverId, nom = r.Driver.familyName.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const k = [ALIAS[x], x, nom].find((y) => PIL[y]);
  if (k) return k;
  // Pilote de réserve : il garde sa vraie place, avec son nom et son écurie
  const e = r.Constructor?.constructorId, neuf = nom.replace(/[^a-z]/g, '');
  if (!ECU[EQUIPES[e] || e]) throw new Error(`Écurie inconnue : ${e} (${r.Driver.familyName}). Ajoute-la dans EQUIPES.`);
  ajouterRemplacants({ [neuf]: { nom: r.Driver.familyName, e: EQUIPES[e] || e } });
  return neuf;
};
const secondes = (t) => t?.split(':').reduce((a, b) => a * 60 + +b, 0);
/** Un pilote du jeu absent du résultat (forfait, remplacé) est classé après les autres. */
const complet = (l) => [...l, ...PILOTES.map((p) => p.id).filter((p) => !l.includes(p))];

/** Traduit les réponses de l'API dans le format utilisé par le barème. */
export function traduire({ qualifs, sprint, course }, ev) {
  const Q = qualifs.map(id), C = course.map(id);
  const fini = (r) => /^(Finished|Lapped|\+\d+ Laps?)$/.test(r.status);
  const abandons = course.filter((r) => !fini(r) && !/^(Did not (start|qualify|prequalify)|Withdrew)$/.test(r.status)).sort((a, b) => a.laps - b.laps).map(id);
  const gains = course.filter(fini).map((r) => [id(r), (+r.grid || PILOTES.length) - +r.position]).sort((a, b) => b[1] - a[1]);
  const temps = (r) => secondes(r.Q3 || r.Q2 || r.Q1);
  const S = sprint?.length ? sprint.map(id) : null, reserve = [...new Set([...Q, ...C, ...(S || [])])].filter((p) => PIL[p].reserve);
  return {
    ...ev, qualifs: complet(Q), course: complet(C), sprint: S && complet(S), abandons,
    remplacants: Object.fromEntries(reserve.map((p) => [p, { nom: PIL[p].nom, e: PIL[p].e }])),
    meilleurTour: C[course.findIndex((r) => r.FastestLap?.rank === '1')] ?? null, plusGrosGain: gains[0]?.[0] ?? null,
    ecartCourse: fini(course[1]) && course[1].Time?.time?.startsWith('+') ? secondes(course[1].Time.time.slice(1)) : 99, ecartPole: temps(qualifs[1]) - temps(qualifs[0]),
  };
}

/** Points de chaque joueur pour ce GP. */
export function bilans(d, r) {
  const joueurs = {}, de = (j) => (joueurs[j] ??= { calls: { qualifs: null, sprint: null, course: null }, paris: [] });
  for (const p of d.pronos) de(p.joueur).calls[p.type] = p.data;
  for (const m of d.mises) de(m.joueur).paris.push({ id: m.pari, opt: m.opt, cote: +m.cote, mise: m.mise, offert: m.offert });
  const finale = d.gp.manche === 23;
  if (finale) d.saison.filter((s) => s.type !== 'grille28').forEach((s) => de(s.joueur));
  d.passes.forEach((x) => ajouterRemplacants(x.remplacants));
  const cumul = Object.fromEntries(PILOTES.map((p) => [p.id, 0]));
  [...d.passes, r].forEach((x) => compterF1(cumul, x));
  const ecuries = {};
  for (const [p, v] of Object.entries(cumul)) ecuries[PIL[p].e] = (ecuries[PIL[p].e] || 0) + v;
  const tri = (o) => Object.keys(o).sort((a, b) => o[b] - o[a]);
  const champions = { pilotes: tri(cumul).filter((p) => !PIL[p].reserve), constructeurs: tri(ecuries) };
  return Object.entries(joueurs).map(([joueur, w]) => {
    const x = depouiller(w, r), bloc = (n) => x.blocs.find((b) => b.nom === n)?.total || 0;
    const lignes = finale ? d.saison.filter((s) => s.joueur === joueur && champions[s.type]).map((s) => [`Championnat ${s.type === 'pilotes' ? 'pilotes' : 'écuries'} (× ${String(+s.mult).replace('.', ',')})`, scoreChampionnat(s.data, champions[s.type], s.type, +s.mult)]) : [];
    const plus = lignes.reduce((t, [, v]) => t + v, 0), total = x.total + plus;
    return { joueur, total, sprint: bloc('Sprint'), credit: x.calls + x.retour + plus,
      data: { calls: w.calls, blocs: x.blocs, paris: x.paris, net: x.net, total, humeur: humeur(total), ...(lignes.length ? { saison: { total: plus, lignes } } : {}) } };
  });
}

async function principal() {
  const n = +process.argv[2], essai = process.argv.includes('--essai');
  const { SUPABASE_URL: url, SUPABASE_SERVICE_KEY: cle, JOLPICA_URL: api = 'https://api.jolpi.ca/ergast/f1' } = process.env;
  if (!(n >= 1 && n <= 24) || !url || !cle) throw new Error('Usage : SUPABASE_URL=… SUPABASE_SERVICE_KEY=… node serveur/depouiller.mjs <1 à 24> [--essai]');
  const f = new URL(`./evenements/${String(n).padStart(2, '0')}.json`, import.meta.url);
  if (!existsSync(f)) { writeFileSync(f, `${JSON.stringify(VIDE, null, 2)}\n`); throw new Error(`${f.pathname} créé : remplis-le, puis relance.`); }
  const ev = JSON.parse(readFileSync(f));
  const rpc = async (fn, corps) => {
    const r = await fetch(`${url}/rest/v1/rpc/${fn}`, { method: 'POST', headers: { apikey: cle, Authorization: `Bearer ${cle}`, 'Content-Type': 'application/json' }, body: JSON.stringify(corps) });
    if (!r.ok) throw new Error(`${fn} : ${await r.text()}`);
    return r.json();
  };
  const lire = async (quoi, champ) => {
    const r = await fetch(`${api}/${SAISON}/${n}/${quoi}/?limit=100`);
    if (!r.ok) throw new Error(`Jolpica ${quoi} : ${r.status}`);
    return (await r.json()).MRData.RaceTable.Races[0]?.[champ] || [];
  };
  const d = await rpc('a_depouiller', { p_manche: n - 1 });
  if (!d.gp) throw new Error('GP introuvable : as-tu lancé donnees.sql ?');
  const manquants = Object.keys(VIDE).filter((k) => ev[k] === null || ev[k] === undefined).filter((k) => k !== 'safetyCarSprint' || d.gp.sprint);
  if (manquants.length) throw new Error(`À remplir dans ${f.pathname} : ${manquants.join(', ')}`);
  const connus = () => { if (![ev.piloteDuJour, ...ev.penalites].every((x) => PIL[x])) throw new Error('piloteDuJour ou penalites : utilise les identifiants de js/data.js (exemple : "leclerc")'); };
  const [qualifs, course, sprint] = [await lire('qualifying', 'QualifyingResults'), await lire('results', 'Results'), d.gp.sprint ? await lire('sprint', 'SprintResults') : null];
  if (!course.length || !qualifs.length || (d.gp.sprint && !sprint.length)) throw new Error('Résultats pas encore publiés, réessaie plus tard');
  const r = traduire({ qualifs, sprint, course }, ev); connus(); const b = bilans(d, r);
  console.log(`${d.gp.nom} : 1. ${PIL[r.course[0]].nom} 2. ${PIL[r.course[1]].nom} 3. ${PIL[r.course[2]].nom}, ${b.length} joueur(s)`);
  if (essai) return console.log('Essai : rien n\'a été enregistré.');
  console.log(`${await rpc('cloturer', { p_manche: n - 1, p_resultat: r, p_bilans: b })} bilan(s) enregistré(s).`);
}
if (import.meta.url === pathToFileURL(process.argv[1]).href) principal().catch((e) => { console.error(e.message); process.exit(1); });
