// La course : repérer un rang (premier, cinquième, dernier, avant-dernier).
// Les animaux courent vers le drapeau, qui est tantôt à gauche, tantôt à droite :
// on compte toujours en partant du drapeau, pas forcément de la gauche.
import { ANIMALS } from '../data.js';
import { el, pick, randInt, sample, shuffle } from '../ui.js';

const ORD = ['', 'premier', 'deuxième', 'troisième', 'quatrième', 'cinquième', 'sixième', 'septième', 'huitième', 'neuvième', 'dixième'];
const place = r => `la ${r === 1 ? 'première' : ORD[r]} place`;

/** Les animaux du premier au dernier ; `left` : le drapeau est à gauche. */
function draw(lvl) {
  const n = [5, randInt(5, 6), randInt(7, 8), randInt(8, 10)][lvl - 1];
  const left = lvl === 1 || Math.random() < 0.5;
  const racers = sample(ANIMALS, n).map((a, i) => ({ ...a, rank: i + 1 }));
  return { n, left, racers, shown: left ? racers : [...racers].reverse() };
}

/** Le rang demandé : { r, say }. */
function target(lvl, n) {
  const last = { r: n, say: 'le dernier' };
  const nth = (a, b) => { const r = randInt(a, b); return { r, say: `le ${ORD[r]}` }; };
  if (lvl === 1) return pick([nth(1, 1), nth(2, 3), nth(2, 3), last]);
  if (lvl === 2) return pick([nth(1, 5), nth(2, 5), nth(2, 5), last]);
  return pick([nth(3, n), nth(3, n), { r: n - 1, say: "l'avant-dernier" }, last]);
}

const flag = () => el('span', { class: 'race-flag', 'aria-hidden': 'true' }, '🏁');
const racer = a => [el('span', {}, a.e), el('b', { class: 'race-rank' }, String(a.rank))];

/** Niveaux 1 à 3 : toucher l'animal qui est au rang demandé. */
function findRacer(ctx) {
  const { n, left, shown } = draw(ctx.level);
  const t = target(ctx.level, n);
  const help = t.say === 'le dernier' ? 'Le dernier est le plus loin du drapeau.'
    : t.say === "l'avant-dernier" ? "L'avant-dernier est juste devant le dernier."
      : 'Compte en partant du drapeau.';
  const q = `Les animaux courent vers le drapeau. Qui est ${t.say} ?`;
  let grid;
  ctx.setReplay(() => ctx.say(q));
  ctx.say(q);
  return ctx.choice({
    items: shown,
    cols: n + 1,
    cardClass: 'racer',
    render: a => el('span', { class: 'racer-in' }, racer(a)),
    isCorrect: a => a.rank === t.r,
    onReady: buttons => {
      grid = buttons[0].parentNode;
      grid.classList.add('race');
      if (left) grid.prepend(flag()); else grid.append(flag());
    },
    onGood: a => { grid.classList.add('numbered'); return ctx.praise(`${t.say[0].toUpperCase()}${t.say.slice(1)}, c'est ${a.name} !`); },
    onWrong: a => {
      // Les numéros apparaissent pour compter avec lui.
      grid.classList.add('numbered');
      return ctx.retry(`Non, ${a.name} est à ${place(a.rank)}.`, help);
    },
  });
}

/** Niveau 4 : dire à quelle place est l'animal montré. */
function findRank(ctx) {
  const { n, left, racers, shown } = draw(4);
  const r = randInt(2, n);
  const who = racers[r - 1];
  const line = el('div', { class: 'choices race', style: { '--cols': n + 1 } },
    left && flag(),
    shown.map(a => el('div', { class: `card racer${a === who ? ' focus' : ''}` }, el('span', { class: 'racer-in' }, racer(a)))),
    !left && flag());
  ctx.stage.append(line);
  const q = `Les animaux courent vers le drapeau. À quelle place est ${who.name} ?`;
  ctx.setReplay(() => ctx.say(q));
  ctx.say(q);
  // Parmi les réponses, le rang qu'on trouve en comptant dans le mauvais sens.
  const back = n + 1 - r;
  const near = shuffle([r - 1, r + 1, r - 2, r + 2].filter(x => x >= 1 && x <= n && x !== back));
  const others = back === r ? near.slice(0, 2) : [back, near[0]];
  return ctx.choice({
    items: [r, ...others].sort((a, b) => a - b),
    cardClass: 'num',
    render: x => el('span', {}, String(x), el('sup', { class: 'ord' }, x === 1 ? 'er' : 'e')),
    isCorrect: x => x === r,
    onGood: () => { line.classList.add('numbered'); return ctx.praise(`Oui, ${who.name} est à ${place(r)} !`); },
    onWrong: x => ctx.retry(`Non, à ${place(x)}, c'est ${racers[x - 1].name}.`, 'Compte en partant du drapeau.'),
  });
}

export default {
  id: 'rang',
  title: 'La course',
  emoji: '🏁',
  color: '#0277bd',
  grades: ['GS', 'CP'],
  maxLevel: 4,
  questions: 5,
  startLevel: g => ({ GS: 1, CP: 2 }[g] ?? 1),
  play(ctx) { return ctx.level === 4 ? findRank(ctx) : findRacer(ctx); },
};
