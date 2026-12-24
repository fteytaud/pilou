// Le jeu de l'oie, contre Pilou. L'enfant lance le dé, puis avance lui-même son pion :
// case par case en comptant (niveau 1), puis en touchant directement la case d'arrivée.
// Gagner la course dépend du hasard : le niveau suit les déplacements réussis.
import { el, randInt, sleep, animate, confetti } from '../ui.js';
import { dieSVG } from './manque.js';

// n : dernière case ; step : case par case ; geese : on rejoue ; wells : on passe un tour ; bridges : case -> case.
const LEVELS = [
  { n: 20, dice: 1, step: true, geese: [5, 11, 16], wells: [], bridges: {} },
  { n: 30, dice: 1, geese: [5, 11, 17, 23], wells: [14], bridges: {} },
  { n: 40, dice: 1, geese: [5, 14, 23, 32], wells: [19, 35], bridges: { 8: 13, 25: 30 } },
  { n: 50, dice: 2, geese: [9, 18, 27, 36, 45], wells: [22, 41], bridges: { 6: 12, 29: 34 } },
];

/** Range les cases en serpentin, avec le nombre de colonnes qui donne les plus grandes cases. */
function fit(box, panel, board, cells) {
  const stage = box.parentNode;
  const row = innerHeight <= 480 && innerWidth > innerHeight; // téléphone couché : le dé est à côté
  box.classList.toggle('row', row);
  const gap = 6;
  const w = stage.clientWidth - (row ? panel.offsetWidth + 14 : 0) - 8;
  const h = innerHeight - stage.getBoundingClientRect().top - (row ? 0 : panel.offsetHeight + 12) - 28;
  let best = { size: 0 };
  for (let cols = 4; cols <= 13; cols++) {
    const rows = Math.ceil(cells.length / cols);
    const size = Math.min(92, (w - gap * (cols - 1)) / cols, (h - gap * (rows - 1)) / rows);
    if (size > best.size) best = { size, cols };
  }
  const { size, cols } = best;
  board.style.setProperty('--s', `${Math.floor(size)}px`);
  board.style.setProperty('--cols', cols);
  cells.forEach((c, i) => {
    const r = Math.floor(i / cols);
    const k = i % cols;
    const back = r % 2 === 1; // une ligne sur deux va de droite à gauche
    c.style.gridRow = r + 1;
    c.style.gridColumn = (back ? cols - 1 - k : k) + 1;
    c.dataset.to = i === cells.length - 1 ? '' : k === cols - 1 ? 'down' : back ? 'left' : 'right';
  });
}

async function game(ctx) {
  const L = LEVELS[ctx.level - 1];
  const avatar = ctx.profile.avatar ?? '🙂';
  const pos = { me: 0, owl: 0 };
  const skip = { me: false, owl: false };
  let mistakes = 0;
  let onCell = null;
  let onDice = null;

  // ---------- Plateau ----------
  const special = i => (i === 0 ? '🚩' : i === L.n ? '🏁' : L.geese.includes(i) ? '🦢' : L.wells.includes(i) ? '🕳️' : L.bridges[i] ? '🌉' : '');
  const cells = Array.from({ length: L.n + 1 }, (_, i) => {
    const kind = L.geese.includes(i) ? ' goose' : L.wells.includes(i) ? ' well' : L.bridges[i] ? ' bridge' : i === L.n ? ' end' : '';
    return el('button', { class: `oie-cell${kind}`, 'data-i': String(i), 'aria-label': i ? `Case ${i}` : 'Départ', onClick: () => onCell?.(i) },
      i > 0 && el('b', {}, String(i)), el('span', { class: 'oie-sign' }, special(i)), el('span', { class: 'oie-pawns' }));
  });
  const dice = el('button', { class: 'oie-dice', 'aria-label': 'Lancer le dé', onClick: () => onDice?.() });
  const who = el('div', { class: 'oie-who' });
  const panel = el('div', { class: 'oie-panel' }, who, dice);
  const board = el('div', { class: 'oie-board' }, cells);
  const box = el('div', { class: 'oie' }, panel, board);
  const pawns = { me: el('span', { class: 'me' }, avatar), owl: el('span', {}, '🦉') };
  const place = p => cells[pos[p]].querySelector('.oie-pawns').append(pawns[p]);
  const showDice = values => { dice.innerHTML = values.map(v => dieSVG(Array(v).fill('up'))).join(''); };

  showDice(Array(L.dice).fill(1));
  place('owl');
  place('me');
  ctx.stage.append(box);
  const refit = () => { if (box.isConnected) fit(box, panel, board, cells); else removeEventListener('resize', refit); };
  addEventListener('resize', refit);
  refit();

  async function roll() {
    let values;
    for (let i = 0; i < 6; i++) {
      values = Array.from({ length: L.dice }, () => randInt(1, 6));
      showDice(values);
      ctx.sfx.flip();
      await sleep(90);
    }
    animate(dice, 'pop');
    return values;
  }

  /** Avance le pion case par case jusqu'à `to`. */
  async function hop(p, to) {
    while (pos[p] !== to && ctx.alive) {
      pos[p] += Math.sign(to - pos[p]);
      place(p);
      ctx.sfx.tap();
      await sleep(220);
    }
  }

  /** Les cases spéciales. Renvoie vrai si le joueur rejoue. */
  async function effect(p) {
    const mine = p === 'me';
    const i = pos[p];
    if (L.geese.includes(i)) {
      ctx.sfx.good();
      await ctx.say(mine ? 'Une oie ! Tu rejoues !' : 'Une oie ! Je rejoue !');
      return true;
    }
    if (L.wells.includes(i)) {
      ctx.sfx.oops();
      skip[p] = true;
      await ctx.say(mine ? 'Oh, le puits ! Tu passeras un tour.' : 'Oh, je suis dans le puits ! Je passerai un tour.');
    } else if (L.bridges[i]) {
      ctx.sfx.good();
      await ctx.say(mine ? `Un pont ! Tu avances jusqu'à la case ${L.bridges[i]} !` : `Un pont ! J'avance jusqu'à la case ${L.bridges[i]} !`);
      await hop(p, L.bridges[i]);
    }
    return false;
  }

  /** Niveau 1 : toucher les cases une par une, en comptant. */
  function walk(count) {
    return new Promise(resolve => {
      const end = Math.min(pos.me + count, L.n);
      let steps = 0;
      let wrong = 0;
      onCell = i => {
        const next = pos.me + 1;
        if (i !== next) {
          wrong++;
          ctx.sfx.oops();
          animate(cells[i], 'shake');
          cells[next].classList.add('hint');
          ctx.say(`La case d'après, c'est la case ${next}.`);
          return;
        }
        cells[next].classList.remove('hint');
        pos.me = next;
        steps++;
        place('me');
        ctx.sfx.tap();
        if (next < end) { ctx.say(String(steps)); return; }
        onCell = null;
        if (wrong) mistakes++;
        ctx.say(String(steps)).then(resolve);
      };
    });
  }

  /** Niveaux suivants : toucher la case où le pion va arriver. */
  function jump(values) {
    const count = values.reduce((a, b) => a + b, 0);
    const from = pos.me;
    const end = Math.min(from + count, L.n);
    return new Promise(resolve => {
      let wrong = 0;
      onCell = async i => {
        if (i !== end) {
          wrong++;
          ctx.sfx.oops();
          animate(cells[i], 'shake');
          if (wrong >= 2) cells[end].classList.add('hint');
          ctx.sayAll([values.length > 1 && `${values.join(' et ')}, ça fait ${count}.`,
            from ? `Tu es sur la case ${from}. Commence à compter sur la case d'après.` : 'Tu pars du drapeau. La première case, c’est la case 1.']);
          return;
        }
        onCell = null;
        cells[end].classList.remove('hint');
        if (wrong) mistakes++;
        await hop('me', end);
        if (from && end === from + count) await ctx.say(`${from} et ${count}, ça fait ${end} !`);
        resolve();
      };
    });
  }

  const dieWord = L.dice > 1 ? 'les dés' : 'le dé';

  async function childTurn(first) {
    who.textContent = `${avatar} À toi !`;
    dice.classList.add('go');
    const q = `Touche ${dieWord} pour ${L.dice > 1 ? 'les' : 'le'} lancer !`;
    ctx.setReplay(() => ctx.say(q));
    ctx.say(first ? `Le premier au drapeau d'arrivée a gagné ! ${q}` : 'À toi !');
    await new Promise(resolve => { onDice = resolve; });
    onDice = null;
    dice.classList.remove('go');
    const values = await roll();
    if (!ctx.alive) return false;
    const count = values.reduce((a, b) => a + b, 0);
    const ask = L.step ? `${count} ! Avance ton pion de ${count} case${count > 1 ? 's' : ''}, une par une.`
      : L.dice > 1 ? 'Ajoute les deux dés. Sur quelle case vas-tu arriver ?'
        : `${count} ! Sur quelle case vas-tu arriver ?`;
    ctx.setReplay(() => ctx.say(ask));
    ctx.say(ask);
    await (L.step ? walk(count) : jump(values));
    if (!ctx.alive || pos.me === L.n) return false;
    return effect('me');
  }

  async function owlTurn() {
    who.textContent = '🦉 À moi !';
    ctx.setReplay(null);
    ctx.say('À moi !');
    await sleep(500);
    const values = await roll();
    const count = values.reduce((a, b) => a + b, 0);
    await ctx.say(values.length > 1 ? `${values.join(' et ')}, ça fait ${count} !` : `${count} !`);
    await hop('owl', Math.min(pos.owl + count, L.n));
    if (!ctx.alive || pos.owl === L.n) return false;
    return effect('owl');
  }

  // ---------- Partie ----------
  let turn = 'me';
  let first = true;
  while (ctx.alive && pos.me < L.n && pos.owl < L.n) {
    if (skip[turn]) {
      skip[turn] = false;
      await ctx.say(turn === 'me' ? 'Tu es dans le puits : tu passes ton tour.' : 'Je suis dans le puits : je passe mon tour.');
      turn = turn === 'me' ? 'owl' : 'me';
      continue;
    }
    const again = turn === 'me' ? await childTurn(first) : await owlTurn();
    first = false;
    if (!again) turn = turn === 'me' ? 'owl' : 'me';
    await sleep(200);
  }
  if (!ctx.alive) return { firstTry: false };
  if (pos.me === L.n) {
    who.textContent = `🏆 ${avatar}`;
    confetti(20);
    await ctx.praise('Tu es arrivé en premier !', 'Tu as gagné !');
  } else {
    who.textContent = '🏁 🦉';
    await ctx.sayAll(['Je suis arrivé en premier !', 'Tu as bien joué ! On fera une revanche.']);
  }
  return { firstTry: mistakes <= 1 };
}

export default {
  id: 'oie',
  title: "Le jeu de l'oie",
  emoji: '🦢',
  color: '#558b2f',
  grades: ['MS', 'GS', 'CP'],
  maxLevel: LEVELS.length,
  questions: 1,
  levelUpAfter: 1, // une partie par séance
  startLevel: g => ({ MS: 1, GS: 1, CP: 2 }[g] ?? 1),
  play: game,
};
