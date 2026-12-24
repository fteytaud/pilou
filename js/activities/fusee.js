// La fusée : compter à rebours jusqu'au décollage.
// La première question de chaque séance est le compte à rebours complet, à toucher ;
// les suivantes font trouver un nombre de la suite. Chaque réussite fait partir la fusée.
import { el, pick, randInt, sample, shuffle, sleep, animate } from '../ui.js';
import { recite, strip } from './comptine.js';

// full : compte à rebours à toucher ; min, max : premier nombre des autres questions ; holes : place du nombre caché.
const LEVELS = [
  { full: 5, max: 5, len: 3, holes: [2] },
  { full: 10, max: 10, len: 4, holes: [3] },
  { full: 10, max: 10, len: 4, holes: [1, 2, 3] },
  { full: 15, min: 12, max: 20, len: 4, holes: [1, 2, 3] },
  { full: 20, min: 20, max: 40, len: 5, holes: [1, 2, 3, 4] },
];

const rocket = () => el('div', { class: 'rocket', 'aria-hidden': 'true' }, el('span', {}, '🚀'));

/** Touche les nombres de n à 1. */
function countdown(ctx, n) {
  return new Promise(resolve => {
    let next = n;
    let mistakes = 0;
    const ship = rocket();
    const nums = shuffle(Array.from({ length: n }, (_, i) => i + 1));
    const tiles = nums.map(v => {
      const b = el('button', { class: 'num-tile', onClick: () => touch(v, b) }, String(v));
      return b;
    });

    async function touch(v, b) {
      if (next < 1 || b.classList.contains('done')) return;
      if (v !== next) {
        mistakes++;
        animate(b, 'shake');
        ctx.sfx.oops();
        ctx.say(next === n ? `Ça, c'est ${v}. On commence par ${n}.` : `Ça, c'est ${v}. On compte à l'envers : après ${next + 1}, c'est ${next}.`);
        if (mistakes >= 2) tiles[nums.indexOf(next)].classList.add('hint');
        return;
      }
      b.classList.add('done');
      tiles.forEach(t => t.classList.remove('hint'));
      ctx.sfx.tap();
      next--;
      if (next > 0) { ctx.say(String(v)); return; }
      ship.classList.add('ready');
      await ctx.sayAll([String(v), 'Zéro !']);
      if (!ctx.alive) return;
      ship.classList.add('go');
      await ctx.praise('Décollage !');
      resolve({ firstTry: mistakes <= 1 });
    }

    const q = `Fais décoller la fusée ! Touche les nombres à l'envers, de ${n} jusqu'à 1.`;
    ctx.setReplay(() => ctx.say(next === n || next < 1 ? q : `Après ${next + 1}, quel nombre vient à l'envers ?`));
    ctx.say(q);
    ctx.stage.append(el('div', { class: 'launch' }, ship, el('div', { class: 'num-grid', style: { '--cols': 5 } }, tiles)));
  });
}

/** « 8, 7, 6… et après ? », ou un nombre caché au milieu. */
function missing(ctx, L) {
  const start = randInt(L.min ?? L.len, L.max);
  const values = Array.from({ length: L.len }, (_, i) => start - i);
  const hole = pick(L.holes);
  const N = values[hole];
  const before = values[hole - 1];
  const ship = rocket();
  ctx.stage.append(ship);
  const { tiles, slot } = strip(ctx, values, hole);

  let asking = 0; // une réponse de l'enfant interrompt la récitation
  const ask = async () => {
    const my = ++asking;
    const active = () => my === asking;
    await ctx.say("On compte à l'envers !");
    await recite(ctx, tiles, values.map((v, i) => (i === hole ? null : v)), active);
    if (active()) await ctx.say(hole === L.len - 1 ? 'Et après ?' : 'Quel nombre est caché ?');
  };
  ctx.setReplay(ask);
  ask();

  const others = sample([N - 2, N - 1, N + 1, N + 2].filter(x => x >= 0 && x <= L.max + 1), 2);
  return ctx.choice({
    items: [N, ...others].sort((a, b) => a - b),
    cardClass: 'num',
    render: x => String(x),
    isCorrect: x => x === N,
    onGood: async () => {
      asking++;
      slot.textContent = N;
      slot.classList.add('filled');
      ship.classList.add('ready');
      await sleep(300);
      ship.classList.add('go');
      return ctx.praise(`À l'envers, après ${before}, c'est ${N}.`, 'Décollage !');
    },
    onWrong: x => { asking++; return ctx.retry(`Non, ça c'est ${x}.`, `On compte à l'envers : cherche un de moins que ${before}.`); },
  });
}

export default {
  id: 'fusee',
  title: 'La fusée',
  emoji: '🚀',
  color: '#e53935',
  grades: ['GS', 'CP'],
  maxLevel: 5,
  questions: 5,
  startLevel: g => ({ GS: 1, CP: 2 }[g] ?? 1),

  play(ctx) {
    const L = LEVELS[ctx.level - 1];
    const i = Number(ctx.stage.dataset.q ?? 0);
    ctx.stage.dataset.q = i + 1;
    return i === 0 ? countdown(ctx, L.full) : missing(ctx, L);
  },
};
