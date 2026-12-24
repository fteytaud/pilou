// Les petits problèmes : retirer, ajouter, partager, et trouver la partie qui a disparu.
// L'enfant agit d'abord sur les objets (il les barre, il les distribue) ; à partir du niveau 4
// il n'a plus que les nombres, et les objets reviennent s'il se trompe.
import { el, pick, randInt, sample, shuffle } from '../ui.js';

const un = (n, f) => (n === 1 ? (f ? 'une' : 'un') : String(n));

// Chaque histoire : [début, ce qui se passe, question]. Les quantités de départ valent au moins 2.
const RETRAITS = [
  { e: '🍬', t: (n, k) => [`Tu as ${n} bonbons.`, `Tu en manges ${un(k)}.`, "Combien t'en reste-t-il ?"] },
  { e: '🎈', t: (n, k) => [`Tu as ${n} ballons.`, `Tu en lâches ${un(k)}.`, "Combien t'en reste-t-il ?"] },
  { e: '🍓', t: (n, k) => [`Tu as ${n} fraises.`, `Tu en donnes ${un(k, true)} à Pilou.`, "Combien t'en reste-t-il ?"] },
  { e: '🚗', t: (n, k) => [`Tu as ${n} petites voitures.`, `Tu en prêtes ${un(k, true)}.`, "Combien t'en reste-t-il ?"] },
  { e: '🧁', t: (n, k) => [`Pilou a ${n} gâteaux.`, `Il en mange ${un(k)}.`, 'Combien lui en reste-t-il ?'] },
];
const AJOUTS = [
  { e: '🍬', t: (n, k) => [`Tu as ${n} bonbons.`, `On t'en donne encore ${un(k)}.`, 'Combien en as-tu maintenant ?'] },
  { e: '🌸', t: (n, k) => [`Tu as ${n} fleurs.`, `Tu en cueilles encore ${un(k, true)}.`, 'Combien en as-tu maintenant ?'] },
  { e: '⭐', t: (n, k) => [`Pilou a ${n} étoiles.`, `Il en gagne encore ${un(k, true)}.`, 'Combien en a-t-il maintenant ?'] },
];
const PARTIS = [
  { e: '🐦', t: (n, r) => [`Il y avait ${n} oiseaux.`, `Maintenant, il en reste ${un(r)}.`, 'Combien sont partis ?'] },
  { e: '🚗', t: (n, r) => [`Il y avait ${n} voitures.`, `Maintenant, il en reste ${un(r, true)}.`, 'Combien sont parties ?'] },
  { e: '🍬', t: (n, r) => [`Tu avais ${n} bonbons.`, `Maintenant, il t'en reste ${un(r)}.`, 'Combien en as-tu mangé ?'] },
];
const PARTAGES = [
  { e: '🍬', t: (n, d) => [`Il y a ${n} bonbons pour ${d} enfants.`] },
  { e: '🍓', t: (n, d) => [`Il y a ${n} fraises pour ${d} enfants.`] },
  { e: '🍪', t: (n, d) => [`Il y a ${n} biscuits pour ${d} enfants.`] },
];
const KIDS = ['👧', '👦', '🧒'];

/** Trois réponses : la bonne, et des voisines ou un nombre de l'énoncé. */
function options(N, traps = [], max = 10) {
  const ok = x => x >= 0 && x <= max && x !== N;
  const trap = shuffle(traps.filter(ok)).slice(0, 1);
  const near = sample([N - 2, N - 1, N + 1, N + 2].filter(x => ok(x) && !trap.includes(x)), 2 - trap.length);
  return [N, ...trap, ...near].sort((a, b) => a - b);
}

/** Choisit un problème : sorte, quantités, réponse, phrases. */
function draw(lvl) {
  const kind = { 1: ['retrait', 'retrait', 'ajout'], 2: ['retrait', 'retrait', 'ajout'], 3: ['partage'], 4: ['retrait', 'ajout', 'parti', 'parti'], 5: ['retrait', 'ajout', 'parti'] }[lvl];
  const type = pick(kind);
  if (type === 'partage') {
    const d = pick([2, 2, 3]);
    const each = randInt(2, d === 2 ? 5 : 3);
    const n = d * each;
    const s = pick(PARTAGES);
    return { type, e: s.e, n, d, answer: each, traps: [d], text: [...s.t(n, d), 'Chacun doit en avoir autant.', 'Combien en aura chaque enfant ?'] };
  }
  const big = lvl === 5; // de 11 à 20, en ajoutant ou en retirant 9 au plus
  const total = big ? randInt(11, 20) : lvl === 1 ? randInt(3, 5) : randInt(5, 10);
  if (type === 'ajout') {
    const s = pick(AJOUTS);
    const n = big ? total - randInt(2, 9) : randInt(2, total - 1);
    const k = total - n;
    return { type, e: s.e, n, k, answer: total, traps: [], text: s.t(n, k) };
  }
  const k = big ? randInt(2, 9) : randInt(1, total - 1);
  if (type === 'retrait') {
    const s = pick(RETRAITS);
    return { type, e: s.e, n: total, k, answer: total - k, traps: [k], text: s.t(total, k) };
  }
  const s = pick(PARTIS);
  return { type, e: s.e, n: total, k, answer: k, traps: [total - k], text: s.t(total, total - k) };
}

/** Les objets d'un retrait ou d'un ajout. `act` : l'enfant barre lui-même. */
function objects(ctx, p, act) {
  const n = p.type === 'ajout' ? p.n + p.k : p.n;
  const items = Array.from({ length: n }, (_, i) => {
    const late = p.type === 'ajout' && i >= p.n;
    const b = el(act ? 'button' : 'span', {
      class: `pb-item${late ? ' late' : ''}`,
      onClick: act && (() => {
        if (b.classList.contains('gone')) b.classList.remove('gone');
        else if (gone().length < p.k) b.classList.add('gone');
        else return;
        ctx.sfx.tap();
      }),
    }, p.e);
    return b;
  });
  const gone = () => items.filter(b => b.classList.contains('gone'));
  return {
    node: el('div', { class: 'pb-items' }, items),
    /** Montre ce qui se passe : les objets arrivent, ou sont barrés. */
    finish() {
      if (p.type === 'ajout') items.forEach(b => b.classList.remove('late'));
      else for (let i = n - 1; i >= 0 && gone().length < p.k; i--) items[i].classList.add('gone');
    },
  };
}

/** Les objets d'un partage : en toucher un le donne à l'enfant suivant. */
function sharing(ctx, p) {
  const plates = KIDS.slice(0, p.d).map(k => el('div', { class: 'pb-plate' }, el('span', { class: 'pb-kid' }, k)));
  let turn = 0;
  const give = b => {
    plates[turn++ % p.d].append(el('span', { class: 'pb-given' }, p.e));
    b.classList.add('given');
  };
  const items = Array.from({ length: p.n }, () => {
    const b = el('button', {
      class: 'pb-item',
      onClick: () => { if (!b.classList.contains('given')) { give(b); ctx.sfx.tap(); } },
    }, p.e);
    return b;
  });
  return {
    node: el('div', { class: 'pb-share' }, el('div', { class: 'pb-items' }, items), el('div', { class: 'pb-plates' }, plates)),
    finish() { items.filter(b => !b.classList.contains('given')).forEach(give); },
  };
}

/** Niveaux 4 et 5 : seulement les nombres de l'histoire. */
function numbers(p) {
  const chip = (n, sign = '') => el('span', { class: 'pb-chip' }, `${sign}${n} `, el('span', {}, p.e));
  const parts = p.type === 'parti' ? [chip(p.n), el('span', {}, '➜'), chip(p.n - p.k)]
    : [chip(p.n), chip(p.k, p.type === 'ajout' ? '+ ' : '− ')];
  return el('div', { class: 'pb-chips' }, parts);
}

const HELP = {
  retrait: 'Compte ceux qui ne sont pas barrés.',
  ajout: 'Compte-les tous ensemble.',
  parti: 'Compte ceux qui sont barrés.',
  partage: "Compte ce qu'a un seul enfant.",
};

function conclusion(p) {
  if (p.type === 'retrait') return `${p.n} moins ${p.k}, ça fait ${p.answer} !`;
  if (p.type === 'ajout') return `${p.n} plus ${p.k}, ça fait ${p.answer} !`;
  if (p.type === 'parti') return `${p.answer}, et encore ${p.n - p.k}, ça fait ${p.n} !`;
  return `Chaque enfant en a ${p.answer} !`;
}

export default {
  id: 'problemes',
  title: 'Les petits problèmes',
  emoji: '🍬',
  color: '#c2185b',
  grades: ['GS', 'CP'],
  maxLevel: 5,
  questions: 5,
  startLevel: g => ({ GS: 1, CP: 2 }[g] ?? 1),

  play(ctx) {
    const lvl = ctx.level;
    const p = draw(lvl);
    const act = lvl === 3 || (lvl === 2 && p.type === 'retrait');
    const scene = p.type === 'partage' ? sharing(ctx, p) : objects(ctx, p, act);
    const box = el('div', { class: 'pb-scene' }, lvl >= 4 ? numbers(p) : scene.node);
    ctx.stage.append(box);

    const [start, event, question] = p.text;
    const hint = lvl === 3 ? 'Touche-les pour les partager.' : act ? 'Touche ceux que tu enlèves.' : null;
    let telling = 0; // une réponse de l'enfant interrompt l'histoire
    const tell = async () => {
      const my = ++telling;
      await ctx.say(start);
      if (!ctx.alive || my !== telling) return;
      if (!act && lvl < 4) scene.finish();
      await ctx.sayAll([event, hint, question]);
    };
    ctx.setReplay(tell);
    tell();

    return ctx.choice({
      items: options(p.answer, p.traps, lvl === 5 ? 20 : 10),
      cardClass: 'num',
      render: x => String(x),
      isCorrect: x => x === p.answer,
      onGood: () => {
        telling++;
        box.replaceChildren(scene.node);
        scene.finish();
        return ctx.praise(conclusion(p));
      },
      onWrong: () => {
        telling++;
        box.replaceChildren(scene.node);
        scene.finish();
        return ctx.retry('Regarde bien.', HELP[p.type]);
      },
    });
  },
};
