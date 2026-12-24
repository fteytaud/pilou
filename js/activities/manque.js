// Combien il en manque ? Compléments avec les doigts de la main et les points du dé.
// « Je veux 5 doigts, j'en ai 2 : il m'en faut combien ? »
// L'enfant peut toucher la main (ou le dé) pour lever les doigts qui manquent en comptant.
import { el, randInt, sample, animate } from '../ui.js';

const SKIN = '#ffd3a8';
const LINE = '#d08a55';
const FOLDED = '#f2b98a';
const ADDED = '#ffe082';

// Index, majeur, annulaire, auriculaire : position et hauteur une fois levés.
const FINGERS = [{ x: 24, top: 12 }, { x: 39, top: 4 }, { x: 54, top: 10 }, { x: 69, top: 24 }];

/** Une main : states[0] = pouce, puis index… auriculaire ; 'up', 'added' (levé par l'enfant) ou 'down'. */
export function handSVG(states) {
  const fill = s => (s === 'added' ? ADDED : SKIN);
  let raised = '';
  let folded = '';
  FINGERS.forEach((f, i) => {
    const s = states[i + 1];
    if (s === 'down') folded += `<rect x="${f.x}" y="44" width="13" height="18" rx="6.5" fill="${FOLDED}" stroke="${LINE}" stroke-width="2"/>`;
    else raised += `<rect x="${f.x}" y="${f.top}" width="13" height="${66 - f.top}" rx="6.5" fill="${fill(s)}" stroke="${LINE}" stroke-width="2"/>`;
  });
  const thumb = states[0] === 'down'
    ? `<rect x="18" y="76" width="34" height="13" rx="6.5" fill="${FOLDED}" stroke="${LINE}" stroke-width="2"/>`
    : `<rect x="5" y="58" width="15" height="40" rx="7.5" transform="rotate(-25 20 98)" fill="${fill(states[0])}" stroke="${LINE}" stroke-width="2"/>`;
  return `<svg viewBox="-14 0 114 124" aria-hidden="true">${raised}${states[0] === 'down' ? '' : thumb}`
    + `<rect x="18" y="50" width="68" height="66" rx="22" fill="${SKIN}" stroke="${LINE}" stroke-width="2"/>`
    + `<rect x="20" y="52" width="64" height="20" fill="${SKIN}"/>${folded}${states[0] === 'down' ? thumb : ''}</svg>`;
}

/** Positions des points d'un dé (en %), de 1 à 6. */
const PIPS = {
  1: [[50, 50]],
  2: [[28, 28], [72, 72]],
  3: [[25, 25], [50, 50], [75, 75]],
  4: [[28, 28], [72, 28], [28, 72], [72, 72]],
  5: [[25, 25], [75, 25], [50, 50], [25, 75], [75, 75]],
  6: [[28, 22], [28, 50], [28, 78], [72, 22], [72, 50], [72, 78]],
};

// Le dé ne montre que les points qu'on a (pas de place vide à compter) : les points ajoutés
// en touchant le dé sont orange, et la face se réorganise (3 points + 1 = la face du 4).
export function dieSVG(states) {
  const dots = PIPS[states.length].map(([x, y], i) =>
    `<circle cx="${x}" cy="${y}" r="9" fill="${states[i] === 'added' ? '#ef6c00' : '#3b2f5c'}"/>`).join('');
  return `<svg viewBox="0 0 100 100" aria-hidden="true"><rect x="3" y="3" width="94" height="94" rx="18" fill="#fff" stroke="#3b2f5c" stroke-width="4"/>${dots}</svg>`;
}

/**
 * Objets à « compléter » (mains ou dé). Toucher un objet lève son prochain doigt plié
 * (ou ajoute un point au dé) et dit combien on en a ajouté.
 * Renvoie { node, fillAll } ; fillAll() montre la solution.
 */
function completer(ctx, kind, hands, have) {
  let left = have;
  const states = kind === 'die'
    ? [Array(have).fill('up')]
    : Array.from({ length: hands }, () => Array.from({ length: 5 }, () => (left-- > 0 ? 'up' : 'down')));
  // Ajoute un doigt (dans l'ordre : d'abord la première main) ou un point ; renvoie l'objet touché.
  const addOne = () => {
    if (kind === 'die') {
      if (states[0].length >= 6) return null;
      states[0].push('added');
      return states[0];
    }
    const st = states.find(s => s.includes('down'));
    if (st) st[st.indexOf('down')] = 'added';
    return st;
  };
  let added = 0;
  const draw = kind === 'die' ? dieSVG : handSVG;
  const nodes = states.map((st, gi) => {
    const node = el('button', {
      class: `completer ${kind}${kind === 'hand' && gi === 0 && states.length === 2 ? ' left' : ''}`,
      'aria-label': kind === 'die' ? 'Le dé' : 'La main',
      onClick: () => {
        if (ctx.locked) return;
        const target = addOne();
        if (!target) return;
        added++;
        render();
        animate(nodes[states.indexOf(target)], 'boing');
        ctx.sfx.tap();
        ctx.say(String(added));
      },
    });
    node.innerHTML = draw(st);
    return node;
  });
  const render = () => nodes.forEach((n, i) => { n.innerHTML = draw(states[i]); });
  return {
    node: el('div', { class: 'completers' }, nodes),
    fillAll(upTo) {
      // Complète jusqu'au total voulu (sans rien enlever si l'enfant en a ajouté trop).
      for (let need = upTo - have - added; need > 0 && addOne(); need--);
      render();
    },
  };
}

function options(N, max) {
  const near = [N - 2, N - 1, N + 1, N + 2].filter(x => x >= 1 && x <= max);
  return [N, ...sample(near, 2)].sort((a, b) => a - b);
}

export default {
  id: 'manque',
  title: 'Combien il en manque ?',
  emoji: '✋',
  color: '#ff7043',
  grades: ['GS', 'CP'],
  maxLevel: 5,
  questions: 5,
  startLevel: g => ({ GS: 1, CP: 3 }[g] ?? 1),

  play(ctx) {
    const lvl = ctx.level;
    // Niveau 1 : une main (total de 2 à 5). 2 : un dé (3 à 6). 3 : deux mains (6 à 10).
    // 4 : sans image, « 4 + ? = 7 ». 5 : pareil, de 11 à 20 (« 8 + ? = 13 »).
    const kind = lvl === 2 ? 'die' : lvl >= 4 ? 'written' : 'hand';
    const total = lvl === 1 ? randInt(2, 5) : lvl === 2 ? randInt(3, 6) : lvl === 5 ? randInt(11, 20) : randInt(6, 10);
    const have = lvl === 5 ? total - randInt(2, 9) : randInt(1, total - 1);
    const N = total - have;
    const unit = kind === 'die' ? 'points' : kind === 'hand' ? 'doigts' : '';

    const q = kind === 'die'
      ? `Je veux ${total} points sur le dé. J'en ai ${have}. Combien en manque-t-il ?`
      : kind === 'hand'
        ? `Je veux ${total} doigts. J'en ai ${have}. Combien m'en faut-il encore ?`
        : `Je veux ${total}. J'en ai ${have}. Combien en manque-t-il ?`;

    const box = kind === 'written' ? null : completer(ctx, kind, lvl === 1 ? 1 : 2, have);
    ctx.stage.append(
      el('div', { class: 'want' }, el('span', {}, '🎯'), el('b', {}, String(total))),
      box ? box.node : el('div', { class: 'equation' }, `${have} + ? = ${total}`));
    ctx.setReplay(() => ctx.say(q));
    ctx.say(q);
    return ctx.choice({
      items: options(N, Math.min(Math.max(total, 3), 9)),
      cardClass: 'num',
      render: x => String(x),
      isCorrect: x => x === N,
      onGood: async () => {
        ctx.locked = true;
        box?.fillAll(total);
        await ctx.praise(`${have} et encore ${N}, ça fait ${total}${unit && ' ' + unit} !`);
        ctx.locked = false;
      },
      onWrong: () => ctx.retry({
        die: 'Essaie encore ! Touche le dé pour ajouter des points, jusqu’à en avoir ' + total + '.',
        hand: 'Essaie encore ! Touche la main pour lever des doigts, jusqu’à en avoir ' + total + '.',
        written: `Essaie encore ! Pars de ${have} et compte sur tes doigts jusqu’à ${total}.`,
      }[kind]),
    });
  },
};
