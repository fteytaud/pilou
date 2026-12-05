import { SYLLABLES, READ_WORDS } from '../data.js';
import { el, pick, sample, shuffle } from '../ui.js';

function syllableQuestion(ctx) {
  const target = pick(SYLLABLES);
  // Intrus : même consonne ou même voyelle, pour obliger à bien lire les deux lettres.
  const sameC = SYLLABLES.filter(s => s.c === target.c && s !== target);
  const sameV = SYLLABLES.filter(s => s.v === target.v && s !== target);
  const items = shuffle([target, pick(sameC), pick(sameV)]);
  const q = `Où est écrit : ${target.say} ?`;
  ctx.setReplay(() => ctx.say(q));
  ctx.say(q);
  return ctx.choice({
    items,
    cardClass: 'letter',
    render: s => s.w,
    isCorrect: s => s === target,
    onGood: () => ctx.praise(),
    onWrong: s => ctx.retry(`Non, là c'est écrit : ${s.say}.`, q),
  });
}

function wordQuestion(ctx) {
  // Niveau 5 : les mots des niveaux 3 et 4, écrits en cursive.
  const cursive = ctx.level === 5;
  const words = cursive ? [...READ_WORDS[1], ...READ_WORDS[2]] : READ_WORDS[ctx.level - 2];
  const [target, ...others] = sample(words, 3);
  const items = shuffle([target, ...others]);
  const q = 'Lis le mot et touche la bonne image !';
  ctx.stage.append(el('div', { class: cursive ? 'word cursive' : 'word' }, target.w));
  ctx.setReplay(() => ctx.say(q));
  ctx.say(q);
  return ctx.choice({
    items,
    render: x => x.e,
    isCorrect: x => x === target,
    onGood: () => ctx.praise(`C'est écrit : ${target.w} !`),
    onWrong: x => ctx.retry(`Non, ça c'est : ${x.w}. Relis bien le mot.`),
  });
}

export default {
  id: 'lire',
  title: 'Lire',
  emoji: '📖',
  color: '#00897b',
  grades: ['GS', 'CP'],
  maxLevel: 5,
  questions: 5,
  startLevel: g => ({ GS: 1, CP: 2 }[g] ?? 1),
  play: ctx => (ctx.level === 1 ? syllableQuestion(ctx) : wordQuestion(ctx)),
};
