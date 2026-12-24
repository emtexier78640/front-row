// Robot des résultats, lancé par Supabase toutes les 30 minutes (serveur/robot.sql). Il règle les horaires, repère les GP annulés, puis compte les points de tout le monde.
// Sources publiques : OpenF1 (horaires, safety car, drapeaux, pénalités, pluie) et Jolpica (classements).
import { PIL, PILOTES, ECU, ajouterRemplacants } from '../js/data.js';
import { depouiller, simulerGP } from '../js/simulation.js';
import { compterF1, humeur, scoreChampionnat } from '../js/scoring.js';

const OPENF1 = 'https://api.openf1.org/v1', JOLPICA = 'https://api.jolpi.ca/ergast/f1';
const H = 3600e3;
/** Attente après le départ : le temps de finir la course et de juger les pénalités. */
const DELAI = 5 * H;
/** Passé ce délai, on compte quand même les points, et les paris sans réponse sont remboursés. */
const PATIENCE = 36 * H;
/** Noms des circuits chez OpenF1, dans l'ordre des GPS de js/data.js. */
export const CIRCUITS = ['Sakhir', 'Jeddah', 'Melbourne', 'Suzuka', 'Shanghai', 'Miami', 'Montreal', 'Monte Carlo', 'Algarve International Circuit', 'Silverstone', 'Spielberg', 'Spa-Francorchamps', 'Hungaroring', 'Monza', 'Madring', 'Baku', 'Istanbul', 'Singapore', 'Austin', 'Mexico City', 'Interlagos', 'Las Vegas', 'Lusail', 'Yas Marina Circuit'];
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

/** Horaires de chaque GP à partir des séances OpenF1. */
export function horaires(seances, circuits = CIRCUITS) {
  return circuits.map((c, manche) => {
    const l = seances.filter((s) => s.circuit_short_name === c), de = (n) => l.find((s) => s.session_name === n);
    const course = de('Race'), qualifs = de('Qualifying'), sprint = de('Sprint'), premiere = de('Sprint Qualifying') || de('Sprint Shootout') || qualifs;
    return course && premiere && { manche, cloture: premiere.date_start, course: course.date_start, annule: !!course.is_cancelled, cles: { course: course.session_key, qualifs: qualifs?.session_key, sprint: sprint?.session_key } };
  }).filter(Boolean);
}

/** Ce que dit la direction de course. numeros : { 16: 'leclerc' }. Une séance illisible donne null : le pari est remboursé. */
export function evenements({ course, qualifs, sprint, meteo }, numeros) {
  const jusquaLArrivee = (l) => { const i = l.findIndex((m) => m.flag === 'CHEQUERED'); return i < 0 ? l : l.slice(0, i); };
  const voiture = (l) => l.some((m) => /^SAFETY CAR DEPLOYED/.test(m.message)), rouge = (l) => l.some((m) => m.flag === 'RED');
  const c = course && jusquaLArrivee(course), fin = course?.find((m) => m.flag === 'CHEQUERED')?.date;
  const penalises = course?.filter((m) => /PENALTY FOR CAR \d+/.test(m.message) && !/PENALTY SERVED|GRID/.test(m.message)).map((m) => numeros[/FOR CAR (\d+)/.exec(m.message)[1]]);
  return {
    piloteDuJour: null, safetyCar: c ? voiture(c) : null, vsc: c ? c.some((m) => /^(VSC|VIRTUAL SAFETY CAR) DEPLOYED/.test(m.message)) : null, drapeauRouge: c ? rouge(c) : null,
    penalites: penalises ? [...new Set(penalises.filter(Boolean))] : null, drapeauRougeQ: qualifs ? rouge(qualifs) : null, safetyCarSprint: sprint ? voiture(jusquaLArrivee(sprint)) : null,
    // Un relevé par minute : il faut au moins 5 minutes de pluie entre le départ et l'arrivée
    pluie: meteo ? meteo.releves.filter((x) => x.rainfall > 0 && Date.parse(x.date) >= Date.parse(meteo.depart) && (!fin || Date.parse(x.date) <= Date.parse(fin))).length >= 5 : null,
  };
}

/** Un passage du robot. lire(url) renvoie du JSON, rpc(fn, args) parle à la base. Renvoie une phrase pour le journal. */
export async function passage({ lire, rpc, maintenant = Date.now(), saison = 2027, circuits = CIRCUITS, attendre = () => {} }) {
  let gps = [], notes = [];
  const { essai, gp: faux } = await rpc('robot_etat');
  if (essai) {
    if (maintenant >= Date.parse(essai.fin)) { await rpc('finir_essai'); notes.push("saison d'essai finie, tout est remis à zéro"); }
    else if (!essai.courses[faux.manche]) return `Essai : tous les GP sont joués, remise à zéro le ${essai.fin.slice(0, 10)}`;
    else if (maintenant < Date.parse(faux.course) + H) return `Essai, ${faux.nom} : en attente de la fausse course`;
    else {
      const d = await rpc('a_depouiller', { p_manche: faux.manche }), res = { ...simulerGP(faux.sprint), remplacants: {} };
      return `Essai, ${faux.nom} : points comptés pour ${await rpc('cloturer', { p_manche: faux.manche, p_resultat: res, p_bilans: bilans(d, res) })} joueur(s)`;
    }
  }
  try {
    gps = horaires(await lire(`${OPENF1}/sessions?year=${saison}`), circuits);
    if (gps.length < 15) { notes.push(`calendrier incomplet (${gps.length} GP)`); gps = []; } else await rpc('regler_horaires', { p_gps: gps.map(({ cles, ...g }) => g) });
  } catch (e) { notes.push(`horaires illisibles : ${e.message}`); }
  const fin = (t) => [t, ...notes].join(' ; ');
  const { gp } = await rpc('robot_etat');
  if (!gp) return fin('saison finie');
  if (gp.annule_vu && maintenant - Date.parse(gp.annule_vu) > 24 * H) { await rpc('annuler_gp', { p_manche: gp.manche }); return fin(`${gp.nom} : annulé, mises rendues`); }
  if (gp.annule_vu) return fin(`${gp.nom} : annoncé annulé, confirmation sous 24 h`);
  const age = maintenant - Date.parse(gp.course);
  if (!gp.course || age < DELAI) return fin(`${gp.nom} : en attente de la course`);

  const course = (await lire(`${JOLPICA}/${saison}/races/?limit=100`)).MRData.RaceTable.Races.find((r) => Math.abs(Date.parse(`${r.date}T${r.time || '12:00:00Z'}`) - Date.parse(gp.course)) < 36 * H);
  if (!course) return fin(`${gp.nom} : course absente des résultats publics`);
  const resultats = async (quoi, champ) => (await lire(`${JOLPICA}/${saison}/${course.round}/${quoi}/?limit=100`)).MRData.RaceTable.Races[0]?.[champ] || [];
  const r = { qualifs: await resultats('qualifying', 'QualifyingResults'), course: await resultats('results', 'Results'), sprint: gp.sprint ? await resultats('sprint', 'SprintResults') : null };
  if (r.course.length < 15 || r.qualifs.length < 15 || (gp.sprint && r.sprint.length < 15 && age < PATIENCE)) return fin(`${gp.nom} : résultats pas encore publiés`);

  const cles = gps.find((x) => x.manche === gp.manche)?.cles || {};
  const seance = async (quoi, cle) => { if (!cle) return null; await attendre(); try { const l = await lire(`${OPENF1}/${quoi}?session_key=${cle}`); return Array.isArray(l) && l.length ? l : null; } catch { return null; } };
  const brut = { course: await seance('race_control', cles.course), qualifs: await seance('race_control', cles.qualifs), sprint: gp.sprint ? await seance('race_control', cles.sprint) : null };
  const releves = await seance('weather', cles.course);
  if ((!brut.course || !brut.qualifs || !releves || (gp.sprint && !brut.sprint)) && age < PATIENCE) return fin(`${gp.nom} : événements pas encore publiés`);

  const d = await rpc('a_depouiller', { p_manche: gp.manche });
  d.passes.forEach((x) => ajouterRemplacants(x.remplacants));
  const numeros = Object.fromEntries(r.course.map((x) => [x.number, id(x)]));
  const res = traduire(r, evenements({ ...brut, meteo: releves && { releves, depart: gp.course } }, numeros));
  const n = await rpc('cloturer', { p_manche: gp.manche, p_resultat: res, p_bilans: bilans(d, res) });
  return fin(`${gp.nom} : points comptés pour ${n} joueur(s)`);
}
