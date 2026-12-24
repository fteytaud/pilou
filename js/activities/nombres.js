import { randInt, shuffle } from '../ui.js';

const RANGES = [[1, 5], [1, 10], [1, 15], [1, 20], [1, 30], [20, 60], [50, 100]];

function distractors(N, max, count) {
  const set = new Set();
  // Inversion des chiffres (12 / 21) : la confusion la plus fréquente.
  if (N >= 10 && N % 10 !== 0) {
    const swapped = (N % 10) * 10 + Math.floor(N / 10);
    if (swapped !== N && swapped <= Math.max(max, 31)) set.add(swapped);
  }
  const near = shuffle([N - 1, N + 1, N - 2, N + 2, N + 10, N - 10].filter(x => x >= 0 && x <= max && x !== N));
  for (const x of near) set.add(x);
  return [...set].slice(0, count);
}

export default {
  id: 'nombres',
  title: 'Les nombres',
  emoji: '🔢',
  color: '#ec407a',
  grades: ['GS', 'CP'],
  maxLevel: 7,
  questions: 5,
  startLevel: g => ({ GS: 2, CP: 3 }[g] ?? 1),

  play(ctx) {
    const [a, b] = RANGES[ctx.level - 1];
    const N = randInt(a, b);
    const n = ctx.level <= 2 ? 3 : 4;
    const items = shuffle([N, ...distractors(N, b, n - 1)]);
    const ask = () => ctx.say(`Montre le nombre ${N} !`);
    ctx.setReplay(ask);
    ask();
    return ctx.choice({
      items,
      cols: items.length === 4 ? 2 : items.length,
      cardClass: 'num',
      render: x => String(x),
      isCorrect: x => x === N,
      onGood: () => ctx.praise(`C'est ${N} !`),
      onWrong: x => ctx.retry(`Non, ça c'est ${x}.`, `Montre le nombre ${N} !`),
    });
  },
};
