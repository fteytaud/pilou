// Le memory des nombres : associer un nombre écrit et sa quantité, puis deux nombres
// qui font 10 ensemble, puis un calcul et son résultat. Même jeu que memory.js.
import { el, randInt, sample, shuffle } from '../ui.js';
import { playPairs } from './memory.js';
import { handSVG } from './manque.js';

const digit = n => el('b', {}, String(n));

/** n doigts levés, sur une ou deux mains. */
function hands(n) {
  const one = k => handSVG(Array.from({ length: 5 }, (_, i) => (i < k ? 'up' : 'down')));
  return el('span', { class: 'mn-hands', html: n > 5 ? one(5) + one(n - 5) : one(n) });
}

/** n jetons rangés dans des boîtes de 10 (la dizaine complète est en bleu). */
function frames(n) {
  const box = k => el('span', { class: `mn-frame${n > 10 && k === 10 ? ' ten' : ''}` },
    Array.from({ length: 10 }, (_, i) => el('i', { class: i < k ? 'on' : '' })));
  return el('span', { class: 'mn-frames' }, n > 10 ? [box(10), box(n - 10)] : box(n));
}

const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);

/** Des paires « nombre écrit / quantité dessinée ». */
const quantities = (numbers, count, picture) => sample(numbers, count).flatMap(n => [
  { key: n, n, found: `${n} !`, render: () => digit(n) },
  { key: n, n, found: `${n} !`, render: () => picture(n) },
]);

/** Les amis de 10 : 0 et 10, 1 et 9… Le nombre est écrit, avec ses jetons. */
const friends = () => range(0, 5).flatMap(a => [a, 10 - a].map(n => (
  { key: a, n, found: `${a} et ${10 - a}, ça fait 10 !`, render: () => el('span', { class: 'mn-both' }, digit(n), frames(n)) })));

/** Un calcul et son résultat ; tous les résultats sont différents. */
const sums = count => sample(range(3, 10), count).flatMap(n => {
  const a = randInt(1, n - 1);
  const text = `${a} plus ${n - a}`;
  const found = `${text}, ça fait ${n} !`;
  return [
    { key: n, say: text, found, render: () => el('b', { class: 'sum' }, `${a} + ${n - a}`) },
    { key: n, say: String(n), found, render: () => digit(n) },
  ];
});

const both = (a, b) => `${a.say ?? a.n}, et ${b.say ?? b.n}.`;
const SAME = 'Trouve les cartes qui montrent le même nombre !';
const LEVELS = [
  { deck: () => quantities(range(1, 5), 4, hands), question: SAME },
  { deck: () => quantities(range(1, 10), 6, frames), question: SAME },
  { deck: () => quantities(range(4, 10), 6, hands), question: SAME },
  { deck: () => quantities(range(11, 19), 6, frames), question: SAME },
  { deck: friends, question: 'Trouve les deux cartes qui font 10 ensemble !', missed: (a, b) => `${a.n} et ${b.n}, ça fait ${a.n + b.n}.` },
  { deck: () => sums(8), question: 'Trouve le calcul et son résultat !' },
];

const memoryNombres = {
  id: 'memory-nombres',
  title: 'Le memory des nombres',
  emoji: '🎴',
  color: '#00796b',
  grades: ['GS', 'CP'],
  maxLevel: LEVELS.length,
  questions: 1,
  levelUpAfter: 1,
  startLevel: g => ({ GS: 1, CP: 3 }[g] ?? 1),

  play(ctx) {
    const L = LEVELS[ctx.level - 1];
    return playPairs(ctx, memoryNombres, {
      deck: shuffle(L.deck()),
      record: `niveau ${ctx.level}`,
      question: L.question,
      missed: L.missed ?? both,
    });
  },
};

export default memoryNombres;
