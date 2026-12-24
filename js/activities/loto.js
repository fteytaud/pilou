// Le loto des lettres, contre Pilou. Une lettre est tirée : est-elle sur ma grille ?
// Le premier qui remplit la sienne a gagné. Comme c'est le hasard qui décide,
// le niveau suit les lettres bien reconnues, pas les victoires.
import { LETTER_NAMES } from '../data.js';
import { el, sample, shuffle, sleep, animate, confetti } from '../ui.js';

const ALL = Object.keys(LETTER_NAMES);
const LOOKALIKE = [...'bdpqmnuftijlaoe']; // lettres qui se confondent

// upper, cursive : écriture de la grille ; shown : la lettre tirée est montrée en majuscule, sans être dite.
const LEVELS = [
  { pool: ALL, upper: true },
  { pool: ALL },
  { pool: LOOKALIKE },
  { pool: ALL, cursive: true },
  { pool: ALL, cursive: true, shown: true },
];
const SIZE = 6; // lettres par grille
const EXTRA = 2; // lettres tirées qui ne sont à personne

const name = l => LETTER_NAMES[l];

async function game(ctx) {
  const L = LEVELS[ctx.level - 1];
  const letters = sample(L.pool, 2 * SIZE + EXTRA);
  const mine = letters.slice(0, SIZE);
  const his = letters.slice(SIZE, 2 * SIZE);
  const bag = shuffle(letters);
  const write = l => (L.upper ? l.toUpperCase() : l);
  const style = L.cursive ? ' cursive' : '';
  let mistakes = 0;
  let onAnswer = null; // reçoit une lettre de la grille, ou null pour « je ne l'ai pas »
  let left = SIZE;
  let owlLeft = SIZE;

  const cells = Object.fromEntries(mine.map(l => [l,
    el('button', { class: `loto-cell${style}`, 'data-l': l, onClick: () => onAnswer?.(l) }, el('span', {}, write(l)))]));
  const owlCells = Object.fromEntries(his.map(l => [l, el('span', { class: `loto-mini${style}` }, el('span', {}, write(l)))]));
  const token = el('button', { class: 'loto-token', 'aria-label': 'La lettre tirée', onClick: () => repeat?.() });
  const no = el('button', { class: 'btn-big loto-no', onClick: () => onAnswer?.(null) }, 'Je ne l’ai pas !');
  let repeat = null;

  ctx.stage.append(el('div', { class: 'loto' },
    el('div', { class: 'loto-top' }, token, el('div', { class: 'loto-owl' }, el('b', {}, '🦉'), el('div', { class: 'loto-minis' }, Object.values(owlCells)))),
    el('div', { class: 'loto-grid' }, Object.values(cells)),
    no));

  for (let r = 0; r < bag.length && left && owlLeft; r++) {
    const l = bag[r];
    const has = mine.includes(l);
    token.replaceChildren(L.shown ? el('b', {}, l.toUpperCase()) : '🔊');
    animate(token, 'pop');
    ctx.sfx.flip();
    const q = L.shown ? 'Est-ce que tu as cette lettre, en écriture attachée ?' : `La lettre ${name(l)} !`;
    repeat = () => ctx.say(q);
    ctx.setReplay(repeat);
    ctx.say(r === 0
      ? `On joue au loto ! Si la lettre est sur ta grille, touche-la. Sinon, touche le bouton vert. ${q}`
      : L.shown ? 'Et cette lettre ?' : q);

    // ---------- La réponse de l'enfant ----------
    let tries = 0;
    for (;;) {
      const answer = await new Promise(resolve => { onAnswer = resolve; });
      if (answer !== null && cells[answer].classList.contains('done')) continue;
      if (answer === (has ? l : null)) break;
      tries++;
      ctx.sfx.oops();
      if (answer !== null) animate(cells[answer], 'shake'); else animate(no, 'shake');
      if (tries >= 2) (has ? cells[l] : no).classList.add('hint');
      ctx.say(answer === null
        ? `Regarde bien : tu as la lettre ${name(l)} !`
        : `Non, ça c'est la lettre ${name(answer)}. Je cherche la lettre ${name(l)}.`);
    }
    onAnswer = null;
    repeat = null;
    if (tries) mistakes++;
    no.classList.remove('hint', 'shake');
    token.replaceChildren(el('b', { class: L.cursive ? 'cursive' : '' }, write(l)));

    // ---------- À qui est la lettre ? ----------
    if (has) {
      left--;
      cells[l].classList.remove('hint', 'shake');
      cells[l].classList.add('done');
      ctx.sfx.good();
      await ctx.say(`Oui, la lettre ${name(l)} !`);
    } else if (his.includes(l)) {
      owlLeft--;
      owlCells[l].classList.add('done');
      ctx.sfx.tap();
      await ctx.say(`La lettre ${name(l)} est pour moi !`);
    } else {
      ctx.sfx.tap();
      await ctx.say(`La lettre ${name(l)} n'est à personne !`);
    }
    if (!ctx.alive) return { firstTry: false };
    await sleep(200);
  }

  if (!left) {
    confetti(20);
    await ctx.praise('Carton plein !', 'Tu as gagné !');
  } else {
    await ctx.sayAll(['Carton plein ! Cette fois, c’est moi qui gagne !', `Il te manquait ${left === 1 ? 'une lettre' : `${left} lettres`}. Tu as bien joué !`]);
  }
  return { firstTry: mistakes <= 1 };
}

export default {
  id: 'loto',
  title: 'Le loto des lettres',
  emoji: '🎯',
  color: '#d81b60',
  grades: ['MS', 'GS', 'CP'],
  maxLevel: LEVELS.length,
  questions: 1,
  levelUpAfter: 1, // une partie par séance
  startLevel: g => ({ MS: 1, GS: 2, CP: 3 }[g] ?? 1),
  play: game,
};
