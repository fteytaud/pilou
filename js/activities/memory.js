import { ANIMALS, OBJECTS } from '../data.js';
import { el, sample, shuffle, sleep } from '../ui.js';

const LAYOUT = { 4: [2, 2], 6: [3, 2], 8: [4, 2], 12: [4, 3], 16: [4, 4] };

export default {
  id: 'memory',
  title: 'Memory',
  emoji: '🃏',
  color: '#7e57c2',
  grades: ['TPS', 'PS', 'MS', 'GS', 'CP'],
  maxLevel: 5,
  questions: 1,
  levelUpAfter: 1, // une seule partie par séance : une partie réussie suffit pour ajouter des cartes
  startLevel: g => ({ TPS: 1, PS: 2, MS: 3, GS: 3, CP: 4 }[g] ?? 1),

  play(ctx) {
    return new Promise(resolve => {
      const pairs = [2, 3, 4, 6, 8][ctx.level - 1];
      const chosen = sample([...ANIMALS, ...OBJECTS], pairs);
      const deck = shuffle([...chosen, ...chosen]);
      const [cols, rows] = LAYOUT[deck.length];
      let first = null;
      let lock = false;
      let found = 0;
      let mistakes = 0;

      const ask = () => ctx.say('Retourne les cartes et trouve les paires !');
      ctx.setReplay(ask);
      ask();

      const cards = deck.map(item => {
        const card = el('button', {
          class: 'mcard',
          onClick: async () => {
            if (lock || card.classList.contains('flipped')) return;
            card.classList.add('flipped');
            ctx.sfx.flip();
            if (!first) { first = { card, item }; return; }
            const a = first;
            first = null;
            if (a.item === item) {
              a.card.classList.add('matched');
              card.classList.add('matched');
              ctx.sfx.good();
              found++;
              if (found === pairs) {
                await ctx.say(item.name);
                await sleep(300);
                await ctx.praise('Tu as trouvé toutes les paires !');
                // Les premiers retournements sont forcément au hasard : on tolère une erreur par paire, plus une.
                resolve({ firstTry: mistakes <= pairs + 1 });
              } else {
                ctx.say(item.name);
              }
            } else {
              mistakes++;
              lock = true;
              await sleep(1000);
              a.card.classList.remove('flipped');
              card.classList.remove('flipped');
              lock = false;
            }
          },
        },
        el('span', { class: 'face back' }, '🦉'),
        el('span', { class: 'face front' }, item.e));
        return card;
      });
      ctx.stage.append(el('div', { class: 'mgrid', style: { '--cols': cols, '--rows': rows } }, cards));
    });
  },
};
