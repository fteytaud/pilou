import { RHYMES } from '../data.js';
import { soundMatch } from './sound-match.js';

export default soundMatch({
  id: 'rimes',
  title: 'Les rimes',
  emoji: '🎵',
  color: '#5c6bc0',
  grades: ['GS', 'CP'],
  groups: RHYMES,
  question: m => `Quelle image finit comme ${m.w} ?`,
  good: (m, a) => `${m.w}, ${a.w} : ça rime !`,
  wrong: (m, x) => `Non : ${x.w} ne finit pas comme ${m.w}.`,
});
