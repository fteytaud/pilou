import { LETTER_NAMES, CONFUSABLE } from '../data.js';
import { el, pick, sample, shuffle } from '../ui.js';

const LOWER = Object.keys(LETTER_NAMES);
const UPPER = LOWER.map(l => l.toUpperCase());

/** Choisit des intrus, en privilégiant les lettres qui se ressemblent. */
function choicesFor(target, alphabet, n) {
  const similar = (CONFUSABLE.find(g => g.includes(target)) ?? []).filter(l => l !== target);
  const rest = alphabet.filter(l => l !== target && !similar.includes(l));
  return shuffle([target, ...[...shuffle(similar), ...sample(rest, n)].slice(0, n - 1)]);
}

export default {
  id: 'lettres',
  title: 'Les lettres',
  emoji: '🔤',
  color: '#d81b60',
  grades: ['MS', 'GS', 'CP'],
  maxLevel: 5,
  questions: 5,
  // En GS on démarre aux minuscules : les majuscules sont acquises en MS.
  startLevel: g => ({ MS: 1, GS: 2, CP: 2 }[g] ?? 1),

  play(ctx) {
    const lvl = ctx.level;
    const name = l => LETTER_NAMES[l.toLowerCase()];
    let target;
    let items;
    let q;
    if (lvl === 1) {
      target = pick(UPPER);
      items = choicesFor(target, UPPER, 3);
      q = `Trouve la lettre ${name(target)} !`;
    } else if (lvl === 2) {
      target = pick(LOWER);
      items = choicesFor(target, LOWER, 4);
      q = `Trouve la lettre ${name(target)} !`;
    } else if (lvl === 4) {
      // Reconnaître les lettres en écriture cursive.
      target = pick(LOWER);
      items = choicesFor(target, LOWER, 4);
      q = `Trouve la lettre ${name(target)} en écriture attachée !`;
    } else if (lvl === 5) {
      // Associer script et cursive.
      target = pick(LOWER);
      items = choicesFor(target, LOWER, 4);
      q = `Voici la lettre ${name(target)}. Trouve-la en écriture attachée !`;
      ctx.stage.append(el('button', { class: 'card model-card letter', onClick: () => ctx.say(q) }, target));
    } else {
      // Associer majuscule et minuscule.
      target = pick(LOWER);
      items = choicesFor(target, LOWER, 4);
      q = `Voici la lettre ${name(target)} en majuscule. Trouve-la en minuscule !`;
      ctx.stage.append(el('button', { class: 'card model-card letter', onClick: () => ctx.say(q) }, target.toUpperCase()));
    }
    ctx.setReplay(() => ctx.say(q));
    ctx.say(q);
    return ctx.choice({
      items,
      cols: items.length === 4 ? 2 : items.length,
      cardClass: lvl >= 4 ? 'letter cursive' : 'letter',
      render: l => l,
      isCorrect: l => l === target,
      onGood: () => ctx.praise(`C'est la lettre ${name(target)} !`),
      onWrong: l => ctx.retry(`Non, ça c'est la lettre ${name(l)}.`),
    });
  },
};
