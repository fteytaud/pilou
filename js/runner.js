// Déroulement d'une séance : N questions, puis récompense. Le niveau s'adapte tout seul.
import { el, sleep, pick, confetti, animate } from './ui.js';
import { say, sayAll, stop } from './speech.js';
import { sfx } from './sound.js';
import { activityState, countSession, save } from './storage.js';

export const PRAISE = ['Bravo !', 'Super !', 'Génial !', 'Bien joué !', 'Youpi !', 'Excellent !', 'Magnifique !'];
export const RETRY = ['Essaie encore !', 'Presque ! Essaie encore.', 'Oups ! Regarde bien.'];

/**
 * `levelUpAfter` réussites d'affilée (3 par défaut) : niveau +1. 2 difficultés d'affilée : niveau -1.
 * Renvoie 'up', 'down' ou null.
 */
function adapt(st, firstTry, activity) {
  st.total++;
  if (firstTry) {
    st.correct++;
    st.streak++;
    st.struggles = 0;
    if (st.streak >= (activity.levelUpAfter ?? 3) && st.level < activity.maxLevel) { st.level++; st.streak = 0; return 'up'; }
  } else {
    st.streak = 0;
    st.struggles++;
    if (st.struggles >= 2 && st.level > 1) { st.level--; st.struggles = 0; return 'down'; }
  }
  return null;
}

async function levelUpBanner(stage) {
  sfx.win();
  confetti(30);
  const banner = el('div', { class: 'levelup' }, '⬆️ Niveau supérieur !');
  stage.append(banner);
  await say('Bravo ! Ça devient plus difficile !');
  await sleep(300);
  banner.remove();
}

/** Annonce le jeu suivant pendant un parcours. */
async function stepBanner(stage, game) {
  const banner = el('div', { class: 'levelup step' }, el('span', {}, game.emoji), ' ', game.title);
  stage.replaceChildren(banner);
  sfx.flip();
  await say(game.title);
  await sleep(400);
  banner.remove();
}

/**
 * Une séance. Si l'activité a un `plan(profile)` (le parcours), chaque question vient
 * du jeu indiqué, avec le niveau propre à ce jeu.
 */
export function runSession({ activity, profile, root, onDone, onExit }) {
  const st = activityState(profile, activity);
  const steps = activity.plan?.(profile);
  const total = steps?.length ?? activity.questions ?? 5;
  let alive = true;
  let replay = null;

  const stars = Array.from({ length: total }, () => el('span', { class: 'star' }));
  const stage = el('div', { class: 'stage' });
  const exit = () => { alive = false; stop(); onExit(); };

  const screenEl = el('div', { class: 'screen activity', style: { '--accent': activity.color } },
    el('header', { class: 'topbar' },
      el('button', { class: 'btn-round', 'aria-label': 'Quitter', onClick: exit }, '✖'),
      el('div', { class: 'stars' }, stars),
      el('button', { class: 'mascot', 'aria-label': 'Réécouter', onClick: () => replay?.() },
        '🦉', el('span', { class: 'badge' }, '🔊'))),
    stage);
  root.replaceChildren(screenEl);

  const ctx = {
    stage,
    profile,
    level: st.level,
    sfx,
    get alive() { return alive; },
    say: text => (alive ? say(text) : Promise.resolve()),
    sayAll: (parts, pause) => (alive ? sayAll(parts, pause) : Promise.resolve()),
    setReplay(fn) { replay = fn; },
    async praise(...extra) {
      sfx.good();
      confetti(14);
      await ctx.sayAll([pick(PRAISE), ...extra]);
    },
    async retry(...extra) {
      sfx.oops();
      await ctx.sayAll(extra.length ? extra : [pick(RETRY)]);
    },
    choice: opts => choice(ctx, opts),
  };

  (async () => {
    let leveledUp = false;
    await sleep(300);
    for (let i = 0; i < total; i++) {
      if (!alive) return;
      const game = steps?.[i] ?? activity;
      const gst = activityState(profile, game);
      if (steps && game !== steps[i - 1]) {
        screenEl.style.setProperty('--accent', game.color);
        delete stage.dataset.q; // chaque jeu repart de sa première question
        await stepBanner(stage, game);
        if (!alive) return;
      }
      ctx.level = gst.level;
      stage.replaceChildren();
      replay = null;
      const res = await game.play(ctx);
      if (!alive) return;
      stars[i].classList.add(res.firstTry ? 'gold' : 'silver');
      animate(stars[i], 'pop');
      const change = adapt(gst, res.firstTry, game);
      if (steps && steps[i + 1] !== game) gst.sessions++;
      save();
      await sleep(500);
      if (change === 'up') {
        leveledUp = true;
        // En fin de séance, c'est l'écran de récompense qui l'annonce.
        if (i < total - 1 && alive) await levelUpBanner(stage);
      }
    }
    if (!alive) return;
    st.sessions++;
    countSession(profile);
    onDone({ leveledUp });
  })();
}

/**
 * Question à choix : l'enfant touche une carte.
 * - mauvaise réponse : la carte se grise ; après `hintAfter` erreurs, la bonne carte clignote.
 * Résout { firstTry } quand la bonne carte est touchée.
 */
function choice(ctx, { items, render, isCorrect, cols, cardClass = '', onGood, onWrong, onReady, hintAfter = 2 }) {
  return new Promise(resolve => {
    let tries = 0;
    let done = false;
    const grid = el('div', { class: 'choices', style: { '--cols': cols ?? items.length } });
    const buttons = items.map(item => {
      const b = el('button', {
        class: `card choice ${cardClass}`,
        onClick: async () => {
          if (done || b.classList.contains('wrong')) return;
          if (isCorrect(item)) {
            done = true;
            b.classList.add('right');
            grid.classList.add('locked');
            await (onGood ? onGood(item) : ctx.praise());
            resolve({ firstTry: tries === 0 });
          } else {
            tries++;
            b.classList.add('wrong');
            if (tries >= hintAfter) buttons[items.findIndex(isCorrect)].classList.add('hint');
            await (onWrong ? onWrong(item) : ctx.retry());
          }
        },
      }, render(item));
      return b;
    });
    grid.append(...buttons);
    ctx.stage.append(grid);
    onReady?.(buttons);
  });
}
