// Les mots jumeaux : trouver le mot qui commence ou qui finit par la même SYLLABE
// (moto / mobilier, bateau / manteau). « Le premier son » et « Les rimes » portent, eux, sur un seul son.
import { FIRST_SYLLABLES, LAST_SYLLABLES } from '../data.js';
import { soundMatch } from './sound-match.js';

const START = {
  groups: FIRST_SYLLABLES,
  question: m => `Quelle image commence comme ${m.w} ?`,
  good: (m, a, g) => `${m.w}, ${a.w} : ça commence pareil, par ${g.say} !`,
  wrong: (m, x, g) => `Non : ${x.w} ne commence pas comme ${m.w}. Écoute le début : ${g.say}, ${m.w}.`,
};

const END = {
  groups: LAST_SYLLABLES,
  question: m => `Quelle image finit comme ${m.w} ?`,
  good: (m, a, g) => `${m.w}, ${a.w} : ça finit pareil, par ${g.say} !`,
  wrong: (m, x, g) => `Non : ${x.w} ne finit pas comme ${m.w}. Écoute la fin : ${m.w}, ${g.say}.`,
};

export default soundMatch({
  id: 'mots-jumeaux',
  title: 'Les mots jumeaux',
  emoji: '👯',
  color: '#00897b',
  grades: ['GS', 'CP'],
  // Niveau 1 : le début. 2 : la fin. 3 : l'un ou l'autre, avec 4 images. 4 : pareil, avec 6 images.
  round: level => ({
    ...(level === 1 || (level >= 3 && Math.random() < 0.5) ? START : END),
    n: [3, 3, 4, 6][level - 1],
  }),
});
