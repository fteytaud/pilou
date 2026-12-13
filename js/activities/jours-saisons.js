// Les jours et les saisons : la comptine de la semaine, hier et demain, « dans deux jours »,
// les saisons et les mois. On alterne une question sur les jours et une sur les saisons (ou les mois).
// L'enfant ne sait pas lire : Pilou dit chaque réponse en l'allumant.
import { el, pick, randInt, sample, shuffle, sleep } from '../ui.js';

const DAYS = ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi', 'dimanche'];
const MONTHS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
const SEASONS = [
  { w: 'printemps', le: 'le printemps', e: '🌷', clues: [['🐦', 'Les fleurs poussent, et les oiseaux font leur nid.'], ['🐣', "C'est Pâques. On cherche les œufs dans le jardin."]] },
  { w: 'été', le: "l'été", e: '☀️', clues: [['🏖️', 'Il fait très chaud, et on se baigne dans la mer.'], ['🍦', 'Ce sont les grandes vacances, et on mange des glaces.']] },
  { w: 'automne', le: "l'automne", e: '🍂', clues: [['🌳', 'Les feuilles deviennent orange, et elles tombent des arbres.'], ['🌰', 'On ramasse des châtaignes et des champignons dans la forêt.']] },
  { w: 'hiver', le: "l'hiver", e: '⛄', clues: [['🧣', 'Il neige, et on met un bonnet, une écharpe et des gants.'], ['🎄', "C'est Noël. On décore le sapin."]] },
];
const at = (list, i) => list[(i + list.length * 2) % list.length];

/**
 * Pose la question, puis nomme chaque réponse. Toute réponse de l'enfant interrompt Pilou.
 * intro(active) : ce qui se dit avant (facultatif) ; say(x) : le nom d'une réponse.
 */
function ask(ctx, { intro, q, items, cols, say, render, cardClass, isCorrect, good, wrong }) {
  let buttons = [];
  let asking = 0;
  const tell = async () => {
    const my = ++asking;
    const active = () => ctx.alive && my === asking;
    buttons.forEach(b => b.classList.remove('focus'));
    if (intro) await intro(active);
    if (active()) await ctx.say(q);
    for (let i = 0; i < items.length && active(); i++) {
      buttons[i].classList.add('focus');
      await ctx.say(say(items[i]));
      buttons[i].classList.remove('focus');
      await sleep(120);
    }
  };
  ctx.setReplay(tell);
  return ctx.choice({
    items,
    cols: cols ?? items.length,
    cardClass,
    render,
    isCorrect,
    onReady: b => { buttons = b; tell(); },
    onGood: x => { asking++; return ctx.praise(good(x)); },
    onWrong: x => { asking++; return ctx.retry(...wrong(x)); },
  });
}

/** La semaine en sept cases (initiales) ; `today` est entouré. */
function week(ctx, today) {
  const cells = DAYS.map((d, i) => el('span', { class: i === today ? 'today' : '' }, d[0].toUpperCase()));
  ctx.stage.append(el('div', { class: 'week', 'aria-hidden': 'true' }, cells));
  return cells;
}

function dayQuestion(ctx) {
  const lvl = ctx.level;
  const t = lvl === 1 ? randInt(1, 5) : randInt(0, 6);
  const today = DAYS[t];
  // step : de combien de jours on se déplace.
  const step = lvl <= 2 ? 1 : lvl === 3 ? pick([1, -1]) : pick([2, -2, 2, -2, 3]);
  const answer = at(DAYS, t + step);
  const cells = week(ctx, lvl === 1 ? -1 : t);

  const n = { 2: 'deux', 3: 'trois' }[Math.abs(step)];
  const when = step === 1 ? 'Demain' : step === -1 ? 'Hier' : step > 0 ? `Dans ${n} jours` : `Il y a ${n} jours`;
  const verb = step > 0 ? 'ce sera' : "c'était";
  const q = lvl === 1 ? 'Et après ?' : lvl === 2 ? `Quel jour vient après ${today} ?`
    : `Aujourd'hui, c'est ${today}. ${when}, ${verb} quel jour ?`;
  const help = step === 1 ? `Cherche le jour juste après ${today}.` : step === -1 ? `Hier, c'est le jour juste avant ${today}.`
    : step > 0 ? `Avance de ${n} jours après ${today}.` : `Recule de ${n} jours avant ${today}.`;

  return ask(ctx, {
    intro: lvl === 1 && (async active => {
      for (let i = 0; i <= t && active(); i++) {
        cells[i].classList.add('lit');
        await ctx.say(DAYS[i]);
      }
    }),
    q,
    items: shuffle([answer, ...sample(DAYS.filter(d => d !== answer && d !== today), 2)]),
    say: d => d,
    cardClass: 'word-card',
    render: d => d,
    isCorrect: d => d === answer,
    good: () => {
      cells[DAYS.indexOf(answer)].classList.add('lit');
      return lvl <= 2 ? `Après ${today}, c'est ${answer}.` : `${when}, ${verb} ${answer}.`;
    },
    wrong: () => ['Écoute bien les jours :', `${DAYS.join(', ')}.`, help],
  });
}

const seasonCards = {
  cols: 2,
  say: s => s.le,
  cardClass: 'word-card season',
  render: s => el('span', { class: 'season-in' }, el('span', {}, s.e), el('small', {}, s.w)),
};

/** « Il neige… C'est quelle saison ? » */
function seasonClue(ctx) {
  const s = pick(SEASONS);
  const [e, text] = pick(s.clues);
  ctx.stage.append(el('div', { class: 'card model-card', 'aria-hidden': 'true' }, e));
  return ask(ctx, {
    ...seasonCards,
    items: shuffle(SEASONS),
    q: `${text} C'est quelle saison ?`,
    isCorrect: x => x === s,
    good: () => `Oui, c'est ${s.le} !`,
    wrong: x => [`Non, ce n'est pas ${x.le}.`, text],
  });
}

/** « Quelle saison vient après l'hiver ? » */
function seasonOrder(ctx, step) {
  const i = randInt(0, 3);
  const from = SEASONS[i];
  const s = at(SEASONS, i + step);
  const word = step > 0 ? 'après' : 'avant';
  ctx.stage.append(el('div', { class: 'card model-card', 'aria-hidden': 'true' }, from.e));
  return ask(ctx, {
    ...seasonCards,
    cols: 3,
    items: shuffle(SEASONS.filter(x => x !== from)),
    q: `Quelle saison vient juste ${word} ${from.le} ?`,
    isCorrect: x => x === s,
    good: () => `Juste ${word} ${from.le}, c'est ${s.le}.`,
    wrong: () => ['Écoute bien les saisons :', "le printemps, l'été, l'automne, l'hiver, et encore le printemps."],
  });
}

/** « Quel mois vient après mars ? » */
function monthQuestion(ctx) {
  const i = randInt(0, 11);
  const step = pick([1, 1, -1]);
  const word = step > 0 ? 'après' : 'avant';
  const from = MONTHS[i];
  const answer = at(MONTHS, i + step);
  ctx.stage.append(el('div', { class: 'month', 'aria-hidden': 'true' }, '🗓️ ', from));
  return ask(ctx, {
    q: `Quel mois vient juste ${word} ${from} ?`,
    items: shuffle([answer, ...sample([i - step, i + 2 * step, i + 3 * step].map(k => at(MONTHS, k)), 2)]),
    say: m => m,
    cardClass: 'word-card',
    render: m => m,
    isCorrect: m => m === answer,
    good: () => `Juste ${word} ${from}, c'est ${answer}.`,
    wrong: () => ['Écoute bien les mois :', `${[-2, -1, 0, 1, 2].map(k => at(MONTHS, i + k)).join(', ')}.`],
  });
}

export default {
  id: 'jours-saisons',
  title: 'Les jours et les saisons',
  emoji: '📅',
  color: '#00838f',
  grades: ['GS', 'CP'],
  maxLevel: 4,
  questions: 5,
  startLevel: g => ({ GS: 1, CP: 2 }[g] ?? 1),

  play(ctx) {
    const i = Number(ctx.stage.dataset.q ?? 0);
    ctx.stage.dataset.q = i + 1;
    if (i % 2 === 0) return dayQuestion(ctx);
    if (ctx.level === 4) return monthQuestion(ctx);
    if (ctx.level === 3) return seasonOrder(ctx, pick([1, -1]));
    return ctx.level === 2 && Math.random() < 0.5 ? seasonOrder(ctx, 1) : seasonClue(ctx);
  },
};
