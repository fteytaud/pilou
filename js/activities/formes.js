import { SHAPES, COLORS } from '../data.js';
import { el, sample, pick } from '../ui.js';

export default {
  id: 'formes',
  title: 'Les formes',
  emoji: '🔺',
  color: '#ab47bc',
  grades: ['TPS', 'PS', 'MS'],
  maxLevel: 3,
  questions: 5,
  startLevel: g => ({ MS: 2 }[g] ?? 1),

  play(ctx) {
    const pool = SHAPES.slice(0, [3, 5, SHAPES.length][ctx.level - 1]);
    const items = sample(pool, [2, 3, 4][ctx.level - 1]);
    const target = pick(items);
    // Couleurs différentes pour que l'enfant regarde la forme, pas la couleur.
    const colors = sample(COLORS.filter(c => c.name !== 'blanc'), items.length);
    const ask = () => ctx.say(`Touche ${target.name} !`);
    ctx.setReplay(ask);
    ask();
    return ctx.choice({
      items,
      cols: items.length === 4 ? 2 : items.length,
      render: s => el('span', {
        class: 'shape',
        html: `<svg viewBox="0 0 100 100" fill="${colors[items.indexOf(s)].hex}">${s.svg}</svg>`,
      }),
      isCorrect: s => s === target,
      onGood: () => ctx.praise(`C'est ${target.name} !`),
      onWrong: s => ctx.retry(`Non, ça c'est ${s.name}.`, `Touche ${target.name} !`),
    });
  },
};
