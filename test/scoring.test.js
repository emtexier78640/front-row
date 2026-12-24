import test from 'node:test';
import assert from 'node:assert/strict';
import * as S from '../js/scoring.js';
import { PILOTES, PARIS, GPS, PIL } from '../js/data.js';
import { simulerGP, depouiller } from '../js/simulation.js';

const R = PILOTES.map((p) => p.id);
const swap = (l, i, j) => { const c = [...l]; [c[i], c[j]] = [c[j], c[i]]; return c; };

test('grille parfaite : (22×5 + 10 + 15) × 2', () => assert.equal(S.scoreGrille(R, R).total, 270));
test('grille : une inversion en tête', () => assert.equal(S.scoreGrille(swap(R, 0, 1), R).total, 20 * 5 + 2 * 2));
test('grille : inversion hors top 10, le × 2 reste', () => assert.equal(S.scoreGrille(swap(R, 20, 21), R).total, (20 * 5 + 4 + 25) * 2));
test('podium', () => {
  assert.equal(S.scorePodium(R.slice(0, 3), R).total, 43);
  assert.equal(S.scorePodium([R[1], R[0], R[9]], R).total, 6);
});
test('qualifs', () => assert.equal(S.scoreQualifs({ ordre: R }, R).total, 10 + 8 + 20));
test('sprint : moitié du barème course + 5', () => assert.equal(S.scoreSprint({ mode: 'grille', ordre: R }, R).total, 140));
test('paris : exemples du Figma', () => {
  assert.equal(S.gain(50, 2.4), 120);
  assert.equal(S.gain(50, 1.6), 80);
  assert.equal(S.miseMax(420), 126);
  assert.equal(S.miseMax(0, S.OFFERTS), 50);
});
test('précocité : ×3, ×2 avant le 6e GP, ×1,5 avant la pause, ×1', () =>
  assert.deepEqual([0, 1, 4, 5, 7, 12, 13, 20].map((n) => S.multiplicateur(n)), [3, 2, 2, 1.5, 1.5, 1.5, 1, 1]));
test('championnats', () => {
  assert.equal(S.scoreChampionnat(['a', 'c', 'b'], ['a', 'b', 'c'], 'pilotes', 1.5), 165);
  assert.equal(S.scoreChampionnat(['a', 'b'], ['a', 'b'], 'constructeurs'), 96);
});
test("saison d'après : baquets, duo, rookie, officiels sans points", () => {
  const res = { x: ['a', 'b'], y: ['c', 'd'] };
  assert.equal(S.scoreGrilleSuivante({ x: ['b', 'a'], y: ['c', null] }, res), 40);
  assert.equal(S.scoreGrilleSuivante({ x: ['a', 'b'] }, res, { x: ['a', 'b'] }), 0);
  assert.equal(S.scoreGrilleSuivante({ y: ['d', 'z'] }, res, {}, ['d']), 25);
});
test('données : 24 GP, 10 Sprints, 22 pilotes, 22 paris', () => {
  assert.equal(GPS.length, 24);
  assert.equal(GPS.filter((g) => g.s).length, 10);
  assert.equal(R.length, 22);
  assert.equal(PARIS.length, 22);
});
test('simulation : classements complets et tous les paris dépouillables', () => {
  for (let i = 0; i < 300; i++) {
    const r = simulerGP(true);
    for (const l of [r.course, r.qualifs, r.sprint]) assert.equal(new Set(l).size, 22);
    for (const p of PARIS) for (const g of [p.gagne(r)].flat()) if (g) assert.ok(p.o.some((o) => o.id === g), `${p.id} → ${g}`);
    assert.ok(PIL[r.plusGrosGain]);
  }
});
test('dépouillement : le net retire la mise, sauf la part offerte', () => {
  const r = { ...simulerGP(true), safetyCar: true, vsc: false };
  const d = depouiller({ calls: {}, paris: [{ id: 'sc', opt: 'oui', mise: 50, cote: 1.6, offert: 50 }, { id: 'vsc', opt: 'oui', mise: 20, cote: 2, offert: 0 }] }, r);
  assert.equal(d.retour, 80);
  assert.equal(d.net, 60);
});

// --- Robot des résultats ---
const { traduire, bilans, evenements: lireEvenements, horaires, passage, CIRCUITS } = await import('../serveur/robot.mjs');
const arrivee = R.map((id, i) => ({ position: `${i + 1}`, grid: `${i === 4 ? 12 : i + 1}`, laps: i > 19 ? `${40 - i}` : '57', status: i > 19 ? 'Retired' : 'Finished', Time: i === 1 ? { time: '+4.120' } : undefined, FastestLap: { rank: i === 2 ? '1' : '5' }, Driver: { driverId: id === 'verstappen' ? 'max_verstappen' : id, familyName: PIL[id].nom }, Q3: `1:20.${100 + i * 50}` }));
const evenements = { piloteDuJour: 'norris', penalites: ['gasly'], safetyCar: true, vsc: false, drapeauRouge: false, drapeauRougeQ: false, safetyCarSprint: null, pluie: false };
test('robot : traduction des résultats officiels', () => {
  const r = traduire({ qualifs: arrivee, course: arrivee, sprint: null }, evenements);
  assert.deepEqual(r.course, R);
  assert.deepEqual([r.abandons[0], r.meilleurTour, r.plusGrosGain, r.ecartCourse, r.sprint], [R[21], R[2], R[4], 4.12, null]);
  assert.ok(Math.abs(r.ecartPole - 0.05) < 1e-9);
  for (const p of PARIS.filter((x) => x.s !== 'Sprint')) assert.notEqual(p.gagne(r), undefined, p.id);
});
test('robot : un remplaçant garde sa place, un non-partant n\'est pas un abandon', () => {
  const l = arrivee.map((x, i) => (i === 4 ? { ...x, Driver: { driverId: 'ryo_hirakawa', familyName: 'Hirakawa' }, Constructor: { constructorId: 'red_bull' } } : i === 21 ? { ...x, laps: '0', status: 'Did not start' } : x));
  const r = traduire({ qualifs: l, course: l, sprint: null }, evenements);
  assert.equal(r.course[4], 'hirakawa');
  assert.deepEqual(r.remplacants, { hirakawa: { nom: 'Hirakawa', e: 'redbull' } });
  assert.equal(r.course.length, 23); // le titulaire absent est classé après
  assert.equal(r.abandons[0], R[20]);
  for (const p of PARIS.filter((x) => x.s !== 'Sprint')) assert.notEqual(p.gagne(r), undefined, p.id);
  assert.doesNotThrow(() => bilans({ gp: { manche: 23 }, passes: [r], pronos: [], mises: [], saison: [{ joueur: 'b', type: 'constructeurs', data: ['redbull'], mult: '1' }] }, r));
});
test('robot : bilans, et championnats au dernier GP seulement', () => {
  const r = traduire({ qualifs: arrivee, course: arrivee, sprint: null }, evenements);
  const d = (manche) => ({ gp: { manche }, passes: [], pronos: [{ joueur: 'a', type: 'course', data: { mode: 'podium', ordre: R.slice(0, 3) } }], mises: [{ joueur: 'a', pari: 'sc', opt: 'oui', cote: '1.6', mise: 60, offert: 50 }], saison: [{ joueur: 'b', type: 'pilotes', data: R, mult: '3' }] });
  const [a, ...reste] = bilans(d(3), r);
  assert.deepEqual([a.total, a.credit, reste.length], [43 + 96 - 10, 43 + 96, 0]);
  const b = bilans(d(23), r).find((x) => x.joueur === 'b');
  assert.ok(b.total >= 300, `champion trouvé à × 3 : ${b.total}`);
});
test('robot : direction de course et pluie', () => {
  const m = (message, flag, date = '2027-03-14T15:30:00+00:00') => ({ message, flag, date });
  const course = [m('SAFETY CAR DEPLOYED'), m('FIA STEWARDS: 5 SECOND TIME PENALTY FOR CAR 16 (LEC) - TRACK LIMITS'), m('FIA STEWARDS: PENALTY SERVED - 5 SECOND TIME PENALTY FOR CAR 10 (GAS)'), m('CHEQUERED FLAG', 'CHEQUERED', '2027-03-14T16:40:00+00:00'), m('RED FLAG', 'RED')];
  const pluie = (n) => ({ depart: '2027-03-14T15:00:00+00:00', releves: Array.from({ length: n }, (_, i) => ({ rainfall: 1, date: `2027-03-14T15:${10 + i}:00+00:00` })) });
  const e = lireEvenements({ course, qualifs: [m('RED FLAG', 'RED')], sprint: null, meteo: pluie(5) }, { 16: 'leclerc', 10: 'gasly' });
  assert.deepEqual(e, { piloteDuJour: null, safetyCar: true, vsc: false, drapeauRouge: false, penalites: ['leclerc'], drapeauRougeQ: true, safetyCarSprint: null, pluie: true });
  assert.equal(lireEvenements({ course, meteo: pluie(4) }, {}).pluie, false);
});
test('robot : une réponse introuvable rend la mise', () => {
  const d = depouiller({ calls: {}, paris: [{ id: 'pluie', opt: 'non', mise: 60, cote: 3.5, offert: 50 }] }, { ...simulerGP(false), pluie: null });
  assert.deepEqual([d.retour, d.net, d.paris[0].rendu], [10, 0, true]);
});
test('robot : attend, repère une annulation, ne casse pas si une source est en panne', async () => {
  assert.equal(CIRCUITS.length, GPS.length);
  const faits = [], rpc = (gp) => async (fn) => { faits.push(fn); return fn === 'robot_etat' ? { gp } : null; };
  const lire = async () => { throw new Error('en panne'); }, maintenant = Date.parse('2027-03-14T18:00:00Z'), gp = { manche: 0, nom: 'Bahreïn', course: '2027-03-14T15:00:00+00:00', annule_vu: null };
  assert.match(await passage({ lire, rpc: rpc(gp), maintenant }), /en attente de la course ; horaires illisibles/);
  assert.match(await passage({ lire, rpc: rpc({ ...gp, annule_vu: '2027-03-14T10:00:00Z' }), maintenant }), /confirmation sous 24 h/);
  assert.ok(!faits.includes('annuler_gp'));
  await passage({ lire, rpc: rpc({ ...gp, annule_vu: '2027-03-13T10:00:00Z' }), maintenant });
  assert.ok(faits.includes('annuler_gp') && !faits.includes('cloturer'));
});
test("robot : saison d'essai, résultats inventés puis remise à zéro", async () => {
  const faits = [], essai = { fin: '2027-03-01T08:00:00+00:00', courses: ['2027-01-10T14:00:00+00:00'] }, lire = async () => { throw new Error('en panne'); };
  const jouer = (quand, manche = 0) => passage({ lire, maintenant: Date.parse(quand), rpc: async (fn, a) => { faits.push(fn); if (fn === 'cloturer') assert.equal(a.p_resultat.course.length, 22);
    return fn === 'robot_etat' ? { essai: faits.includes('finir_essai') ? null : essai, gp: { manche, nom: 'Bahreïn', sprint: true, course: essai.courses[manche] || null } } : fn === 'a_depouiller' ? { gp: { manche }, passes: [], pronos: [{ joueur: 'a', type: 'sprint', data: { mode: 'podium', ordre: R.slice(0, 3) } }], mises: [], saison: [] } : 1; } });
  assert.match(await jouer('2027-01-10T14:30:00Z'), /en attente/);
  assert.ok(!faits.includes('cloturer') && !faits.includes('regler_horaires'));
  assert.match(await jouer('2027-01-10T15:07:00Z'), /points comptés pour 1/);
  assert.match(await jouer('2027-02-28T20:00:00Z', 1), /remise à zéro le 2027-03-01/);
  assert.match(await jouer('2027-03-01T08:07:00Z', 1), /remis à zéro/);
});
test('chaque GP a son décor et sa fiche', async () => {
  const { existsSync } = await import('node:fs');
  for (const g of GPS) { assert.ok(existsSync(new URL(`../assets/gp/${g.img}.webp`, import.meta.url)), g.nom); assert.ok(g.km * g.tours > 255 && g.km * g.tours < 312, `${g.nom} : ${g.km * g.tours} km`); }
});
