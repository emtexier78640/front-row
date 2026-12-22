// Week-end de course simulé (mode démo). À remplacer par une vraie source de résultats.
import { PILOTES, PIL, PARIS, BONUS } from './data.js';
import { scoreCourse, scoreQualifs, scoreSprint, scoreGrille, gain } from './scoring.js';

const normal = (rnd) => Math.sqrt(-2 * Math.log(1 - rnd())) * Math.cos(2 * Math.PI * rnd());
const choix = (l, rnd) => l[Math.floor(rnd() * l.length)];
export const classer = (bruit, rnd = Math.random, bonus = {}) =>
  PILOTES.map((x) => [x.id, x.f + (bonus[x.id] || 0) + normal(rnd) * bruit]).sort((a, b) => b[1] - a[1]).map(([id]) => id);

export function simulerGP(sprint, rnd = Math.random) {
  const qualifs = classer(3.5, rnd);
  const avantage = Object.fromEntries(qualifs.map((id, i) => [id, (11 - i) * 0.35]));
  let course = classer(3.5, rnd, avantage);
  const nb = [0, 1, 1, 2, 2, 3, 3, 4][Math.floor(rnd() * 8)];
  const abandons = [];
  while (abandons.length < nb) {
    const id = choix(PILOTES, rnd).id;
    if (!abandons.includes(id)) abandons.push(id);
  }
  // Le premier à abandonner est classé dernier
  course = [...course.filter((id) => !abandons.includes(id)), ...[...abandons].reverse()];
  const gains = course.filter((id) => !abandons.includes(id)).map((id) => [id, qualifs.indexOf(id) - course.indexOf(id)]);
  return {
    qualifs, course, abandons,
    sprint: sprint ? classer(3.5, rnd, avantage) : null,
    meilleurTour: choix(course.slice(0, 6), rnd),
    piloteDuJour: choix(course.slice(0, 8), rnd),
    plusGrosGain: gains.sort((a, b) => b[1] - a[1])[0][0],
    penalites: PILOTES.filter(() => rnd() < 0.15).map((x) => x.id),
    safetyCar: rnd() < 0.58, vsc: rnd() < 0.46, drapeauRouge: rnd() < 0.2, drapeauRougeQ: rnd() < 0.33,
    safetyCarSprint: rnd() < 0.38, pluie: rnd() < 0.26,
    ecartCourse: rnd() * 14, ecartPole: rnd() * 0.25,
  };
}

/** Points d'un pote : une grille posée avec plus ou moins de flair. */
export const scorePote = (r, rnd = Math.random) => scoreGrille(classer(4 + rnd() * 5, rnd), r.course).total;

/** Applique le barème à tout ce que le joueur a posé pour le week-end. */
export function depouiller({ calls, bonus, paris }, r) {
  const blocs = [];
  const add = (nom, s) => blocs.push({ nom, ...s });
  if (calls.qualifs) add('Qualifs', scoreQualifs(calls.qualifs, r.qualifs));
  if (calls.sprint && r.sprint) add('Sprint', scoreSprint(calls.sprint, r.sprint));
  if (calls.course) add('Course', scoreCourse(calls.course, r.course));
  const lb = BONUS.filter((b) => bonus[b.id] && bonus[b.id] === b.gagne(r)).map((b) => [`${b.nom} : ${PIL[bonus[b.id]].nom}`, 3]);
  if (Object.values(bonus).some(Boolean)) add('Bonus', { total: lb.length * 3, lignes: lb });
  const regles = paris.map((x) => {
    const pari = PARIS.find((y) => y.id === x.id);
    const ok = [pari.gagne(r)].flat().includes(x.opt);
    return { ...x, ok, retour: ok ? gain(x.mise, x.cote) : 0 };
  });
  const retour = regles.reduce((t, x) => t + x.retour, 0);
  const net = regles.reduce((t, x) => t + x.retour - (x.mise - x.offert), 0);
  const calcule = blocs.reduce((t, b) => t + b.total, 0);
  return { blocs, paris: regles, retour, net, calls: calcule, total: calcule + net };
}
