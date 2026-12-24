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

async function carefulBanner(stage) {
  const banner = el('div', { class: 'levelup careful' }, '🤔 Prends ton temps !');
  stage.replaceChildren(banner);
  await say('Prends ton temps, et réfléchis avant de toucher. Si tu te trompes trop, tu perds un autocollant !');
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

// Répondre au hasard bloque les cartes un moment et fait perdre un autocollant (GS et CP seulement : les petits ont le droit de tâtonner).
const CAREFUL_GRADES = ['GS', 'CP', 'TOUT'];
const MAX_ERRORS = 0.8; // erreurs par question : 4 pour une séance de 5
const PAUSE = 3000; // après une erreur, les cartes ne répondent plus (ms)
const PER_QUESTION = 2; // au-delà, la bonne carte clignote déjà : on ne compte plus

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
  // Seules les questions à choix comptent : les jeux d'une seule partie n'ont pas assez de questions.
  const limit = CAREFUL_GRADES.includes(profile.grade) && total >= 4 ? Math.ceil(total * MAX_ERRORS) : Infinity;
  let errors = 0;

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
    let warned = false;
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
      ctx.wrong = 0;
      stage.replaceChildren();
      replay = null;
      const res = await game.play(ctx);
      if (!alive) return;
      errors += Math.min(ctx.wrong, PER_QUESTION);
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
      // Toujours un avertissement avant de perdre : une question ajoute au plus PER_QUESTION erreurs.
      if (!warned && errors >= limit - PER_QUESTION && errors < limit && i < total - 1 && alive) {
        warned = true;
        await carefulBanner(stage);
      }
    }
    if (!alive) return;
    st.sessions++;
    countSession(profile);
    onDone({ leveledUp, careless: errors >= limit });
  })();
}

/**
 * Question à choix : l'enfant touche une carte.
 * - mauvaise réponse : la carte se grise ; après `hintAfter` erreurs, la bonne carte clignote.
 * - en GS et CP, les cartes se bloquent un moment après une erreur : cliquer vite ne sert à rien.
 * Résout { firstTry } quand la bonne carte est touchée.
 */
function choice(ctx, { items, render, isCorrect, cols, cardClass = '', onGood, onWrong, onReady, hintAfter = 2 }) {
  return new Promise(resolve => {
    let tries = 0;
    let done = false;
    let paused = false;
    const pause = async () => {
      paused = true;
      grid.classList.add('paused');
      await sleep(PAUSE);
      paused = false;
      grid.classList.remove('paused');
    };
    const grid = el('div', { class: 'choices', style: { '--cols': cols ?? items.length } });
    const buttons = items.map(item => {
      const b = el('button', {
        class: `card choice ${cardClass}`,
        onClick: async () => {
          if (done || paused || b.classList.contains('wrong')) return;
          if (isCorrect(item)) {
            done = true;
            b.classList.add('right');
            grid.classList.add('locked');
            await (onGood ? onGood(item) : ctx.praise());
            resolve({ firstTry: tries === 0 });
          } else {
            tries++;
            ctx.wrong++;
            if (CAREFUL_GRADES.includes(ctx.profile.grade)) pause();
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
