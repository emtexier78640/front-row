// Données de l'appli : écuries, pilotes, calendrier 2027, paris, actus.

export const ECURIES = [
  { id: 'mclaren', nom: 'McLaren', c: '#ff8000' },
  { id: 'ferrari', nom: 'Ferrari', c: '#e8002d' },
  { id: 'redbull', nom: 'Red Bull', c: '#1e2a5a' },
  { id: 'mercedes', nom: 'Mercedes', c: '#2e3035' },
  { id: 'aston', nom: 'Aston Martin', c: '#00594f' },
  { id: 'alpine', nom: 'Alpine', c: '#0090d0' },
  { id: 'williams', nom: 'Williams', c: '#1868db' },
  { id: 'racingbulls', nom: 'Racing Bulls', c: '#1634cb' },
  { id: 'audi', nom: 'Audi', c: '#e10a17' },
  { id: 'haas', nom: 'Haas', c: '#e6002b' },
  { id: 'cadillac', nom: 'Cadillac', c: '#1c1c1e' },
];

// f = niveau fictif, utilisé seulement par la simulation et les cotes de démo.
const p = (id, prenom, nom, e, f, rookie = false) => ({ id, prenom, nom, e, f, rookie });
export const PILOTES = [
  p('leclerc', 'Charles', 'Leclerc', 'ferrari', 93),
  p('norris', 'Lando', 'Norris', 'mclaren', 94),
  p('piastri', 'Oscar', 'Piastri', 'mclaren', 92),
  p('verstappen', 'Max', 'Verstappen', 'redbull', 94),
  p('russell', 'George', 'Russell', 'mercedes', 91),
  p('hamilton', 'Lewis', 'Hamilton', 'ferrari', 89),
  p('antonelli', 'Kimi', 'Antonelli', 'mercedes', 89),
  p('alonso', 'Fernando', 'Alonso', 'aston', 82),
  p('hadjar', 'Isack', 'Hadjar', 'redbull', 85),
  p('sainz', 'Carlos', 'Sainz', 'williams', 81),
  p('albon', 'Alex', 'Albon', 'williams', 80),
  p('gasly', 'Pierre', 'Gasly', 'alpine', 79),
  p('lawson', 'Liam', 'Lawson', 'racingbulls', 77),
  p('hulkenberg', 'Nico', 'Hülkenberg', 'audi', 77),
  p('bearman', 'Oliver', 'Bearman', 'haas', 78),
  p('lindblad', 'Arvid', 'Lindblad', 'racingbulls', 75),
  p('bortoleto', 'Gabriel', 'Bortoleto', 'audi', 75),
  p('stroll', 'Lance', 'Stroll', 'aston', 73),
  p('colapinto', 'Franco', 'Colapinto', 'alpine', 72),
  p('camara', 'Rafael', 'Câmara', 'haas', 73, true),
  p('perez', 'Sergio', 'Pérez', 'cadillac', 72),
  p('bottas', 'Valtteri', 'Bottas', 'cadillac', 72),
];
export const PIL = Object.fromEntries(PILOTES.map((x) => [x.id, x]));
export const ECU = Object.fromEntries(ECURIES.map((x) => [x.id, x]));

// Calendrier 2027 annoncé par la F1 (Turquie sous réserve d'homologation). s = week-end Sprint.
const gp = (nom, lieu, dates, s = false) => ({ nom, lieu, dates, s });
export const GPS = [
  gp('Bahreïn', 'Sakhir', '12-14 mars', true), gp('Arabie saoudite', 'Djeddah', '19-21 mars'),
  gp('Australie', 'Melbourne', '2-4 avril', true), gp('Japon', 'Suzuka', '9-11 avril', true),
  gp('Chine', 'Shanghai', '16-18 avril'), gp('Miami', 'Miami', '30 avril-2 mai'),
  gp('Canada', 'Montréal', '21-23 mai', true), gp('Monaco', 'Monte-Carlo', '4-6 juin', true),
  gp('Portugal', 'Portimão', '18-20 juin'), gp('Grande-Bretagne', 'Silverstone', '2-4 juil.', true),
  gp('Autriche', 'Spielberg', '9-11 juil.'), gp('Belgique', 'Spa', '23-25 juil.'),
  gp('Hongrie', 'Budapest', '30 juil.-1er août'), gp('Italie', 'Monza', '3-5 sept.', true),
  gp('Espagne', 'Madrid', '10-12 sept.'), gp('Azerbaïdjan', 'Bakou', '24-26 sept.'),
  gp('Turquie', 'Istanbul', '1-3 oct.'), gp('Singapour', 'Marina Bay', '8-10 oct.'),
  gp('États-Unis', 'Austin', '22-24 oct.'), gp('Mexique', 'Mexico', '29-31 oct.'),
  gp('Brésil', 'São Paulo', '5-7 nov.', true), gp('Las Vegas', 'Las Vegas', '18-20 nov.'),
  gp('Qatar', 'Lusail', '3-5 déc.', true), gp('Abou Dhabi', 'Yas Marina', '10-12 déc.', true),
];
export const PAUSE_ETE = 13; // la pause d'été tombe après la Hongrie (13e GP)

// --- Paris du week-end --------------------------------------------------------
const arr = (x) => Math.round(x * 10) / 10;
export const coteNon = (oui) => arr(1 / (1.08 - 1 / oui)); // cote inverse, avec la même marge que la maquette (1,6 / 2,2)
const ouiNon = (oui, non = coteNon(oui)) => [{ id: 'oui', nom: 'Oui', cote: oui }, { id: 'non', nom: 'Non', cote: non }];

/** Options « choix d'un pilote », du favori (min) à l'outsider (max). inverse : les moins forts sont favoris. */
function parPilote(min, max, { inverse = false } = {}) {
  const tri = [...PILOTES].sort((a, b) => (inverse ? a.f - b.f : b.f - a.f));
  return tri.map((x, i) => ({ id: x.id, nom: x.nom, cote: Math.round(min + (max - min) * (i / (tri.length - 1)) ** 1.4) }));
}
const abandons = parPilote(6, 25, { inverse: true });
// Les trois favoris de la maquette
const favoris = { stroll: 6, colapinto: 7, bearman: 8 };
const premierAbandon = [
  ...Object.entries(favoris).map(([id, cote]) => ({ id, nom: PIL[id].nom, cote })),
  ...abandons.filter((o) => !favoris[o.id]).map((o) => ({ ...o, cote: Math.max(9, o.cote) })),
];

const TOP = ['mclaren', 'ferrari', 'redbull', 'mercedes'];
const oui = (b) => (b ? 'oui' : 'non');
/** r = résultat simulé (voir simulation.js). gagne(r) renvoie l'id de l'option gagnante, ou une liste. */
export const PARIS = [
  { id: 'sc', s: 'Course', nom: 'Safety car pendant la course ?', o: ouiNon(1.6, 2.2), gagne: (r) => oui(r.safetyCar) },
  { id: 'abandon1', s: 'Course', nom: 'Premier abandon', o: premierAbandon, gagne: (r) => r.abandons[0] || null },
  { id: 'duel', s: 'Course', nom: 'Duel Ferrari : qui finit devant ?', o: [{ id: 'leclerc', nom: 'Leclerc', cote: 1.7 }, { id: 'hamilton', nom: 'Hamilton', cote: 2.1 }], gagne: (r) => r.course.find((x) => PIL[x].e === 'ferrari') },
  { id: 'vsc', s: 'Course', nom: 'Voiture de sécurité virtuelle ?', o: ouiNon(2), gagne: (r) => oui(r.vsc) },
  { id: 'rouge', s: 'Course', nom: 'Drapeau rouge ?', o: ouiNon(4.5), gagne: (r) => oui(r.drapeauRouge) },
  { id: 'nbabandons', s: 'Course', nom: "Combien d'abandons ?", o: [{ id: 'plus', nom: 'Plus de 2,5', cote: 2.1 }, { id: 'moins', nom: 'Moins', cote: coteNon(2.1) }], gagne: (r) => (r.abandons.length > 2.5 ? 'plus' : 'moins') },
  { id: 'tour', s: 'Course', nom: 'Meilleur tour en course', o: parPilote(3, 20), gagne: (r) => r.meilleurTour },
  { id: 'pdj', s: 'Course', nom: 'Pilote du jour', o: parPilote(4, 30), gagne: (r) => r.piloteDuJour },
  { id: 'gain', s: 'Course', nom: 'Plus gros gain de places', o: parPilote(5, 25, { inverse: true }), gagne: (r) => r.plusGrosGain },
  { id: 'polewin', s: 'Course', nom: 'Le poleman gagne la course ?', o: ouiNon(1.9), gagne: (r) => oui(r.qualifs[0] === r.course[0]) },
  { id: 'ecart', s: 'Course', nom: 'Moins de 5 s entre le 1er et le 2e ?', o: ouiNon(2.6), gagne: (r) => oui(r.ecartCourse < 5) },
  { id: 'double', s: 'Course', nom: 'Les deux Red Bull dans les points ?', o: ouiNon(1.8), gagne: (r) => oui(r.course.slice(0, 10).filter((x) => PIL[x].e === 'redbull').length === 2) },
  { id: 'rookie', s: 'Course', nom: 'Un rookie dans les points ?', o: ouiNon(2.3), gagne: (r) => oui(r.course.slice(0, 10).some((x) => PIL[x].rookie)) },
  { id: 'penalite', s: 'Course', nom: 'Une pénalité pour…', o: PILOTES.map((x) => ({ id: x.id, nom: x.nom, cote: 3 })), gagne: (r) => r.penalites },
  { id: 'pluie', s: 'Course', nom: 'Course sous la pluie ?', o: ouiNon(3.5), gagne: (r) => oui(r.pluie) },
  { id: 'pole', s: 'Qualifs', nom: 'Le poleman', o: parPilote(2.5, 40), gagne: (r) => r.qualifs[0] },
  { id: 'dixieme', s: 'Qualifs', nom: 'Moins de 0,1 s entre la pole et le 2e ?', o: ouiNon(2.4), gagne: (r) => oui(r.ecartPole < 0.1) },
  { id: 'q1top', s: 'Qualifs', nom: "Un pilote d'un top team éliminé en Q1 ?", o: ouiNon(3.8), gagne: (r) => oui(r.qualifs.slice(16).some((x) => TOP.includes(PIL[x].e))) },
  { id: 'rougeq', s: 'Qualifs', nom: 'Drapeau rouge en qualifs ?', o: ouiNon(2.8), gagne: (r) => oui(r.drapeauRougeQ) },
  { id: 'sprintwin', s: 'Sprint', nom: 'Vainqueur de la Sprint', o: parPilote(2, 30), gagne: (r) => r.sprint?.[0] },
  { id: 'scsprint', s: 'Sprint', nom: 'Safety car pendant la Sprint ?', o: ouiNon(2.4), gagne: (r) => oui(r.safetyCarSprint) },
  { id: 'doublewin', s: 'Sprint', nom: 'Le vainqueur de la Sprint gagne aussi la course ?', o: ouiNon(2.2), gagne: (r) => oui(r.sprint?.[0] === r.course[0]) },
];

export const BONUS = [
  { id: 'pole', nom: 'Pole position', court: 'pole', gagne: (r) => r.qualifs[0] },
  { id: 'tour', nom: 'Meilleur tour', court: 'meilleur tour', gagne: (r) => r.meilleurTour },
  { id: 'abandon', nom: 'Premier abandon', court: 'premier abandon', gagne: (r) => r.abandons[0] },
  { id: 'pdj', nom: 'Pilote du jour', court: 'pilote du jour', gagne: (r) => r.piloteDuJour },
];

// Baquets 2028 pré-remplis dans la maquette (données de démo)
export const OFFICIELS_28 = { mclaren: ['norris', 'piastri'], ferrari: ['leclerc', null] };
export const CANDIDATS_28 = [
  ...PILOTES.map(({ id, nom, e }) => ({ id, nom, info: ECU[e].nom, rookie: false })),
  { id: 'tsunoda', nom: 'Tsunoda', info: 'Sans baquet', rookie: false },
  { id: 'ocon', nom: 'Ocon', info: 'Sans baquet', rookie: false },
  { id: 'fornaroli', nom: 'Fornaroli', info: 'Rookie', rookie: true },
  { id: 'dunne', nom: 'Dunne', info: 'Rookie', rookie: true },
  { id: 'beganovic', nom: 'Beganovic', info: 'Rookie', rookie: true },
  { id: 'tsolov', nom: 'Tsolov', info: 'Rookie', rookie: true },
];
export const CAND = Object.fromEntries(CANDIDATS_28.map((x) => [x.id, x]));

export const INTERETS = [
  // libellé, couleur, rotation, x, y : positions de la maquette
  ['Dépassements', 'lilac', 10, 19, 58], ['Pole', 'white', -14, 262, 28], ['Stratégie', 'soft', -7, 46, 119],
  ['Memes', 'citron', 18, 212, 130], ['Rookies', 'white', 6, 12, 210], ['Actu', 'lilac', -22, 176, 167],
  ['Pit stops', 'soft', -9, 30, 263], ['Rivalités', 'citron', 9, 160, 280], ['Qualifs', 'lilac', 3, 89, 352],
  ['Podium', 'white', -28, 236, 283],
];

export const EMOTIONS = [
  ['content', 'Content'], ['euphorique', 'Euphorique'], ['fan', 'Fan'], ['malin', 'Malin'], ['concentre', 'Concentré'],
  ['stresse', 'Stressé'], ['choque', 'Choqué'], ['enerve', 'Énervé'], ['triste', 'Triste'], ['endormi', 'Endormi'],
];

export const ACTUS = [
  { id: 'monaco-sprint', cat: 'Écuries', img: 'mascotte/choque', titre: 'Monaco passe au Sprint pour la première fois', chapo: 'Deux départs en Principauté, sur la piste où doubler est le plus dur.',
    texte: ['En 2027, Monaco accueille sa toute première course Sprint, le week-end du 4 au 6 juin.', "Sur un circuit aussi étroit, la qualif pèse déjà très lourd : il y en aura deux fois plus à surveiller.", 'Pour ta grille, ça fait un call de plus à poser, avec le barème de la course divisé par deux.'],
    source: 'ESPN', url: 'https://www.espn.com/f1/story/_/id/49955561/f1-2027-calendar-monaco-gp-sprint-race-turkiye-portugal-return-schedule' },
  { id: 'dix-sprints', cat: 'Pilotes', img: 'mascotte/euphorique', titre: 'Dix Sprints au programme en 2027', chapo: "Il n'y en avait que six la saison d'avant.",
    texte: ['Le calendrier 2027 compte 24 Grands Prix, dont dix avec une course Sprint.', 'Bahreïn, Australie, Japon, Canada, Monaco, Grande-Bretagne, Italie, Brésil, Qatar et Abou Dhabi sont concernés.', 'Plus de courses, donc plus de points à prendre, pour les pilotes comme pour toi.'],
    source: 'Crash.net', url: 'https://www.crash.net/f1/news/1104728/1/f1-reveals-24-round-2027-calendar-10-sprint-races-including-monaco' },
  { id: 'retours', cat: 'Écuries', img: 'mascotte/fan', titre: 'Portimão et Istanbul font leur retour', chapo: 'Le Portugal et la Turquie retrouvent le calendrier.',
    texte: ['Le Portugal revient du 18 au 20 juin, sur le circuit vallonné de Portimão.', 'La Turquie est prévue du 1er au 3 octobre à Istanbul, sous réserve de la validation du circuit par la FIA.', 'Pour les rookies, ce sont deux pistes à apprendre vite.'],
    source: 'Motorsport.com', url: 'https://www.motorsport.com/f1/news/f1-announces-2027-calendar-with-monaco-among-10-sprint-races/10856260/' },
  { id: 'qualifs', cat: 'Pilotes', img: 'mascotte/concentre', titre: 'Les qualifs, sans jargon', chapo: 'Q1, Q2, Q3 : qui sort, qui reste.',
    texte: ['Avec 22 pilotes, les 6 plus lents sortent en Q1, puis 6 autres en Q2.', 'Les 10 qui restent se battent en Q3 pour la pole, la première place au départ.', 'Dans Front Row, la pole trouvée vaut 10 points.'] },
  { id: 'croissants', cat: 'Memes', img: 'mascotte/triste', titre: 'Lanterne rouge : qui paie les croissants ?', chapo: 'La tradition la plus sérieuse de ta grille.',
    texte: ['Le règlement est clair : le dernier du classement passe à la boulangerie.', "Aucun recours possible auprès des commissaires.", 'Pain au chocolat ou chocolatine, la grille tranchera.'] },
];

export const VOCAB = [
  ['Ta grille', 'Ton groupe de potes et son classement.'], ['La pole', 'La première place, en qualifs comme dans ta grille.'],
  ['Poser son call', 'Valider son prono.'], ['Tour de formation', 'La fin du temps pour poser ton call.'],
  ['Drapeau à damier', "L'arrivée : les points tombent."], ['Lanterne rouge', 'Le dernier de la grille.'],
];
