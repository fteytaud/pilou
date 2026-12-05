import { ANIMALS, OBJECTS } from '../data.js';
import { sample, pick } from '../ui.js';

const cap = s => s[0].toUpperCase() + s.slice(1);

export default {
  id: 'ouest',
  title: 'Où est… ?',
  emoji: '🔎',
  color: '#26a69a',
  grades: ['TPS', 'PS'],
  maxLevel: 3,
  questions: 5,

  play(ctx) {
    const pool = ctx.level === 1 ? ANIMALS : [...ANIMALS, ...OBJECTS];
    const items = sample(pool, [2, 3, 4][ctx.level - 1]);
    const target = pick(items);
    const ask = () => ctx.say(`Où est ${target.name} ?`);
    ctx.setReplay(ask);
    ask();
    return ctx.choice({
      items,
      cols: items.length === 4 ? 2 : items.length,
      render: x => x.e,
      isCorrect: x => x === target,
      onGood: () => ctx.praise(`${cap(target.name)} !`, target.cri),
      onWrong: x => ctx.retry(`Ça, c'est ${x.name}.`, `Où est ${target.name} ?`),
    });
  },
};
