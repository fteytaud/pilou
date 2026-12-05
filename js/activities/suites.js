import { PATTERN_ITEMS } from '../data.js';
import { el, pick, sample, randInt, shuffle } from '../ui.js';

const PATTERNS = [['AB'], ['AAB', 'ABB'], ['ABC'], ['AABB', 'ABCC', 'AABC']];

export default {
  id: 'suites',
  title: 'Les suites',
  emoji: '🔴',
  color: '#8d6e63',
  grades: ['MS', 'GS', 'CP'],
  maxLevel: 4,
  questions: 5,
  startLevel: g => ({ MS: 1, GS: 2, CP: 3 }[g] ?? 1),

  play(ctx) {
    const pattern = pick(PATTERNS[ctx.level - 1]);
    const letters = [...new Set(pattern)];
    const symbols = sample(PATTERN_ITEMS, letters.length + 1);
    const of = l => symbols[letters.indexOf(l)];
    const shown = randInt(pattern.length * 2, pattern.length * 3 - 1);
    const seq = Array.from({ length: shown + 1 }, (_, i) => of(pattern[i % pattern.length]));
    const answer = seq[shown];
    // Les symboles du motif, plus un intrus à partir du niveau 2.
    const items = shuffle(ctx.level === 1 ? symbols.slice(0, letters.length) : symbols);

    const slot = el('span', { class: 'slot-q' }, '?');
    ctx.stage.append(el('div', { class: 'sequence' }, seq.slice(0, shown).map(s => el('span', {}, s)), slot));
    const q = "Qu'est-ce qui vient après ?";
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
