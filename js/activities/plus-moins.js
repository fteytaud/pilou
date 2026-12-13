// Plus ou moins ? : comparer deux tas de jetons, puis deux nombres écrits.
// Le tas le plus étalé n'est pas forcément le plus grand : après la réponse, les jetons
// se rangent pareil des deux côtés, pour qu'on voie ceux qui sont en trop.
import { el, randInt, sample, shuffle } from '../ui.js';

const SIDES = [{ cls: 'orange', name: 'orange', names: 'orange' }, { cls: 'blue', name: 'bleu', names: 'bleus' }];

/** Positions (centre, en %) de n jetons en désordre, étalés sur la carte ou serrés au milieu. */
function scatter(n, spread) {
  const step = spread ? 23 : 15;
  const jitter = spread ? 4 : 0.7;
  const cells = [];
  for (let r = 0; r < 4; r++) for (let c = 0; c < (spread ? 4 : 3); c++) cells.push([c, r]);
  const midX = spread ? 1.5 : 1;
  return sample(cells, n).map(([c, r]) => [
    50 + (c - midX) * step + (Math.random() * 2 - 1) * jitter,
    50 + (r - 1.5) * step + (Math.random() * 2 - 1) * jitter,
  ]);
}

/** Position du jeton i une fois rangé, par lignes de 5 : la même dans les deux cartes. */
const aligned = (i, top) => [50 + (i % 5 - 2) * 17, top + Math.floor(i / 5) * 16];

function pile(side, other) {
  const { n, cls, spots } = side;
  const dots = Array.from({ length: n }, () => el('span', { class: 'jeton' }));
  const place = (d, [x, y]) => { d.style.left = `${x}%`; d.style.top = `${y}%`; };
  if (spots) dots.forEach((d, i) => place(d, spots[i]));
  else dots.forEach((d, i) => place(d, aligned(i, 44)));
  const box = el('div', { class: `pile ${cls}${spots ? '' : ' written'}` }, !spots && el('b', {}, String(n)), dots);
  side.tidy = () => {
    box.classList.add('tidy');
    dots.forEach((d, i) => {
      place(d, aligned(i, spots ? 42 : 44));
      d.classList.toggle('extra', i >= other.n);
    });
  };
  return box;
}

/** Les deux quantités [petite, grande] (égales pour « autant »). */
function draw(lvl) {
  if (lvl === 1) { const a = randInt(1, 4); return [a, a + randInt(2, 3)]; }
  if (lvl === 2) { const a = randInt(2, 8); return [a, Math.min(10, a + randInt(1, 3))]; }
  if (lvl === 3) {
    const a = randInt(3, 9);
    return Math.random() < 1 / 3 ? [a, a] : [a, Math.min(10, a + randInt(1, 2))];
  }
  const a = randInt(1, 19);
  return [a, Math.min(20, a + randInt(1, 8))];
}

const count = p => (p.n === 1 ? `un jeton ${p.name}` : `${p.n} jetons ${p.names}`);

export default {
  id: 'plus-moins',
  title: 'Plus ou moins ?',
  emoji: '⚖️',
  color: '#00897b',
  grades: ['MS', 'GS', 'CP'],
  maxLevel: 4,
  questions: 5,
  levelUpAfter: 4, // deux réponses possibles : il faut plus de réussites pour écarter le hasard
  startLevel: g => ({ MS: 1, GS: 2, CP: 3 }[g] ?? 1),

  play(ctx) {
    const lvl = ctx.level;
    const written = lvl === 4;
    const [small, big] = draw(lvl);
    const same = small === big;
    const more = lvl === 1 || Math.random() < 0.5;

    // Le plus souvent, c'est le petit tas qui prend le plus de place.
    const smallSpread = lvl === 1 ? null : Math.random() < 0.7;
    const mk = (n, spread) => ({ n, spots: written ? null : scatter(n, spread) });
    const [a, b] = shuffle([mk(small, smallSpread ?? true), mk(big, smallSpread === null ? true : !smallSpread)]);
    Object.assign(a, SIDES[0]);
    Object.assign(b, SIDES[1]);
    const tidy = () => { a.tidy(); b.tidy(); };
    const target = same ? 'same' : (a.n > b.n) === more ? a : b;

    const q = written
      ? `Quel nombre est le plus ${more ? 'grand' : 'petit'} ?`
      : `Où y en a-t-il le ${more ? 'plus' : 'moins'} ?${lvl === 3 ? ' S’il y en a autant des deux côtés, touche le signe égal.' : ''}`;
    ctx.setReplay(() => ctx.say(q));
    ctx.say(q);

    const counts = `Il y a ${count(a)}, et ${count(b)}.`;
    return ctx.choice({
      items: lvl === 3 ? [a, b, 'same'] : [a, b],
      cols: 2,
      cardClass: 'pile-card',
      render: x => (x === 'same' ? el('span', { class: 'same' }, '=') : pile(x, x === a ? b : a)),
      isCorrect: x => x === target,
      onReady: buttons => buttons[2]?.setAttribute('aria-label', 'Autant'),
      onGood: () => {
        tidy();
        if (written) return ctx.praise(more ? `${big}, c'est plus grand que ${small}.` : `${small}, c'est plus petit que ${big}.`);
        return ctx.praise(counts, same ? 'Il y en a autant !' : `${target.n}, c'est ${more ? 'plus' : 'moins'} que ${more ? small : big} !`);
      },
      onWrong: () => {
        tidy();
        if (written) return ctx.retry(`Regarde les jetons : ${a.n} d'un côté, et ${b.n} de l'autre.`, q);
        return ctx.retry('Regarde, je range les jetons.', counts);
      },
    });
  },
};
