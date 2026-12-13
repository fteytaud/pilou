// Dix et… : reconnaître les nombres de 11 à 19, dont le nom ne dit pas comment ils s'écrivent.
// « Quatorze » s'écrit 1 puis 4 parce que c'est 10 et 4 : on le montre avec des jetons et des nombres,
// toujours en bleu pour la dizaine et en rouge pour les unités.
import { el, randInt, sample, shuffle } from '../ui.js';

const dots = (n, cls) => el('div', { class: `teen-frame ${cls}` },
  Array.from({ length: 10 }, (_, i) => el('span', { class: i < n ? 'on' : '' })));

/** Les jetons (10 et u), et en option les nombres « 10 » et « u » dessous. */
function model(u, withNumbers) {
  const part = (n, cls) => el('div', { class: 'teen-part' }, dots(n, cls), withNumbers && el('b', { class: cls }, String(n)));
  return el('div', { class: 'teen' }, part(10, 'ten'), part(u, 'unit'));
}

/** Le nombre écrit, dizaine et unités dans la couleur de leurs jetons. */
const written = u => el('div', { class: 'teen-num' }, el('b', { class: 'ten' }, '1'), el('b', { class: 'unit' }, String(u)));

function explain(x, N) {
  const u = N - 10;
  const goal = `${N}, c'est 10 et ${u} : un 1, puis un ${u}.`;
  if (x < 10) return [`Ça, c'est ${x} tout seul.`, goal];
  if (x > 20) return [`Ça, c'est ${x}. Le 1 doit être devant !`, goal];
  return [`Ça, c'est ${x} : 10 et ${x - 10}.`, goal];
}

export default {
  id: 'dix-et',
  title: 'Dix et…',
  emoji: '🔟',
  color: '#3949ab',
  grades: ['GS', 'CP'],
  maxLevel: 3,
  questions: 5,

  play(ctx) {
    const lvl = ctx.level;
    // 1 : jetons et nombres, 11 à 16. 2 : jetons seuls, 11 à 19. 3 : à l'oreille, avec les pièges 4 et 41.
    const max = lvl === 1 ? 16 : 19;
    const N = randInt(11, max);
    const u = N - 10;
    const teens = Array.from({ length: max - 10 }, (_, i) => 11 + i).filter(x => x !== N);
    const traps = lvl === 3 ? [u, ...(u > 1 ? [u * 10 + 1] : [])] : [];
    const items = shuffle([N, ...traps, ...sample(teens, (lvl === 3 ? 3 : 2) - traps.length)]);

    const top = el('div', { class: 'teen-top' }, lvl < 3 && model(u, lvl === 1));
    const q = lvl < 3 ? `10 et ${u}, ça fait ${N}. Montre le nombre ${N} !` : `Montre le nombre ${N} !`;
    ctx.stage.append(top);
    ctx.setReplay(() => ctx.say(q));
    ctx.say(q);
    return ctx.choice({
      items,
      cardClass: 'num',
      render: x => String(x),
      isCorrect: x => x === N,
      onGood: () => {
        top.replaceChildren(written(u));
        return ctx.praise(`${N}, c'est 10 et ${u} !`);
      },
      onWrong: x => {
        top.replaceChildren(model(u, true));
        return ctx.retry(...explain(x, N));
      },
    });
  },
};
