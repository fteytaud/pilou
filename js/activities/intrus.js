// L'intrus : quatre images, dont une qui ne va pas avec les autres.
// D'abord par catégorie (des animaux et une voiture), puis à l'oreille (premier son, rime).
import { INITIAL_SOUNDS, RHYMES, INTRUS } from '../data.js';
import { pick, sample, shuffle, sleep } from '../ui.js';

const { groups: G, easy, normal, hard } = INTRUS;

// Sons trop proches pour être opposés à l'oreille.
const CLOSE = [['p', 'b'], ['t', 'd'], ['k', 'g'], ['f', 'v'], ['s', 'ch'], ['ch', 'j'], ['m', 'n'],
  ['on', 'an'], ['an', 'in'], ['on', 'in'], ['ille', 'eille'], ['i', 'ille']];
const close = (a, b) => CLOSE.some(([x, y]) => (x === a && y === b) || (x === b && y === a));

/** Trois images d'un groupe et une d'un autre. */
function byCategory(pairs) {
  const [a, b] = shuffle(pick(pairs)); // chaque paire se joue dans les deux sens
  const same = sample(G[a].items, 3);
  const odd = pick(G[b].items);
  return { same, odd, why: `Les autres ${G[a].say}.` };
}

/** Trois mots qui ont le même son, et un autre. */
function bySound(groups, verb) {
  const g = pick(groups.filter(x => x.words.length >= 3));
  const other = pick(groups.filter(x => x !== g && !close(x.son, g.son)));
  const word = x => ({ e: x.e, name: x.w });
  const same = sample(g.words, 3).map(word);
  return { same, odd: word(pick(other.words)), why: `${same.map(x => x.name).join(', ')} : ça ${verb} pareil !` };
}

const LEVELS = [
  { make: () => byCategory(easy) },
  { make: () => byCategory(normal) },
  { make: () => byCategory(hard) },
  { make: () => bySound(INITIAL_SOUNDS, 'commence'), q: 'Quel mot ne commence pas comme les autres ?', aloud: true },
  { make: () => bySound(RHYMES, 'finit'), q: 'Quel mot ne finit pas comme les autres ?', aloud: true },
];

export default {
  id: 'intrus',
  title: "L'intrus",
  emoji: '🔍',
  color: '#4527a0',
  grades: ['MS', 'GS', 'CP'],
  maxLevel: LEVELS.length,
  questions: 5,
  startLevel: g => ({ MS: 1, GS: 2, CP: 3 }[g] ?? 1),

  play(ctx) {
    const L = LEVELS[ctx.level - 1];
    const { same, odd, why } = L.make();
    const items = shuffle([...same, odd]);
    const q = L.q ?? "Trouve l'intrus : l'image qui ne va pas avec les autres !";
    let buttons = [];
    let asking = 0; // toute réponse de l'enfant interrompt l'énumération des mots
    const ask = async () => {
      const my = ++asking;
      buttons.forEach(b => b.classList.remove('focus'));
      await ctx.say(q);
      if (!L.aloud) return;
      for (let i = 0; i < items.length; i++) {
        if (!ctx.alive || my !== asking) break;
        buttons[i].classList.add('focus');
        await ctx.say(items[i].name);
        buttons[i].classList.remove('focus');
        await sleep(150);
      }
    };
    ctx.setReplay(ask);
    return ctx.choice({
      items,
      cols: 2,
      cardClass: 'intrus',
      render: x => x.e,
      isCorrect: x => x === odd,
      onReady: b => { buttons = b; ask(); },
      onGood: () => { asking++; return ctx.praise(`L'intrus, c'est ${L.aloud ? 'le mot ' : ''}${odd.name} !`, why); },
      onWrong: x => {
        asking++;
        return ctx.retry(`Non, ${L.aloud ? 'le mot ' : ''}${x.name} va avec deux autres images.`, L.aloud ? q : 'Trois images vont ensemble. Laquelle est différente ?');
      },
    });
  },
};
