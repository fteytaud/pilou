import { ANIMALS, OBJECTS } from '../data.js';
import { el, sample, pick, deArt } from '../ui.js';

export default {
  id: 'ombres',
  title: 'Les ombres',
  emoji: '👤',
  color: '#546e7a',
  grades: ['TPS', 'PS', 'MS'],
  maxLevel: 3,
  questions: 5,
  startLevel: g => ({ MS: 2 }[g] ?? 1),

  play(ctx) {
    const items = sample([...ANIMALS, ...OBJECTS], [2, 3, 4][ctx.level - 1]);
    const target = pick(items);
    const ask = () => ctx.say(`Trouve l'ombre ${deArt(target.name)} !`);
    ctx.setReplay(ask);
    ask();
    ctx.stage.append(el('button', { class: 'card model-card', onClick: ask }, target.e));
    return ctx.choice({
      items,
      cols: items.length === 4 ? 2 : items.length,
      render: x => el('span', { class: 'silhouette' }, x.e),
      isCorrect: x => x === target,
      onGood: () => ctx.praise(`C'est l'ombre ${deArt(target.name)} !`),
    });
  },
};
