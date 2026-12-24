import { ANIMALS, OBJECTS } from '../data.js';
import { el, sample, shuffle, sleep } from '../ui.js';
import { activityState, save } from '../storage.js';

/** Nombre de paires de chaque niveau. */
export const PAIRS = [2, 3, 4, 6, 8, 10, 12, 15];

/** Choisit le nombre de colonnes qui donne les plus grandes cartes dans la place disponible. */
function fit(grid, n) {
  const stage = grid.parentNode;
  const w = stage.clientWidth;
  // Sous la barre du haut et le compteur, avec une petite marge en bas.
  const h = innerHeight - stage.getBoundingClientRect().top - grid.previousSibling.offsetHeight - 36;
  const gap = Math.max(6, Math.min(16, Math.min(innerWidth, innerHeight) * 0.02));
  let best = { size: 0 };
  for (let cols = 2; cols <= n / 2; cols++) {
    if (n % cols) continue;
    const rows = n / cols;
    const size = Math.min(170, (w - gap * (cols - 1)) / cols, (h - gap * (rows - 1)) / rows);
    if (size > best.size) best = { size, cols };
  }
  grid.style.setProperty('--cols', best.cols);
  grid.style.setProperty('--size', `${Math.floor(best.size)}px`);
  grid.style.setProperty('--gap', `${gap}px`);
}

/**
 * Une partie de memory. `deck` : les cartes mélangées, { key, render(), found }.
 * Deux cartes de même `key` vont ensemble ; `found` est dit quand on trouve la paire,
 * `missed(a, b)` (facultatif) quand les deux cartes ne vont pas ensemble.
 */
export function playPairs(ctx, activity, { deck, record, question, missed }) {
  const pairs = deck.length / 2;
  return new Promise(resolve => {
    let first = null;
    let lock = false;
    let found = 0;
    let mistakes = 0;
    let moves = 0; // un coup = deux cartes retournées
    // Le record (le moins de coups) est gardé pour chaque nombre de cartes, ou chaque niveau.
    const records = (activityState(ctx.profile, activity).best ??= {});
    const counter = el('div', { class: 'moves' });
    const showMoves = () => {
      const best = records[record];
      counter.replaceChildren(`👆 ${moves} coup${moves > 1 ? 's' : ''}`, best ? el('span', { class: 'best' }, `🏆 ${best}`) : '');
    };
    showMoves();

    const ask = () => ctx.say(question);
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
          moves++;
          showMoves();
          if (a.item.key === item.key) {
            a.card.classList.add('matched');
            card.classList.add('matched');
            ctx.sfx.good();
            found++;
            if (found === pairs) {
              const previous = records[record];
              const beaten = previous && moves < previous;
              if (!previous || beaten) {
                records[record] = moves;
                save();
                showMoves();
              }
              await ctx.say(item.found);
              await sleep(300);
              await ctx.praise('Tu as trouvé toutes les paires !', `En ${moves} coups !`, beaten && 'Nouveau record !');
              // Les premiers retournements sont forcément au hasard : on tolère une erreur par paire, plus une
              // (et un peu plus au-delà de 16 cartes).
              resolve({ firstTry: mistakes <= (pairs > 8 ? pairs * 1.5 : pairs + 1) });
            } else {
              ctx.say(item.found);
            }
          } else {
            mistakes++;
            lock = true;
            await Promise.all([sleep(1000), missed && ctx.say(missed(a.item, item))]);
            a.card.classList.remove('flipped');
            card.classList.remove('flipped');
            lock = false;
          }
        },
      },
      el('span', { class: 'face back' }, '🦉'),
      el('span', { class: 'face front' }, item.render()));
      return card;
    });
    const grid = el('div', { class: 'mgrid' }, cards);
    ctx.stage.append(counter, grid);
    const refit = () => { if (grid.isConnected) fit(grid, deck.length); else removeEventListener('resize', refit); };
    addEventListener('resize', refit);
    refit();
  });
}

const memory = {
  id: 'memory',
  title: 'Memory',
  emoji: '🃏',
  color: '#7e57c2',
  grades: ['TPS', 'PS', 'MS', 'GS', 'CP'],
  maxLevel: PAIRS.length,
  questions: 1,
  levelUpAfter: 1, // une seule partie par séance : une partie réussie suffit pour ajouter des cartes
  startLevel: g => ({ TPS: 1, PS: 2, MS: 3, GS: 3, CP: 4 }[g] ?? 1),

  play(ctx) {
    const cards = sample([...ANIMALS, ...OBJECTS], PAIRS[ctx.level - 1]).map(x => ({ key: x.name, found: x.name, render: () => x.e }));
    const deck = shuffle([...cards, ...cards]);
    return playPairs(ctx, memory, { deck, record: deck.length, question: 'Retourne les cartes et trouve les paires !' });
  },
};

export default memory;
