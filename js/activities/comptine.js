// La comptine des nombres : réciter dans l'ordre, continuer à partir d'un nombre,
// trouver le nombre qui vient après, avant, ou celui qui manque.
import { el, pick, randInt, sample, shuffle, sleep, animate } from '../ui.js';

// Par niveau : jusqu'où on va (à partir de `min`), et la grille « touche les nombres dans l'ordre ».
const LEVELS = [
  { max: 10, grid: 10, ordered: true },
  { max: 15, grid: 10, ordered: false },
  { max: 20, grid: 15, ordered: false },
  { max: 30, grid: 20, ordered: false },
  { min: 20, max: 50, from: 21, grid: 20, ordered: false },
  { min: 50, max: 100, from: 61, grid: 20, ordered: false },
];

/** Pilou récite les nombres affichés, en allumant chacun à son tour. S'arrête dès que `active()` est faux. */
export async function recite(ctx, tiles, values, active) {
  for (let i = 0; i < tiles.length; i++) {
    if (!ctx.alive || !active()) return;
    if (values[i] == null) { await sleep(500); continue; }
    tiles[i].classList.add('lit');
    await ctx.say(String(values[i]));
    tiles[i].classList.remove('lit');
  }
}

/** Touche les nombres dans l'ordre, `count` nombres à partir de `from`, en comptant à voix haute. */
function inOrder(ctx, count, ordered, from = 1) {
  return new Promise(resolve => {
    const n = from + count - 1;
    let next = from;
    let mistakes = 0;
    const tiles = [];
    const nums = Array.from({ length: count }, (_, i) => from + i);
    const grid = el('div', { class: 'num-grid', style: { '--cols': 5 } }, (ordered ? nums : shuffle(nums)).map(v => {
      const b = el('button', {
        class: 'num-tile',
        onClick: async () => {
          if (b.classList.contains('done')) return;
          if (v === next) {
            b.classList.add('done');
            tiles.forEach(t => t.classList.remove('hint'));
            ctx.sfx.tap();
            next++;
            if (next > n) {
              await ctx.say(String(v));
              await ctx.praise(`Tu as compté jusqu'à ${n} !`);
              resolve({ firstTry: mistakes <= 1 });
            } else ctx.say(String(v));
          } else {
            mistakes++;
            animate(b, 'shake');
            ctx.sfx.oops();
            ctx.say(next === from ? `Ça, c'est ${v}. Cherche ${from}.` : `Ça, c'est ${v}. Après ${next - 1}, cherche ${next}.`);
            if (mistakes >= 2) tiles.find(t => Number(t.textContent) === next)?.classList.add('hint');
          }
        },
      }, String(v));
      tiles.push(b);
      return b;
    }));
    const q = ordered
      ? `Compte avec moi ! Touche les nombres dans l'ordre, de 1 jusqu'à ${n}.`
      : `Touche les nombres dans l'ordre : ${from}, ${from + 1}, ${from + 2}… jusqu'à ${n} !`;
    ctx.setReplay(() => ctx.say(q));
    ctx.say(q);
    ctx.stage.append(grid);
  });
}

function nearOptions(N, max, extra = []) {
  const pool = [...new Set([...extra, N - 1, N + 1, N + 2, N - 2, N + 10])].filter(x => x >= 0 && x <= max + 1 && x !== N);
  return [N, ...sample(pool, 2)].sort((a, b) => a - b);
}

/** Une file de nombres avec une case « ? ». */
export function strip(ctx, values, hole) {
  const slot = el('span', { class: 'slot-q' }, '?');
  const tiles = values.map((v, i) => (i === hole ? slot : el('span', { class: 'n' }, String(v))));
  ctx.stage.append(el('div', { class: 'sequence numbers' }, tiles));
  return { tiles, slot };
}

function question(ctx, { values, hole, answer, q, extra, max, good }) {
  const { tiles, slot } = strip(ctx, values, hole);
  const spoken = values.map((v, i) => (i === hole ? null : v));
  let asking = 0; // une réponse de l'enfant interrompt la récitation
  const ask = async () => {
    const my = ++asking;
    const active = () => my === asking;
    await recite(ctx, tiles, spoken, active);
    if (active()) await ctx.say(q);
  };
  ctx.setReplay(ask);
  ask();
  return ctx.choice({
    items: nearOptions(answer, max, extra),
    cardClass: 'num',
    render: x => String(x),
    isCorrect: x => x === answer,
    onGood: () => { asking++; slot.textContent = answer; slot.classList.add('filled'); return ctx.praise(good); },
    onWrong: x => { asking++; return ctx.retry(`Non, ça c'est ${x}.`, 'Écoute bien la comptine.'); },
  });
}

export default {
  id: 'comptine',
  title: 'La comptine',
  emoji: '🎶',
  color: '#5c6bc0',
  grades: ['MS', 'GS', 'CP'],
  maxLevel: 6,
  questions: 5,
  startLevel: g => ({ MS: 1, GS: 1, CP: 3 }[g] ?? 1),
  play(ctx) {
    const L = LEVELS[ctx.level - 1];
    // La première question de chaque séance est toujours la comptine à toucher.
    if (ctx.stage.dataset.q === undefined) ctx.stage.dataset.q = 0;
    const i = Number(ctx.stage.dataset.q);
    ctx.stage.dataset.q = i + 1;
    if (i === 0) return inOrder(ctx, L.grid, L.ordered, L.from);

    const kinds = ctx.level === 1 ? ['next1'] : ctx.level === 2 ? ['next'] : ctx.level === 3 ? ['next', 'gap'] : ['next', 'gap', 'before'];
    const kind = pick(kinds);

    if (kind === 'next1') {
      // Depuis 1 : « 1, 2, 3, 4… et après ? »
      const s = randInt(2, L.max - 1);
      const values = Array.from({ length: s + 1 }, (_, k) => k + 1);
      return question(ctx, { values, hole: s, answer: s + 1, max: L.max, extra: [s], q: 'Et après ?', good: `Après ${s}, il y a ${s + 1}.` });
    }
    if (kind === 'next') {
      // À partir d'un nombre : « 7, 8, 9… et après ? »
      const a = randInt(L.min ?? 2, L.max - 3);
      const values = [a, a + 1, a + 2, a + 3];
      return question(ctx, { values, hole: 3, answer: a + 3, max: L.max, extra: [a + 2], q: 'Et après ?', good: `Après ${a + 2}, il y a ${a + 3}.` });
    }
    if (kind === 'gap') {
      const a = randInt(L.min ?? 1, L.max - 4);
      const values = [a, a + 1, a + 2, a + 3, a + 4];
      const hole = randInt(1, 3);
      return question(ctx, { values, hole, answer: a + hole, max: L.max, q: 'Quel nombre est caché ?', good: `C'est ${a + hole} !` });
    }
    // 'before' : le nombre juste avant.
    const a = randInt(L.min ?? 2, L.max - 3);
    const values = [a, a + 1, a + 2, a + 3];
    return question(ctx, { values, hole: 0, answer: a, max: L.max, extra: [a + 2], q: `Quel nombre vient juste avant ${a + 1} ?`, good: `Avant ${a + 1}, il y a ${a}.` });
  },
};
