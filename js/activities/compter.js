import { COUNT_ITEMS } from '../data.js';
import { el, pick, randInt, sample, de, animate } from '../ui.js';

const RANGES = [[1, 5], [1, 10], [5, 15], [10, 20]];

export default {
  id: 'compter',
  title: 'Compter',
  emoji: '🍎',
  color: '#66bb6a',
  grades: ['MS', 'GS', 'CP'],
  maxLevel: 4,
  questions: 5,
  startLevel: g => ({ MS: 1, GS: 2, CP: 3 }[g] ?? 1),

  play(ctx) {
    const [a, b] = RANGES[ctx.level - 1];
    const N = randInt(a, b);
    const thing = pick(COUNT_ITEMS);
    const near = [N - 2, N - 1, N + 1, N + 2].filter(x => x >= 1 && x <= 20);
    const options = [N, ...sample(near, 2)].sort((x, y) => x - y);
    let counted = 0;

    // Toucher un objet le « coche » et dit le nombre atteint : on apprend à pointer en comptant.
    const field = el('div', { class: 'field' }, Array.from({ length: N }, () => {
      const it = el('button', {
        class: 'thing',
        onClick: () => {
          if (it.dataset.n) return;
          counted++;
          it.dataset.n = counted;
          animate(it, 'boing');
          ctx.say(String(counted));
        },
      }, thing.e);
      return it;
    }));

    const ask = () => ctx.say(`Combien y a-t-il ${de(thing.pl)} ?`);
    ctx.setReplay(ask);
    ask();
    ctx.stage.append(field);
    return ctx.choice({
      items: options,
      cardClass: 'num',
      render: x => String(x),
      isCorrect: x => x === N,
      onGood: () => ctx.praise(`Il y a ${N} ${thing.pl}.`),
      onWrong: () => ctx.retry('Essaie encore ! Touche chaque objet pour compter.'),
    });
  },
};
