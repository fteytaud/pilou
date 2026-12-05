import { QTY_ITEMS } from '../data.js';
import { el, pick, randInt, sample, qty } from '../ui.js';

function options(N, max) {
  const near = [N - 2, N - 1, N + 1, N + 2].filter(x => x >= 0 && x <= max);
  return [N, ...sample(near, 2)].sort((a, b) => a - b);
}

const group = (n, item) => el('div', { class: 'group' }, Array.from({ length: n }, () => el('span', {}, item.e)));

export default {
  id: 'additions',
  title: 'Additions',
  emoji: '➕',
  color: '#ef6c00',
  grades: ['GS', 'CP'],
  maxLevel: 4,
  questions: 5,
  startLevel: g => ({ GS: 1, CP: 2 }[g] ?? 1),

  play(ctx) {
    let N;
    let q;
    if (ctx.level <= 2) {
      // Deux groupes d'objets à réunir.
      const max = ctx.level === 1 ? 5 : 10;
      const a = randInt(1, max - 1);
      const b = randInt(1, max - a);
      N = a + b;
      const item = pick(QTY_ITEMS);
      q = `${qty(a, item)}, et encore ${qty(b, item)}. Combien en tout ?`;
      ctx.stage.append(el('div', { class: 'sum' }, group(a, item), el('span', { class: 'op' }, '+'), group(b, item)));
    } else if (ctx.level === 3) {
      // Calcul écrit sans images.
      const a = randInt(1, 9);
      const b = randInt(1, 10 - a);
      N = a + b;
      q = `Combien font ${a} plus ${b} ?`;
      ctx.stage.append(el('div', { class: 'equation' }, `${a} + ${b} = ?`));
    } else {
      // Compléments à 10 avec une boîte de 10.
      const filled = randInt(1, 9);
      N = 10 - filled;
      q = `Il y a ${filled} jetons. Combien en manque-t-il pour faire 10 ?`;
      ctx.stage.append(el('div', { class: 'tenframe' },
        Array.from({ length: 10 }, (_, i) => el('span', { class: i < filled ? 'on' : '' }))));
    }
    ctx.setReplay(() => ctx.say(q));
    ctx.say(q);
    return ctx.choice({
      items: options(N, 10),
      cardClass: 'num',
      render: x => String(x),
      isCorrect: x => x === N,
      onGood: () => ctx.praise(`Oui, ${N} !`),
      onWrong: () => ctx.retry('Essaie encore ! Tu peux compter sur tes doigts.'),
    });
  },
};
