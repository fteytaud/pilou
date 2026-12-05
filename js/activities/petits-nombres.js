import { QTY_ITEMS } from '../data.js';
import { el, pick, sample, qty } from '../ui.js';

const POOLS = [[1, 2, 3], [1, 2, 3], [1, 2, 3, 4, 5]];

export default {
  id: 'petits-nombres',
  title: 'Un, deux, trois',
  emoji: '🖐️',
  color: '#26c6da',
  grades: ['TPS', 'PS'],
  maxLevel: 3,
  questions: 5,

  play(ctx) {
    const item = pick(QTY_ITEMS);
    const items = sample(POOLS[ctx.level - 1], ctx.level === 1 ? 2 : 3).sort((a, b) => a - b);
    const N = pick(items);
    const q = `Montre ${qty(N, item)} !`;
    ctx.setReplay(() => ctx.say(q));
    ctx.say(q);
    return ctx.choice({
      items,
      cardClass: 'qty',
      render: n => Array.from({ length: n }, () => el('span', {}, item.e)),
      isCorrect: n => n === N,
      onGood: () => ctx.praise(`Oui, ${qty(N, item)} !`),
      onWrong: n => ctx.retry(`Ça, c'est ${qty(n, item)}.`, q),
    });
  },
};
