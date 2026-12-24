// La bataille, contre Pilou : chacun retourne une carte, l'enfant touche la plus forte.
// Gagner des cartes dépend du hasard : le niveau suit donc les comparaisons réussies, pas le score.
import { el, randInt, sleep, animate, confetti } from '../ui.js';

// max : plus grande carte ; dots : les points sont visibles ; cards : cartes par joueur (à additionner) ; rounds : tours.
const LEVELS = [
  { max: 5, dots: true, cards: 1, rounds: 6 },
  { max: 10, dots: true, cards: 1, rounds: 8 },
  { max: 10, dots: false, cards: 1, rounds: 10 },
  { max: 20, dots: false, cards: 1, rounds: 10 },
  { max: 5, dots: true, cards: 2, rounds: 8 },
];

const sum = hand => hand.reduce((a, b) => a + b, 0);
const count = n => `${n} carte${n > 1 ? 's' : ''}`;

/** Une carte retournée : le nombre, et ses points par lignes de 5. */
const face = n => el('span', { class: 'bat-face' }, el('b', {}, String(n)),
  el('span', { class: 'bat-dots' }, Array.from({ length: n }, () => el('i', {}))));
const back = () => el('span', { class: 'bat-back' }, '🦉');

async function game(ctx) {
  const L = LEVELS[ctx.level - 1];
  const avatar = ctx.profile.avatar ?? '🙂';
  const score = { owl: 0, me: 0 };
  let pot = 0; // cartes en jeu, gardées pour le tour suivant quand il y a égalité
  let mistakes = 0;
  let onTouch = null; // reçoit 'owl', 'me' ou 'same'

  const side = who => {
    const info = el('div', { class: 'bat-info' });
    const cards = el('button', { class: 'bat-cards', 'aria-label': who === 'me' ? 'Mes cartes' : 'Les cartes de Pilou', onClick: () => onTouch?.(who) });
    return { info, cards, node: el('div', { class: 'bat-side' }, info, cards) };
  };
  const owl = side('owl');
  const me = side('me');
  const same = el('button', { class: 'bat-same', 'aria-label': 'Pareil : bataille !', onClick: () => onTouch?.('same') }, '=');
  const table = el('div', { class: `bat${L.dots ? ' dots' : ''}${L.cards > 1 ? ' double' : ''}` }, owl.node, same, me.node);
  ctx.stage.append(table);

  const showScore = () => {
    owl.info.textContent = `🦉 ${score.owl}`;
    me.info.textContent = `${avatar} ${score.me}`;
  };
  const touch = () => new Promise(resolve => { onTouch = resolve; });
  const draw = () => Array.from({ length: L.cards }, () => randInt(1, L.max));

  showScore();
  let lastTie = false;
  for (let r = 0; r < L.rounds || lastTie; r++) {
    // ---------- Retourner les cartes ----------
    for (const s of [owl, me]) {
      s.cards.className = 'bat-cards';
      s.cards.replaceChildren(...Array.from({ length: L.cards }, back));
    }
    table.classList.remove('open', 'help');
    me.cards.classList.add('go');
    const flipHelp = 'Touche ta carte pour la retourner !';
    ctx.setReplay(() => ctx.say(flipHelp));
    if (r === 0) ctx.say(`On joue à la bataille ! ${flipHelp}`);
    while (await touch() !== 'me');
    if (!ctx.alive) return { firstTry: false };

    let mine = draw();
    let his = draw();
    while (lastTie && sum(mine) === sum(his)) { mine = draw(); his = draw(); } // jamais deux égalités de suite
    const [a, b] = [sum(mine), sum(his)];
    const answer = a === b ? 'same' : a > b ? 'me' : 'owl';
    pot += 2 * L.cards;
    ctx.sfx.flip();
    owl.cards.replaceChildren(...his.map(face));
    me.cards.replaceChildren(...mine.map(face));
    me.cards.classList.remove('go');
    table.classList.add('open');

    // ---------- Comparer ----------
    const q = L.cards > 1 ? 'Ajoute les deux cartes de chacun. Qui a le plus ?' : 'Quelle carte est la plus forte ?';
    const full = `${q} Si c'est pareil, touche le signe égal.`;
    ctx.setReplay(() => ctx.say(full));
    ctx.say(r === 0 ? full : q);
    let tries = 0;
    for (;;) {
      const t = await touch();
      if (t === answer) break;
      tries++;
      table.classList.add('help'); // les points apparaissent, même quand il n'y avait que les nombres
      ctx.sfx.oops();
      animate(t === 'same' ? same : t === 'me' ? me.cards : owl.cards, 'shake');
      if (tries >= 2) (answer === 'same' ? same : answer === 'me' ? me.cards : owl.cards).classList.add('hint');
      ctx.say(L.cards > 1
        ? `Regarde : moi, ${his.join(' plus ')}, ça fait ${b}. Toi, ${mine.join(' plus ')}, ça fait ${a}. Qui a le plus ? Ou bien c'est pareil ?`
        : "Regarde bien les points. Qui en a le plus ? Ou bien c'est pareil ?");
    }
    onTouch = null;
    if (tries) mistakes++;
    same.classList.remove('hint', 'shake');

    // ---------- Ramasser ----------
    lastTie = answer === 'same';
    if (lastTie) {
      ctx.sfx.win();
      await ctx.sayAll([`${a} et ${b}, c'est pareil !`, 'Bataille ! Le prochain gagne tout !']);
      continue;
    }
    (answer === 'me' ? me : owl).cards.classList.add('won');
    score[answer] += pot;
    const taken = pot;
    pot = 0;
    showScore();
    if (answer === 'me') { ctx.sfx.good(); if (taken > 2 * L.cards) confetti(20); } else ctx.sfx.tap();
    await ctx.sayAll([
      `${Math.max(a, b)}, c'est plus grand que ${Math.min(a, b)}.`,
      `${answer === 'me' ? 'Tu gagnes' : 'Je gagne'} ${count(taken)} !`,
    ]);
    if (!ctx.alive) return { firstTry: false };
    await sleep(200);
  }

  const { me: m, owl: o } = score;
  const result = `Tu as ${count(m)}, et moi ${o}.`;
  if (m > o) await ctx.praise('Tu as gagné !', result);
  else await ctx.sayAll([m === o ? 'Égalité !' : 'Cette fois, c’est moi qui gagne !', result, 'Tu as bien joué !']);
  return { firstTry: mistakes <= 1 };
}

export default {
  id: 'bataille',
  title: 'La bataille',
  emoji: '⚔️',
  color: '#6d4c41',
  grades: ['MS', 'GS', 'CP'],
  maxLevel: LEVELS.length,
  questions: 1,
  levelUpAfter: 1, // une partie par séance, avec 6 à 10 comparaisons
  startLevel: g => ({ MS: 1, GS: 2, CP: 3 }[g] ?? 1),
  play: game,
};
