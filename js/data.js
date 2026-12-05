// Contenu pédagogique. Les images sont des emoji : aucun fichier à télécharger.

export const ANIMALS = [
  { name: 'le chien', w: 'chien', e: '🐶', cri: 'Ouaf ouaf !' },
  { name: 'le chat', w: 'chat', e: '🐱', cri: 'Miaou !' },
  { name: 'la vache', w: 'vache', e: '🐄', cri: 'Meuh !' },
  { name: 'le canard', w: 'canard', e: '🦆', cri: 'Coin coin !' },
  { name: 'le cochon', w: 'cochon', e: '🐷', cri: 'Groin groin !' },
  { name: 'le mouton', w: 'mouton', e: '🐑', cri: 'Bêêê !' },
  { name: 'la poule', w: 'poule', e: '🐔', cri: 'Cot cot codet !' },
  { name: 'le cheval', w: 'cheval', e: '🐴', cri: 'Hiii hiii !' },
  { name: 'le lion', w: 'lion', e: '🦁', cri: 'Roaaar !' },
  { name: 'la grenouille', w: 'grenouille', e: '🐸', cri: 'Croâ croâ !' },
  { name: 'le coq', w: 'coq', e: '🐓', cri: 'Cocorico !' },
  { name: 'la souris', w: 'souris', e: '🐭', cri: 'Couic couic !' },
  { name: "l'abeille", w: 'abeille', e: '🐝', cri: 'Bzzz bzzz !' },
  { name: 'le serpent', w: 'serpent', e: '🐍', cri: 'Sssss !' },
  { name: 'le loup', w: 'loup', e: '🐺', cri: 'Ahouuu !' },
  { name: 'le singe', w: 'singe', e: '🐒', cri: 'Hou hou ha ha !' },
];

export const OBJECTS = [
  { name: 'la pomme', e: '🍎' },
  { name: 'la banane', e: '🍌' },
  { name: 'la voiture', e: '🚗' },
  { name: 'le ballon', e: '⚽' },
  { name: 'la chaussure', e: '👟' },
  { name: 'la lune', e: '🌙' },
  { name: 'le soleil', e: '☀️' },
  { name: 'la fleur', e: '🌸' },
  { name: 'la maison', e: '🏠' },
  { name: 'le bateau', e: '⛵' },
  { name: "l'avion", e: '✈️' },
  { name: 'le gâteau', e: '🎂' },
  { name: 'le livre', e: '📕' },
  { name: 'le camion', e: '🚚' },
  { name: 'la glace', e: '🍦' },
  { name: 'le train', e: '🚂' },
];

// Les 4 premières pour le niveau 1, les 6 premières pour le niveau 2, toutes ensuite.
export const COLORS = [
  { name: 'rouge', hex: '#e53935' },
  { name: 'bleu', hex: '#1e88e5' },
  { name: 'jaune', hex: '#fdd835' },
  { name: 'vert', hex: '#43a047' },
  { name: 'orange', hex: '#fb8c00' },
  { name: 'violet', hex: '#8e24aa' },
  { name: 'rose', hex: '#f06292' },
  { name: 'marron', hex: '#795548' },
  { name: 'noir', hex: '#263238' },
  { name: 'blanc', hex: '#ffffff' },
];

// w : le mot ; s : les syllabes ORALES telles que la synthèse vocale doit les dire.
// On écrit parfois un homophone (« tôt » pour « teau ») pour que la voix prononce bien.
export const SYLLABLE_WORDS = [
  { w: 'chat', e: '🐱', s: ['chat'] },
  { w: 'pain', e: '🍞', s: ['pain'] },
  { w: 'lit', e: '🛏️', s: ['lit'] },
  { w: 'roi', e: '🤴', s: ['roi'] },
  { w: 'bus', e: '🚌', s: ['bus'] },
  { w: 'nez', e: '👃', s: ['nez'] },
  { w: 'feu', e: '🔥', s: ['feu'] },
  { w: 'train', e: '🚆', s: ['train'] },
  { w: 'loup', e: '🐺', s: ['loup'] },
  { w: 'lait', e: '🥛', s: ['lait'] },

  { w: 'lapin', e: '🐰', s: ['la', 'pin'] },
  { w: 'cochon', e: '🐷', s: ['co', 'chon'] },
  { w: 'maison', e: '🏠', s: ['mai', 'son'] },
  { w: 'bateau', e: '⛵', s: ['ba', 'tôt'] },
  { w: 'gâteau', e: '🎂', s: ['gâ', 'tôt'] },
  { w: 'ballon', e: '🎈', s: ['ba', 'long'] },
  { w: 'mouton', e: '🐑', s: ['mou', 'thon'] },
  { w: 'poisson', e: '🐟', s: ['pois', 'son'] },
  { w: 'citron', e: '🍋', s: ['si', 'tronc'] },
  { w: 'robot', e: '🤖', s: ['rot', 'beau'] },
  { w: 'sapin', e: '🎄', s: ['sa', 'pin'] },
  { w: 'chapeau', e: '🎩', s: ['cha', 'pot'] },
  { w: 'vélo', e: '🚲', s: ['vé', 'lot'] },

  { w: 'papillon', e: '🦋', s: ['pas', 'pie', 'yon'] },
  { w: 'chocolat', e: '🍫', s: ['chaud', 'co', 'la'] },
  { w: 'escargot', e: '🐌', s: ['es', 'car', 'go'] },
  { w: 'ananas', e: '🍍', s: ['a', 'na', 'nasse'] },
  { w: 'dinosaure', e: '🦕', s: ['dit', 'nos', 'sort'] },
  { w: 'kangourou', e: '🦘', s: ['quand', 'goût', 'roue'] },
  { w: 'parapluie', e: '☂️', s: ['pas', 'ra', 'pluie'] },
  { w: 'éléphant', e: '🐘', s: ['é', 'lait', 'fan'] },
  { w: 'pantalon', e: '👖', s: ['pan', 'ta', 'long'] },

  { w: 'ordinateur', e: '💻', s: ['or', 'dit', 'na', 'teur'] },
  { w: 'hélicoptère', e: '🚁', s: ['é', 'lit', 'cop', 'terre'] },
  { w: 'télévision', e: '📺', s: ['thé', 'lait', 'vie', 'zion'] },
  { w: 'alligator', e: '🐊', s: ['a', 'lit', 'ga', 'tort'] },
];

// Mots regroupés par son initial (attaque).
export const INITIAL_SOUNDS = [
  { son: 'm', words: [['moto', '🏍️'], ['maison', '🏠'], ['mouton', '🐑'], ['main', '✋'], ['melon', '🍈'], ['montagne', '🏔️']] },
  { son: 'p', words: [['pomme', '🍎'], ['poisson', '🐟'], ['papillon', '🦋'], ['pain', '🍞'], ['pied', '🦶'], ['poule', '🐔'], ['pizza', '🍕']] },
  { son: 's', words: [['soleil', '☀️'], ['singe', '🐒'], ['sapin', '🎄'], ['serpent', '🐍'], ['souris', '🐭']] },
  { son: 'l', words: [['lapin', '🐰'], ['lune', '🌙'], ['lion', '🦁'], ['lit', '🛏️'], ['loup', '🐺'], ['livre', '📕'], ['lunettes', '👓']] },
  { son: 'b', words: [['ballon', '🎈'], ['bateau', '⛵'], ['banane', '🍌'], ['bus', '🚌'], ['bébé', '👶'], ['bougie', '🕯️']] },
  { son: 'ch', words: [['chat', '🐱'], ['chien', '🐶'], ['chapeau', '🎩'], ['chocolat', '🍫'], ['chaussure', '👟'], ['champignon', '🍄']] },
  { son: 'f', words: [['feu', '🔥'], ['fusée', '🚀'], ['fraise', '🍓'], ['fleur', '🌸'], ['fromage', '🧀'], ['fourchette', '🍴']] },
  { son: 'r', words: [['robot', '🤖'], ['roi', '🤴'], ['renard', '🦊'], ['radio', '📻'], ['requin', '🦈'], ['raisin', '🍇']] },
  { son: 'v', words: [['vache', '🐄'], ['voiture', '🚗'], ['vélo', '🚲'], ['valise', '🧳'], ['volcan', '🌋']] },
  { son: 't', words: [['tomate', '🍅'], ['tortue', '🐢'], ['train', '🚆'], ['tigre', '🐯'], ['téléphone', '📱'], ['tambour', '🥁']] },
].map(g => ({ son: g.son, words: g.words.map(([w, e]) => ({ w, e })) }));

export const COUNT_ITEMS = [
  { e: '🍎', pl: 'pommes' },
  { e: '⭐', pl: 'étoiles' },
  { e: '🎈', pl: 'ballons' },
  { e: '🐟', pl: 'poissons' },
  { e: '🌸', pl: 'fleurs' },
  { e: '🚗', pl: 'voitures' },
  { e: '🦆', pl: 'canards' },
  { e: '🍓', pl: 'fraises' },
  { e: '🐞', pl: 'coccinelles' },
  { e: '🧁', pl: 'gâteaux' },
  { e: '🐥', pl: 'poussins' },
];

export const STICKERS = [
  '🦄', '🐙', '🦖', '🦕', '🐳', '🐬', '🦋', '🐞', '🌈', '⭐', '🚀', '🛸',
  '🚂', '🚒', '🏰', '🎠', '🎡', '🎈', '🍦', '🍩', '🧁', '🍭', '🍓', '🍉',
  '🌻', '🌵', '🍄', '🐢', '🦒', '🦓', '🐼', '🐨', '🦁', '🐯', '🦊', '🐸',
  '🐧', '🦜', '🦩', '🐝', '🎸', '🥁', '🎺', '⚽', '🏀', '🎨', '🧸', '👑',
];

export const AVATARS = ['🦁', '🐯', '🐻', '🐼', '🐰', '🦊', '🐸', '🐵', '🦄', '🐱', '🐶', '🐨', '🐧', '🦖', '🐙', '🦋'];

export const GRADES = [
  ['TPS', 'Toute petite section'],
  ['PS', 'Petite section'],
  ['MS', 'Moyenne section'],
  ['GS', 'Grande section'],
  ['CP', 'CP'],
  ['TOUT', 'Mode test : toutes les activités'],
];

export const DEFAULT_DAILY_LIMIT = { TPS: 3, PS: 3, MS: 4, GS: 5, CP: 5, TOUT: 0 };

// ---------- Ajouts : formes, lettres, lecture, rimes, quantités ----------

const star = (() => {
  const pts = [];
  for (let i = 0; i < 10; i++) {
    const r = i % 2 ? 19 : 44;
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    pts.push(`${(50 + r * Math.cos(a)).toFixed(1)},${(53 + r * Math.sin(a)).toFixed(1)}`);
  }
  return `<polygon points="${pts.join(' ')}"/>`;
})();

// Dans l'ordre d'apprentissage : 3 formes au niveau 1, 5 au niveau 2, toutes au niveau 3.
export const SHAPES = [
  { name: 'le rond', svg: '<circle cx="50" cy="50" r="42"/>' },
  { name: 'le carré', svg: '<rect x="12" y="12" width="76" height="76" rx="3"/>' },
  { name: 'le triangle', svg: '<polygon points="50,8 93,88 7,88"/>' },
  { name: "l'étoile", svg: star },
  { name: 'le cœur', svg: '<path d="M50 90 C 12 62, 2 34, 26 18 C 38 10, 50 20, 50 30 C 50 20, 62 10, 74 18 C 98 34, 88 62, 50 90 Z"/>' },
  { name: 'le rectangle', svg: '<rect x="4" y="27" width="92" height="46" rx="3"/>' },
  { name: 'le losange', svg: '<polygon points="50,4 88,50 50,96 12,50"/>' },
  { name: "l'ovale", svg: '<ellipse cx="50" cy="50" rx="46" ry="29"/>' },
];

// Pour « Montre deux pommes », « une pomme »…
export const QTY_ITEMS = [
  { e: '🍎', s: 'pomme', pl: 'pommes', f: true },
  { e: '⭐', s: 'étoile', pl: 'étoiles', f: true },
  { e: '🎈', s: 'ballon', pl: 'ballons', f: false },
  { e: '🐟', s: 'poisson', pl: 'poissons', f: false },
  { e: '🌸', s: 'fleur', pl: 'fleurs', f: true },
  { e: '🚗', s: 'voiture', pl: 'voitures', f: true },
  { e: '🦆', s: 'canard', pl: 'canards', f: false },
  { e: '🍓', s: 'fraise', pl: 'fraises', f: true },
  { e: '🐥', s: 'poussin', pl: 'poussins', f: false },
];

// Nom des lettres tel que la voix doit le dire.
export const LETTER_NAMES = {
  a: 'a', b: 'bé', c: 'cé', d: 'dé', e: 'euh', f: 'effe', g: 'gé', h: 'hache', i: 'i', j: 'ji', k: 'ka', l: 'elle', m: 'aime',
  n: 'ène', o: 'o', p: 'pé', q: 'ku', r: 'erre', s: 'esse', t: 'té', u: 'u', v: 'vé', w: 'double vé', x: 'ixe', y: 'i grec', z: 'zède',
};

// Lettres qui se confondent facilement : on les propose ensemble.
export const CONFUSABLE = [['b', 'd', 'p', 'q'], ['m', 'n', 'u'], ['f', 't'], ['i', 'j', 'l'], ['a', 'o', 'e'], ['M', 'N', 'W'], ['E', 'F'], ['O', 'Q', 'C'], ['P', 'R', 'B']];

// Syllabes à lire. La voix dit `say` (homophone quand la syllabe seule est mal prononcée).
const SYL_SAY = {
  la: 'la', li: 'lit', lo: 'lot', lu: 'lu', lé: 'lait',
  ma: 'ma', mi: 'mi', mo: 'mot', mu: 'mu', mé: 'mé',
  pa: 'pas', pi: 'pie', po: 'pot', pu: 'pu', pé: 'pé',
  ta: 'ta', ti: 'ti', to: 'tôt', tu: 'tu', té: 'thé',
  ra: 'rat', ri: 'riz', ro: 'rot', ru: 'rue', ré: 'ré',
  sa: 'sa', si: 'si', so: 'seau', su: 'su', sé: 'sé',
  va: 'va', vi: 'vie', vo: 'veau', vu: 'vu', vé: 'vé',
  fa: 'fa', fi: 'fi', fo: 'faux', fu: 'fut', fé: 'fée',
  na: 'na', ni: 'nid', no: 'nos', nu: 'nu', né: 'nez',
};
export const SYLLABLES = Object.entries(SYL_SAY).map(([w, say]) => ({ w, say, c: w[0], v: w.slice(1) }));

// Mots à lire, du plus simple au plus difficile.
export const READ_WORDS = [
  // niveau 2 : uniquement des syllabes simples (consonne + voyelle)
  [['moto', '🏍️'], ['vélo', '🚲'], ['lit', '🛏️'], ['lune', '🌙'], ['tomate', '🍅'], ['salade', '🥗'], ['lama', '🦙'],
   ['kiwi', '🥝'], ['robe', '👗'], ['radio', '📻'], ['bébé', '👶'], ['café', '☕'], ['tulipe', '🌷'], ['rat', '🐀'], ['bol', '🥣']],
  // niveau 3 : sons ou, on, an, in, ch, oi, ai, eu, au, eau
  [['chat', '🐱'], ['poule', '🐔'], ['loup', '🐺'], ['mouton', '🐑'], ['lapin', '🐰'], ['ballon', '🎈'], ['roi', '🤴'],
   ['maison', '🏠'], ['chien', '🐶'], ['poisson', '🐟'], ['gant', '🧤'], ['dent', '🦷'], ['feu', '🔥'], ['fleur', '🌸'],
   ['cadeau', '🎁'], ['bateau', '⛵'], ['train', '🚆'], ['poire', '🍐'], ['chapeau', '🎩'], ['banane', '🍌'], ['cochon', '🐷']],
  // niveau 4 : mots longs
  [['chocolat', '🍫'], ['papillon', '🦋'], ['escargot', '🐌'], ['dinosaure', '🦕'], ['girafe', '🦒'], ['crocodile', '🐊'],
   ['tortue', '🐢'], ['citrouille', '🎃'], ['parapluie', '☂️'], ['ordinateur', '💻'], ['champignon', '🍄'], ['fourchette', '🍴']],
].map(list => list.map(([w, e]) => ({ w, e })));

// Mots regroupés par rime (son final).
export const RHYMES = [
  { son: 'o', words: [['chapeau', '🎩'], ['bateau', '⛵'], ['vélo', '🚲'], ['moto', '🏍️'], ['gâteau', '🎂'], ['piano', '🎹'], ['cadeau', '🎁']] },
  { son: 'on', words: [['ballon', '🎈'], ['mouton', '🐑'], ['poisson', '🐟'], ['cochon', '🐷'], ['avion', '✈️'], ['camion', '🚚'], ['citron', '🍋']] },
  { son: 'in', words: [['lapin', '🐰'], ['sapin', '🎄'], ['pain', '🍞'], ['train', '🚆'], ['main', '✋'], ['raisin', '🍇'], ['requin', '🦈']] },
  { son: 'é', words: [['bébé', '👶'], ['nez', '👃'], ['pied', '🦶'], ['fusée', '🚀'], ['café', '☕'], ['épée', '🗡️']] },
  { son: 'ou', words: [['loup', '🐺'], ['hibou', '🦉'], ['kangourou', '🦘']] },
  { son: 'i', words: [['lit', '🛏️'], ['souris', '🐭'], ['kiwi', '🥝'], ['ski', '🎿'], ['riz', '🍚'], ['parapluie', '☂️']] },
  { son: 'a', words: [['chat', '🐱'], ['chocolat', '🍫'], ['pizza', '🍕'], ['panda', '🐼'], ['lama', '🦙']] },
  { son: 'an', words: [['éléphant', '🐘'], ['serpent', '🐍'], ['dent', '🦷'], ['gant', '🧤'], ['volcan', '🌋']] },
  { son: 'eur', words: [['fleur', '🌸'], ['ordinateur', '💻'], ['cœur', '❤️'], ['tracteur', '🚜']] },
].map(g => ({ son: g.son, words: g.words.map(([w, e]) => ({ w, e })) }));

export const PATTERN_ITEMS = ['🔴', '🔵', '🟡', '🟢', '⭐', '🍎', '🐱', '🌸', '🚗', '🐟'];
