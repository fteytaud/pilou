import { INITIAL_SOUNDS } from '../data.js';
import { soundMatch } from './sound-match.js';

export default soundMatch({
  id: 'son-initial',
  title: 'Le premier son',
  emoji: '👂',
  color: '#29b6f6',
  grades: ['GS', 'CP'],
  groups: INITIAL_SOUNDS,
  question: m => `Quelle image commence comme ${m.w} ?`,
  good: (m, a) => `${m.w}, ${a.w} : ça commence pareil !`,
  wrong: (m, x) => `Non : ${x.w} ne commence pas comme ${m.w}.`,
});
