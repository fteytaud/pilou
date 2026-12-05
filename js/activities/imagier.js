import { ANIMALS } from '../data.js';
import { el, sample, sleep, animate } from '../ui.js';

const ASK = 'Touche les animaux pour les entendre !';

export default {
  id: 'imagier',
  title: "L'imagier des animaux",
  emoji: '🐮',
  color: '#8d6e63',
  grades: ['TPS', 'PS'],
  maxLevel: 3,
  questions: 2,
  levelUpAfter: 2, // exploration sans erreur : une séance complète = plus d'animaux la fois suivante

  play(ctx) {
    return new Promise(resolve => {
      const n = [4, 6, 8][ctx.level - 1];
      const items = sample(ANIMALS, n);
      const seen = new Set();
      let finished = false;
      ctx.setReplay(() => ctx.say(ASK));
      ctx.say(ASK);
      const grid = el('div', { class: 'choices', style: { '--cols': n / 2 } },
        items.map(a => {
          const b = el('button', {
            class: 'card',
            onClick: async () => {
              if (finished) return;
              animate(b, 'boing');
              b.classList.add('seen');
              seen.add(a);
              ctx.sfx.tap();
              const talk = ctx.sayAll([`${a.name[0].toUpperCase()}${a.name.slice(1)}.`, a.cri], 100);
              if (seen.size === n) {
                finished = true;
                await talk;
                await sleep(300);
                await ctx.praise('Tu as écouté tous les animaux !');
                resolve({ firstTry: true });
              }
            },
          }, a.e);
          return b;
        }));
      ctx.stage.append(grid);
    });
  },
};
