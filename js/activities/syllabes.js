import { SYLLABLE_WORDS } from '../data.js';
import { el, pick, randInt, sleep, animate } from '../ui.js';

const nb = n => (n === 1 ? 'une syllabe' : `${n} syllabes`);

export default {
  id: 'syllabes',
  title: 'Les syllabes',
  emoji: '👏',
  color: '#ff9800',
  grades: ['MS', 'GS', 'CP'],
  maxLevel: 3,
  questions: 5,
  startLevel: g => ({ MS: 1, GS: 1, CP: 2 }[g] ?? 1),

  play(ctx) {
    return new Promise(resolve => {
      const maxS = [2, 3, 4][ctx.level - 1];
      const k = randInt(1, maxS);
      const word = pick(SYLLABLE_WORDS.filter(w => w.s.length === k));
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

      const ask = () => ctx.say(`Écoute : ${word.w}. Tape une fois pour chaque syllabe !`);
      ctx.setReplay(() => ctx.say(word.w));
      ask();
      ctx.stage.append(pic, dots, el('div', { class: 'row' }, clear, drum, ok));
    });
  },
};
