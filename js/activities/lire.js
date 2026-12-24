import { SYLLABLES, READ_WORDS, LOOKALIKES, PHRASES } from '../data.js';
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

/** Niveau 6 : l'image est donnée, trouver le mot écrit parmi des mots qui se ressemblent. */
function lookalikeQuestion(ctx) {
  const { e, w, others } = pick(LOOKALIKES);
  const q = "Regarde l'image, et trouve le mot !";
  ctx.stage.append(el('button', { class: 'card model-card', onClick: () => ctx.say(w) }, e));
  ctx.setReplay(() => ctx.say(q));
  ctx.say(q);
  return ctx.choice({
    items: shuffle([w, ...others]),
    cardClass: 'word-card',
    render: x => x,
    isCorrect: x => x === w,
    onGood: () => ctx.praise(`C'est écrit : ${w} !`),
    onWrong: x => ctx.retry(`Non, là c'est écrit : ${x}.`, `Cherche : ${w}.`),
  });
}

/** Niveau 7 : lire une phrase. Les 4 images mélangent 2 animaux et 2 objets : il faut tout lire. */
function phraseQuestion(ctx) {
  const who = sample(PHRASES.who, 2);
  const [verb, objects] = pick(PHRASES.what);
  const what = sample(objects, 2);
  const all = who.flatMap(a => what.map(b => ({ text: `${a[0]} ${verb} ${b[0]}.`, e: a[1] + b[1] })));
  const target = pick(all);
  const q = 'Lis la phrase et touche la bonne image !';
  ctx.stage.append(el('div', { class: 'word sentence' }, target.text));
  ctx.setReplay(() => ctx.say(q));
  ctx.say(q);
  return ctx.choice({
    items: shuffle(all),
    cols: 2,
    cardClass: 'duo',
    render: x => x.e,
    isCorrect: x => x === target,
    onGood: () => ctx.praise(target.text),
    onWrong: x => ctx.retry(`Non, ça c'est : ${x.text}`, 'Relis bien la phrase.'),
  });
}

export default {
  id: 'lire',
  title: 'Lire',
  emoji: '📖',
  color: '#00897b',
  grades: ['GS', 'CP'],
  maxLevel: 7,
  questions: 5,
  startLevel: g => ({ GS: 1, CP: 2 }[g] ?? 1),
  play(ctx) {
    if (ctx.level === 1) return syllableQuestion(ctx);
    if (ctx.level === 6) return lookalikeQuestion(ctx);
    return ctx.level === 7 ? phraseQuestion(ctx) : wordQuestion(ctx);
  },
};
