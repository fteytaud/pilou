// Le son des lettres : à ne pas confondre avec leur nom (« esse » fait « sss »).
// Le son est toujours dit à part, pour que le parent puisse l'enregistrer, et accompagné
// d'un mot repère : si la voix de synthèse le dit mal, le mot suffit pour répondre.
import { LETTER_SOUNDS, LETTER_NAMES } from '../data.js';
import { de, el, pick, sample, shuffle, sleep } from '../ui.js';

const ALL = Object.keys(LETTER_SOUNDS);
const LEVELS = [
  { pool: ['a', 'i', 'o', 'u', 's', 'f', 'm', 'r', 'l'], n: 3 }, // sons qui se tiennent, bien distincts
  { pool: ALL.filter(l => !'bdpt'.includes(l)), n: 4 },           // avec v, z, j, n, e
  { pool: ALL.filter(l => l !== 'e'), n: 4 },                     // le mot seul : quelle première lettre ?
  { pool: ALL.filter(l => l !== 'e'), n: 3 },                     // la lettre seule : quelle image ?
];
// Lettres proches à l'oreille ou à l'œil, proposées en priorité.
const NEAR = {
  a: 'oe', e: 'ou', i: 'jl', o: 'a', u: 'n', s: 'f', f: 'vt', v: 'f', z: 'v', m: 'n', n: 'mu', r: 'n', l: 'i', j: 'i',
  b: 'dp', d: 'bt', p: 'bd', t: 'df',
};
// Jamais ensemble : le s peut aussi faire « zzz », et « renard » contient r, n et a.
const NEVER = { z: 's', e: 'rna' };

const name = l => LETTER_NAMES[l];
const sound = l => LETTER_SOUNDS[l].son;

function letterChoices(target, { pool, n }) {
  const ok = pool.filter(l => l !== target && !NEVER[target]?.includes(l));
  const near = shuffle(ok.filter(l => NEAR[target].includes(l)));
  const rest = shuffle(ok.filter(l => !near.includes(l)));
  return shuffle([target, ...[...near, ...rest].slice(0, n - 1)]);
}

/** Niveaux 1 à 3 : trouver la lettre à partir du son (et d'un mot), ou du mot seul. */
function findLetter(ctx, L) {
  const target = pick(L.pool);
  const word = pick(LETTER_SOUNDS[target].words);
  const like = target === 'e' ? `comme dans ${word.w} ?` : `comme au début ${de(word.w)} ?`;
  const ask = () => (ctx.level === 3
    ? ctx.say(`Quelle lettre entends-tu au début ${de(word.w)} ?`)
    : ctx.sayAll(['Quelle lettre fait le son', sound(target), like]));
  ctx.stage.append(el('div', { class: 'model' },
    el('button', { class: 'card model-card', onClick: () => (ctx.level === 3 ? ctx.say(word.w) : ctx.sayAll([sound(target), word.w])) }, word.e),
    el('span', { class: 'model-ear' }, '👂')));
  ctx.setReplay(ask);
  ask();
  const items = letterChoices(target, L);
  return ctx.choice({
    items,
    cols: items.length,
    cardClass: 'letter',
    render: l => l,
    isCorrect: l => l === target,
    onGood: () => ctx.praise(`La lettre ${name(target)} fait`, sound(target), `comme ${word.w} !`),
    onWrong: l => ctx.retry(`Ça, c'est la lettre ${name(l)}. Elle fait`, sound(l), 'Écoute bien :', sound(target), word.w),
  });
}

/** Niveau 4 : la lettre est écrite, trouver l'image qui commence par son son. */
function findImage(ctx, L) {
  const target = pick(L.pool);
  const others = sample(L.pool.filter(l => l !== target && !NEVER[target]?.includes(l) && !NEVER[l]?.includes(target)), L.n - 1);
  const items = shuffle([target, ...others].map(l => ({ l, ...pick(LETTER_SOUNDS[l].words) })));
  let buttons = [];
  let asking = 0; // toute réponse interrompt l'énumération des images
  const ask = async () => {
    const my = ++asking;
    buttons.forEach(b => b.classList.remove('focus'));
    await ctx.say('Regarde cette lettre. Quelle image commence par le son de cette lettre ?');
    for (let i = 0; i < items.length; i++) {
      if (!ctx.alive || my !== asking) return;
      buttons[i].classList.add('focus');
      await ctx.say(items[i].w);
      buttons[i].classList.remove('focus');
      await sleep(150);
    }
  };
  ctx.stage.append(el('button', { class: 'card model-card letter', onClick: ask }, target));
  ctx.setReplay(ask);
  return ctx.choice({
    items,
    render: x => x.e,
    isCorrect: x => x.l === target,
    onReady: b => { buttons = b; ask(); },
    onGood: x => { asking++; return ctx.praise(`La lettre ${name(target)} fait`, sound(target), `comme ${x.w} !`); },
    onWrong: x => { asking++; return ctx.retry(`Non, ${x.w} commence par`, sound(x.l), `La lettre ${name(target)} fait`, sound(target)); },
  });
}

export default {
  id: 'son-lettres',
  title: 'Le son des lettres',
  emoji: '🗣️',
  color: '#8e24aa',
  grades: ['GS', 'CP'],
  maxLevel: 4,
  questions: 5,
  startLevel: g => ({ GS: 1, CP: 2 }[g] ?? 1),
  play(ctx) {
    const L = LEVELS[ctx.level - 1];
    return ctx.level === 4 ? findImage(ctx, L) : findLetter(ctx, L);
  },
};
