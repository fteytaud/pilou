import { COLORS } from '../data.js';
import { el, sample, pick } from '../ui.js';

export default {
  id: 'couleurs',
  title: 'Les couleurs',
  emoji: '🎨',
  color: '#ef5350',
  grades: ['TPS', 'PS', 'MS'],
  maxLevel: 3,
  questions: 5,
  startLevel: g => ({ TPS: 1, PS: 1, MS: 2 }[g] ?? 1),

  play(ctx) {
    const pool = COLORS.slice(0, [4, 6, COLORS.length][ctx.level - 1]);
    const items = sample(pool, [2, 3, 4][ctx.level - 1]);
    const target = pick(items);
    const ask = () => ctx.say(`Touche le ${target.name} !`);
    ctx.setReplay(ask);
    ask();
    return ctx.choice({
      items,
      cols: items.length === 4 ? 2 : items.length,
      render: c => el('span', { class: 'blob', style: { background: c.hex } }),
      isCorrect: c => c === target,
      onGood: () => ctx.praise(`C'est le ${target.name} !`),
      onWrong: c => ctx.retry(`Non, ça c'est le ${c.name}.`, `Touche le ${target.name} !`),
    });
  },
};
