import { SYLLABLE_WORDS, CLEAR_WORDS } from '../data.js';
import { el, pick, randInt, sample, sleep, animate } from '../ui.js';

const nb = n => (n === 1 ? 'une syllabe' : `${n} syllabes`);

/** Niveau 6 : trouver, parmi trois images, le mot qui a le nombre de syllabes demandé. */
function findWord(ctx) {
  const items = sample([1, 2, 3, 4], 3).map(k => pick(SYLLABLE_WORDS.filter(w => w.s.length === k)));
  const target = pick(items);
  const n = target.s.length;
  let buttons = [];
  let asking = 0; // toute réponse de l'enfant interrompt l'énumération des images
  const ask = async () => {
    const my = ++asking;
    buttons.forEach(b => b.classList.remove('focus'));
    await ctx.say(`Quel mot a ${nb(n)} ?`);
    for (let i = 0; i < items.length; i++) {
      if (!ctx.alive || my !== asking) break;
      buttons[i].classList.add('focus');
      await ctx.say(items[i].w);
      buttons[i].classList.remove('focus');
      await sleep(150);
    }
  };
  ctx.stage.append(el('div', { class: 'dots' }, target.s.map(() => el('span', { class: 'dot on' }))));
  ctx.setReplay(ask);
  return ctx.choice({
    items,
    render: x => x.e,
    isCorrect: x => x === target,
    onReady: b => { buttons = b; ask(); },
    onGood: () => { asking++; return ctx.praise(`${target.w} : ${nb(n)} !`); },
    onWrong: x => { asking++; return ctx.retry(`Non : ${x.w}, ça fait ${nb(x.s.length)}.`); },
  });
}

export default {
  id: 'syllabes',
  title: 'Les syllabes',
  emoji: '👏',
  color: '#ff9800',
  grades: ['MS', 'GS', 'CP'],
  maxLevel: 6,
  questions: 5,
  startLevel: g => ({ MS: 1, GS: 1, CP: 2 }[g] ?? 1),

  play(ctx) {
    if (ctx.level === 6) return findWord(ctx);
    return new Promise(resolve => {
      const silent = ctx.level === 5; // Pilou ne dit pas le mot : l'enfant le trouve dans sa tête
      const [minS, maxS] = [[1, 2], [1, 3], [1, 4], [3, 4], [2, 4]][ctx.level - 1];
      const k = randInt(minS, maxS);
      const word = pick(SYLLABLE_WORDS.filter(w => w.s.length === k && (!silent || CLEAR_WORDS.has(w.w))));
      let taps = 0;
      let tries = 0;
      let busy = false;

      const pic = el('button', { class: 'card big-pic', onClick: () => ctx.say(word.w) }, word.e);
      const dots = el('div', { class: 'dots' });
      const drum = el('button', {
        class: 'drum',
        'aria-label': 'Taper',
        onClick: () => {
          if (busy || taps >= 6) return;
          taps++;
          ctx.sfx.clap();
          animate(drum, 'hit');
          dots.append(el('span', { class: 'dot on' }));
        },
      }, '👏');
      const clear = el('button', { class: 'btn-round', 'aria-label': 'Effacer', onClick: () => { if (!busy) reset(); } }, '↺');
      const ok = el('button', { class: 'btn-round ok', 'aria-label': 'Valider', onClick: validate }, '✔');

      function reset() { taps = 0; dots.replaceChildren(); }

      async function demo() {
        dots.replaceChildren(...word.s.map(() => el('span', { class: 'dot' })));
        for (let i = 0; i < word.s.length; i++) {
          if (!ctx.alive) return;
          dots.children[i].classList.add('on');
          ctx.sfx.clap();
          animate(drum, 'hit');
          await ctx.say(word.s[i]);
          await sleep(250);
        }
      }

      async function validate() {
        if (busy || taps === 0) return;
        busy = true;
        if (taps === word.s.length) {
          ctx.sfx.good();
          await demo();
          await ctx.praise(`${word.w} : ${nb(k)} !`);
          resolve({ firstTry: tries === 0 });
          return;
        }
        tries++;
        if (tries === 1) {
          await ctx.retry('Essaie encore !', `Écoute bien : ${word.w}.`);
          reset();
          busy = false;
        } else {
          ctx.sfx.oops();
          await ctx.say('Écoute bien, on tape ensemble.');
          await demo();
          await ctx.say(`${word.w} : ${nb(k)}.`);
          resolve({ firstTry: false });
        }
      }

      const ask = () => ctx.say(silent
        ? "Regarde l'image, et dis le mot tout seul. Tape une fois pour chaque syllabe !"
        : `Écoute : ${word.w}. Tape une fois pour chaque syllabe !`);
      ctx.setReplay(silent ? ask : () => ctx.say(word.w));
      ask();
      ctx.stage.append(pic, dots, el('div', { class: 'row' }, clear, drum, ok));
    });
  },
};
