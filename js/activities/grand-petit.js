import { ANIMALS } from '../data.js';
import { el, pick, shuffle } from '../ui.js';

const SIZES = [[1, 0.45], [1, 0.7, 0.4], [1, 0.82, 0.64, 0.46]];
// Uniquement les noms dont on entend le genre : « le plus grand chien », « la plus petite vache ».
const POOL = ANIMALS.filter(a => /^(le|la) /.test(a.name));

export default {
  id: 'grand-petit',
  title: 'Grand ou petit ?',
  emoji: '🐘',
  color: '#ffa726',
  grades: ['TPS', 'PS', 'MS'],
  maxLevel: 3,
  questions: 5,

  play(ctx) {
    const animal = pick(POOL);
    const want = pick(['grand', 'petit']);
    const fem = animal.name.startsWith('la ');
    const art = fem ? 'la' : 'le';
    const adj = fem ? `${want}e` : want;
    const sizes = SIZES[ctx.level - 1];
    const target = want === 'grand' ? Math.max(...sizes) : Math.min(...sizes);
    const items = shuffle(sizes);
    const q = `Touche ${art} plus ${adj} ${animal.w} !`;
    ctx.setReplay(() => ctx.say(q));
    ctx.say(q);
    return ctx.choice({
      items,
      cols: items.length === 4 ? 2 : items.length,
      render: s => el('span', { class: 'sized', style: { transform: `scale(${s})` } }, animal.e),
      isCorrect: s => s === target,
      onGood: () => ctx.praise(`C'est ${art} plus ${adj} !`),
      onWrong: () => ctx.retry('Regarde bien !', q),
    });
  },
};
