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
/** Pilotes de réserve vus dans un vrai résultat : { id: { nom, e } }. Connus de PIL pour l'affichage, absents de PILOTES : on ne parie pas dessus. */
export const ajouterRemplacants = (l = {}) => { for (const [id, x] of Object.entries(l || {})) PIL[id] ??= { id, nom: String(x.nom).replace(/[<>&"']/g, ''), e: x.e, f: 0, reserve: true }; };
export const ECU = Object.fromEntries(ECURIES.map((x) => [x.id, x]));

// Calendrier 2027 annoncé par la F1 (Turquie sous réserve d'homologation). s = week-end Sprint.
// img = fond dans assets/gp. Circuit : longueur (km), tours et virages de la dernière édition connue, année de la première course de F1 sur ce tracé.
const gp = (img, nom, lieu, dates, s, circuit, km, tours, virages, depuis, note) => ({ img, nom, lieu, dates, s, circuit, km, tours, virages, depuis, note });
export const GPS = [
  gp('bahrein', 'Bahreïn', 'Sakhir', '12-14 mars', true, 'Circuit international de Bahreïn', 5.412, 57, 15, 2004, 'Une course de nuit en plein désert. Le sable posé sur la piste change l\'adhérence, et les longues lignes droites invitent à doubler.'),
  gp('arabie', 'Arabie saoudite', 'Djeddah', '19-21 mars', false, 'Corniche de Djeddah', 6.174, 50, 27, 2021, 'Un circuit urbain très rapide, au bord de la mer Rouge. Les murs sont tout près : la safety car n\'est jamais loin.'),
  gp('australie', 'Australie', 'Melbourne', '2-4 avril', true, 'Albert Park', 5.278, 58, 14, 1996, 'Des routes de parc autour d\'un lac, au cœur de la ville. La piste manque d\'adhérence le vendredi et progresse tout le week-end.'),
  gp('japon', 'Japon', 'Suzuka', '9-11 avril', true, 'Suzuka', 5.807, 53, 18, 1987, 'Le seul tracé en forme de huit de la saison. Les pilotes l\'adorent pour ses « S » qui s\'enchaînent.'),
  gp('chine', 'Chine', 'Shanghai', '16-18 avril', false, 'Circuit international de Shanghai', 5.451, 56, 16, 2004, 'Un premier virage en escargot et une ligne droite de plus d\'un kilomètre avant l\'épingle, le meilleur endroit pour attaquer.'),
  gp('miami', 'Miami', 'Miami', '30 avril-2 mai', false, 'Autodrome international de Miami', 5.412, 57, 19, 2022, 'Tracé autour du stade des Dolphins. La chaleur et l\'humidité fatiguent les pneus autant que les pilotes.'),
  gp('canada', 'Canada', 'Montréal', '21-23 mai', true, 'Circuit Gilles-Villeneuve', 4.361, 70, 14, 1978, 'Une île sur le Saint-Laurent, de gros freinages, et le « mur des champions » à la sortie de la dernière chicane.'),
  gp('monaco', 'Monaco', 'Monte-Carlo', '4-6 juin', true, 'Circuit de Monaco', 3.337, 78, 19, 1950, 'Le tracé le plus court et le plus étroit. Doubler y est presque impossible : la place sur la grille compte énormément.'),
  gp('portugal', 'Portugal', 'Portimão', '18-20 juin', false, 'Autodrome international de l\'Algarve', 4.653, 66, 15, 2020, 'Des montagnes russes : la piste monte et descend sans arrêt, avec plusieurs virages à l\'aveugle.'),
  gp('grandebretagne', 'Grande-Bretagne', 'Silverstone', '2-4 juil.', true, 'Silverstone', 5.891, 52, 18, 1950, 'Un ancien aérodrome, et le lieu de la toute première course du championnat du monde. Des virages rapides et une météo joueuse.'),
  gp('autriche', 'Autriche', 'Spielberg', '9-11 juil.', false, 'Red Bull Ring', 4.326, 71, 10, 1970, 'Un tour très court dans les Alpes. Les écarts sont minuscules en qualifs, et les limites de piste coûtent cher.'),
  gp('belgique', 'Belgique', 'Spa', '23-25 juil.', false, 'Spa-Francorchamps', 7.004, 44, 19, 1950, 'Le plus long tour de la saison. Il peut pleuvoir à un bout du circuit et faire sec à l\'autre.'),
  gp('hongrie', 'Hongrie', 'Budapest', '30 juil.-1er août', false, 'Hungaroring', 4.381, 70, 14, 1986, 'Un tracé sinueux, souvent sous la chaleur. On y double peu : la stratégie d\'arrêts fait la différence.'),
  gp('italie', 'Italie', 'Monza', '3-5 sept.', true, 'Autodrome de Monza', 5.793, 53, 11, 1950, 'Le temple de la vitesse, dans un parc royal. Les pilotes passent l\'essentiel du tour à fond.'),
  gp('espagne', 'Espagne', 'Madrid', '10-12 sept.', false, 'Madring', 5.414, 57, 22, 2026, 'Un circuit récent autour du parc des expositions de Madrid, avec un grand virage relevé.'),
  gp('azerbaidjan', 'Azerbaïdjan', 'Bakou', '24-26 sept.', false, 'Circuit urbain de Bakou', 6.003, 51, 20, 2016, 'Un passage minuscule le long de la vieille ville, puis une ligne droite interminable. Souvent chaotique.'),
  gp('turquie', 'Turquie', 'Istanbul', '1-3 oct.', false, 'Istanbul Park', 5.338, 58, 14, 2005, 'Il tourne à l\'envers des aiguilles d\'une montre. Le virage 8, avec ses multiples points de corde, use les pneus et les nuques.'),
  gp('singapour', 'Singapour', 'Marina Bay', '8-10 oct.', false, 'Marina Bay', 4.927, 62, 19, 2008, 'De nuit, en ville, dans une chaleur étouffante. Une des courses les plus dures physiquement.'),
  gp('etatsunis', 'États-Unis', 'Austin', '22-24 oct.', false, 'Circuit des Amériques', 5.513, 56, 20, 2012, 'Un départ en montée vers un premier virage à l\'aveugle, très large : tout le monde tente quelque chose.'),
  gp('mexique', 'Mexique', 'Mexico', '29-31 oct.', false, 'Autodrome Hermanos Rodríguez', 4.304, 71, 17, 1963, 'À plus de 2 200 m d\'altitude, l\'air est rare : moteurs et freins souffrent. L\'arrivée traverse un stade.'),
  gp('bresil', 'Brésil', 'São Paulo', '5-7 nov.', true, 'Interlagos', 4.309, 71, 15, 1973, 'Un tour court et vallonné, une ambiance unique, et des averses qui renversent les courses.'),
  gp('lasvegas', 'Las Vegas', 'Las Vegas', '18-20 nov.', false, 'Circuit du Strip', 6.201, 50, 17, 2023, 'À fond sur le Strip, en pleine nuit. Le froid empêche les pneus de chauffer.'),
  gp('qatar', 'Qatar', 'Lusail', '3-5 déc.', true, 'Circuit international de Lusail', 5.419, 57, 16, 2021, 'Des virages rapides qui s\'enchaînent sous les projecteurs. Les pneus y souffrent beaucoup.'),
  gp('aboudhabi', 'Abou Dhabi', 'Yas Marina', '10-12 déc.', true, 'Yas Marina', 5.281, 58, 16, 2009, 'La finale de la saison. Le départ est donné au coucher du soleil, l\'arrivée se juge de nuit.'),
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
// champ : info qui peut manquer, le pari est alors remboursé. arrete : plus proposé (aucune source publique ne donne le pilote du jour).
export const PARIS = [
  { id: 'sc', champ: 'safetyCar', s: 'Course', nom: 'Une safety car pendant la course ?', o: ouiNon(1.6, 2.2), gagne: (r) => oui(r.safetyCar) },
  { id: 'abandon1', s: 'Course', nom: 'Qui abandonne en premier ?', o: premierAbandon, gagne: (r) => r.abandons[0] || null },
  { id: 'duel', s: 'Course', nom: 'Chez Ferrari, qui finit devant ?', o: [{ id: 'leclerc', nom: 'Leclerc', cote: 1.7 }, { id: 'hamilton', nom: 'Hamilton', cote: 2.1 }], gagne: (r) => r.course.find((x) => PIL[x].e === 'ferrari') },
  { id: 'vsc', champ: 'vsc', s: 'Course', nom: 'Une safety car virtuelle ?', o: ouiNon(2), gagne: (r) => oui(r.vsc) },
  { id: 'rouge', champ: 'drapeauRouge', s: 'Course', nom: 'Drapeau rouge ?', o: ouiNon(4.5), gagne: (r) => oui(r.drapeauRouge) },
  { id: 'nbabandons', s: 'Course', nom: "Combien d'abandons ?", o: [{ id: 'plus', nom: 'Plus de 2,5', cote: 2.1 }, { id: 'moins', nom: 'Moins', cote: coteNon(2.1) }], gagne: (r) => (r.abandons.length > 2.5 ? 'plus' : 'moins') },
  { id: 'tour', s: 'Course', nom: 'Qui fait le meilleur tour ?', o: parPilote(3, 20), gagne: (r) => r.meilleurTour },
  { id: 'pdj', champ: 'piloteDuJour', arrete: true, s: 'Course', nom: 'Qui est élu pilote du jour ?', o: parPilote(4, 30), gagne: (r) => r.piloteDuJour },
  { id: 'gain', s: 'Course', nom: 'Qui gagne le plus de places ?', o: parPilote(5, 25, { inverse: true }), gagne: (r) => r.plusGrosGain },
  { id: 'polewin', s: 'Course', nom: 'Le pilote en pole gagne la course ?', o: ouiNon(1.9), gagne: (r) => oui(r.qualifs[0] === r.course[0]) },
  { id: 'ecart', s: 'Course', nom: 'Moins de 5 s entre le 1er et le 2e ?', o: ouiNon(2.6), gagne: (r) => oui(r.ecartCourse < 5) },
  { id: 'double', s: 'Course', nom: 'Les deux Red Bull dans les points ?', o: ouiNon(1.8), gagne: (r) => oui(r.course.slice(0, 10).filter((x) => PIL[x].e === 'redbull').length === 2) },
  { id: 'rookie', s: 'Course', nom: 'Un rookie dans les points ?', o: ouiNon(2.3), gagne: (r) => oui(r.course.slice(0, 10).some((x) => PIL[x].rookie)) },
  { id: 'penalite', champ: 'penalites', s: 'Course', nom: 'Qui prend une pénalité ?', o: PILOTES.map((x) => ({ id: x.id, nom: x.nom, cote: 3 })), gagne: (r) => r.penalites },
  { id: 'pluie', champ: 'pluie', s: 'Course', nom: 'Course sous la pluie ?', o: ouiNon(3.5), gagne: (r) => oui(r.pluie) },
  { id: 'pole', s: 'Qualifs', nom: 'Qui fait la pole ?', o: parPilote(2.5, 40), gagne: (r) => r.qualifs[0] },
  { id: 'dixieme', s: 'Qualifs', nom: 'Moins de 0,1 s entre la pole et le 2e ?', o: ouiNon(2.4), gagne: (r) => oui(r.ecartPole < 0.1) },
  { id: 'q1top', s: 'Qualifs', nom: "Une grande écurie éliminée dès la Q1 ?", o: ouiNon(3.8), gagne: (r) => oui(r.qualifs.slice(16).some((x) => TOP.includes(PIL[x].e))) },
  { id: 'rougeq', champ: 'drapeauRougeQ', s: 'Qualifs', nom: 'Drapeau rouge en qualifs ?', o: ouiNon(2.8), gagne: (r) => oui(r.drapeauRougeQ) },
  { id: 'sprintwin', s: 'Sprint', nom: 'Qui gagne la Sprint ?', o: parPilote(2, 30), gagne: (r) => r.sprint?.[0] },
  { id: 'scsprint', champ: 'safetyCarSprint', s: 'Sprint', nom: 'Une safety car pendant la Sprint ?', o: ouiNon(2.4), gagne: (r) => oui(r.safetyCarSprint) },
  { id: 'doublewin', s: 'Sprint', nom: 'Le vainqueur de la Sprint gagne aussi la course ?', o: ouiNon(2.2), gagne: (r) => oui(r.sprint?.[0] === r.course[0]) },
];

/** Emoji et nom court, pour l'accueil et les résultats. */
export const COURT = {
  sc: ['🚨', 'Safety car'], abandon1: ['🔧', 'Premier abandon'], duel: ['⚔️', 'Duel Ferrari'], vsc: ['🚥', 'Safety car virtuelle'], rouge: ['🚩', 'Drapeau rouge'],
  nbabandons: ['🔧', 'Abandons'], tour: ['⏱️', 'Meilleur tour'], pdj: ['⭐', 'Pilote du jour'], gain: ['⬆️', 'Plus gros gain de places'], polewin: ['👑', 'La pole gagne'],
  ecart: ['📏', 'Moins de 5 s'], double: ['🐂', 'Deux Red Bull dans les points'], rookie: ['🐣', 'Un rookie dans les points'], penalite: ['✋', 'Pénalité'], pluie: ['🌧️', 'Pluie'],
  pole: ['⏱️', 'La pole'], dixieme: ['📏', "Moins de 0,1 s"], q1top: ['😱', 'Surprise en Q1'], rougeq: ['🚩', 'Rouge en qualifs'], sprintwin: ['🏁', 'Vainqueur Sprint'], scsprint: ['🚨', 'Safety car Sprint'], doublewin: ['🏆', 'Doublé Sprint et course'],
};
const TOURNE = ['abandon1', 'duel', 'nbabandons', 'polewin', 'gain', 'rookie'];
/** Les cinq événements mis en avant : quatre fixes et un qui change à chaque GP. */
export const aLaUne = (manche, sprint) => ['sc', 'tour', 'pluie', sprint ? 'sprintwin' : 'rouge', TOURNE[manche % TOURNE.length]];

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

export const INTERETS = ['Pole', 'Dépassements', 'Stratégie', 'Memes', 'Actu', 'Rookies', 'Pit stops', 'Rivalités', 'Podium', 'Qualifs'];

export const EMOTIONS = [
  ['content', 'Content'], ['euphorique', 'Euphorique'], ['fan', 'Fan'], ['malin', 'Malin'], ['concentre', 'Concentré'],
  ['stresse', 'Stressé'], ['choque', 'Choqué'], ['enerve', 'Énervé'], ['triste', 'Triste'], ['endormi', 'Endormi'],
];

export const ACTUS = [
  { id: 'monaco-sprint', cat: 'Écuries', img: 'gp/monaco', gp: 'Monaco', titre: 'Monaco passe au Sprint pour la première fois', chapo: 'Deux départs en Principauté, sur la piste où doubler est le plus dur.',
    texte: ['En 2027, Monaco accueille sa toute première course Sprint, le week-end du 4 au 6 juin.', "Sur un circuit aussi étroit, la qualif pèse déjà très lourd : il y en aura deux fois plus à surveiller.", 'Pour toi, ça fait un prono de plus à poser, avec les points de la course divisés par deux.'],
    source: 'ESPN', url: 'https://www.espn.com/f1/story/_/id/49955561/f1-2027-calendar-monaco-gp-sprint-race-turkiye-portugal-return-schedule' },
  { id: 'dix-sprints', cat: 'Pilotes', img: 'gp/bahrein', titre: 'Dix Sprints au programme en 2027', chapo: "Il n'y en avait que six la saison d'avant.",
    texte: ['Le calendrier 2027 compte 24 Grands Prix, dont dix avec une course Sprint.', 'Bahreïn, Australie, Japon, Canada, Monaco, Grande-Bretagne, Italie, Brésil, Qatar et Abou Dhabi sont concernés.', 'Plus de courses, donc plus de points à prendre, pour les pilotes comme pour toi.'],
    source: 'Crash.net', url: 'https://www.crash.net/f1/news/1104728/1/f1-reveals-24-round-2027-calendar-10-sprint-races-including-monaco' },
  { id: 'retours', cat: 'Écuries', img: 'gp/portugal', titre: 'Portimão et Istanbul font leur retour', chapo: 'Le Portugal et la Turquie retrouvent le calendrier.',
    texte: ['Le Portugal revient du 18 au 20 juin, sur le circuit vallonné de Portimão.', 'La Turquie est prévue du 1er au 3 octobre à Istanbul, sous réserve de la validation du circuit par la FIA.', 'Pour les rookies, ce sont deux pistes à apprendre vite.'],
    source: 'Motorsport.com', url: 'https://www.motorsport.com/f1/news/f1-announces-2027-calendar-with-monaco-among-10-sprint-races/10856260/' },
  { id: 'qualifs', cat: 'Pilotes', img: 'gp/grandebretagne', titre: 'Les qualifs, sans jargon', chapo: 'Q1, Q2, Q3 : qui sort, qui reste.',
    texte: ['Avec 22 pilotes, les 6 plus lents sortent en Q1, puis 6 autres en Q2.', 'Les 10 qui restent se battent en Q3 pour la pole, la première place au départ.', 'Dans Front Row, la pole trouvée vaut 10 points.'] },
  { id: 'croissants', cat: 'Memes', img: 'mascotte/triste', titre: 'Lanterne rouge : qui paie les croissants ?', chapo: 'La tradition la plus sérieuse de ton groupe.',
    texte: ['Le règlement est clair : le dernier du classement passe à la boulangerie.', "Aucun recours possible auprès des commissaires.", 'Pain au chocolat ou chocolatine, le groupe tranchera.'] },
];

export const VOCAB = [
  ['Ton groupe', 'Tes potes et leur classement.'], ['La grille', "L'ordre d'arrivée des 22 pilotes."], ['La pole', 'La première place, en qualifs comme dans ton groupe.'],
  ['Poser son call', 'Valider ses pronos.'], ['Lights out', 'Le départ de la course, quand les cinq feux s\'éteignent.'],
  ['Drapeau à damier', "L'arrivée : les points tombent."], ['Lanterne rouge', 'Le dernier du groupe.'],
];

export const REGIONS = {
  FR: ['Auvergne-Rhône-Alpes', 'Bourgogne-Franche-Comté', 'Bretagne', 'Centre-Val de Loire', 'Corse', 'Grand Est', 'Guadeloupe', 'Guyane', 'Hauts-de-France', 'Île-de-France', 'La Réunion', 'Martinique', 'Mayotte', 'Normandie', 'Nouvelle-Aquitaine', 'Occitanie', 'Pays de la Loire', "Provence-Alpes-Côte d'Azur"],
  BE: ['Bruxelles-Capitale', 'Flandre', 'Wallonie'],
  CH: ['Espace Mittelland', 'Région lémanique', "Suisse centrale", 'Suisse du Nord-Ouest', 'Suisse orientale', 'Tessin', 'Zurich'],
  LU: ['Luxembourg'], MC: ['Monaco'],
  CA: ['Alberta', 'Colombie-Britannique', 'Île-du-Prince-Édouard', 'Manitoba', 'Nouveau-Brunswick', 'Nouvelle-Écosse', 'Nunavut', 'Ontario', 'Québec', 'Saskatchewan', 'Terre-Neuve-et-Labrador', 'Territoires du Nord-Ouest', 'Yukon'],
};
const CODES = 'FR BE CH CA LU MC DE AD AE AR AT AU AZ BF BG BH BI BJ BR CD CF CG CI CL CM CN CO CR CU CY CZ DJ DK DO DZ EC EE EG ES FI GA GB GE GN GR HK HR HT HU ID IE IL IN IS IT JP KE KM KR KW KZ LB LT LV MA MG ML MT MU MX MY NE NG NL NO NZ PE PH PL PT PY QA RO RS RU RW SA SE SG SI SK SN TD TG TH TN TR TW UA US UY VE VN ZA'.split(' ');
const noms = new Intl.DisplayNames(['fr'], { type: 'region' });
export const nomPays = (c) => noms.of(c);
export const drapeau = (c) => String.fromCodePoint(...[...c].map((x) => 0x1f1a5 + x.charCodeAt(0)));
export const PAYS = CODES.map((id) => ({ id, nom: `${drapeau(id)} ${nomPays(id)}` }));
