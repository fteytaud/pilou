import { PATTERN_ITEMS } from '../data.js';
import { el, pick, sample, randInt, shuffle } from '../ui.js';

const PATTERNS = [['AB'], ['AAB', 'ABB'], ['ABC'], ['AABB', 'ABCC', 'AABC'], ['ABAC', 'ABCB', 'ABCD'], ['ABC', 'AABB', 'ABAC', 'ABCD']];

export default {
  id: 'suites',
  title: 'Les suites',
  emoji: '🔴',
  color: '#8d6e63',
  grades: ['MS', 'GS', 'CP'],
  maxLevel: 6,
  questions: 5,
  startLevel: g => ({ MS: 1, GS: 2, CP: 3 }[g] ?? 1),

  play(ctx) {
    const pattern = pick(PATTERNS[ctx.level - 1]);
    const letters = [...new Set(pattern)];
    const symbols = sample(PATTERN_ITEMS, letters.length + 1);
    const of = l => symbols[letters.indexOf(l)];
    const shown = randInt(pattern.length * 2, pattern.length * 3 - 1);
    const seq = Array.from({ length: shown + 1 }, (_, i) => of(pattern[i % pattern.length]));
    // Niveau 6 : le symbole caché est au milieu de la suite, et non à la fin.
    const middle = ctx.level === 6;
    const hole = middle ? randInt(pattern.length, shown - 1) : shown;
    const answer = seq[hole];
    // Les symboles du motif, plus un intrus à partir du niveau 2.
    const items = shuffle(ctx.level === 1 ? symbols.slice(0, letters.length) : symbols);

    const slot = el('span', { class: 'slot-q' }, '?');
    ctx.stage.append(el('div', { class: 'sequence' }, seq.map((s, i) => (i === hole ? slot : el('span', {}, s)))));
    const q = middle ? "Qu'est-ce qui est caché ?" : "Qu'est-ce qui vient après ?";
    ctx.setReplay(() => ctx.say(q));
    ctx.say(q);
    return ctx.choice({
      items,
      cols: items.length,
      render: s => s,
      isCorrect: s => s === answer,
      onGood: () => { slot.textContent = answer; slot.classList.add('filled'); return ctx.praise(); },
      onWrong: () => ctx.retry('Regarde bien comment ça se répète.'),
    });
  },
};
