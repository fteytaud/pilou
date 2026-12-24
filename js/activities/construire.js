// Le mot à construire : toucher les lettres mélangées dans l'ordre pour écrire le mot de l'image.
// D'abord en recopiant un modèle, puis sans modèle, en écoutant le mot.
import { BUILD_WORDS, LETTER_NAMES } from '../data.js';
import { el, pick, sample, shuffle, sleep, animate } from '../ui.js';

// words : liste de BUILD_WORDS ; model : le mot est écrit au-dessus ; extra : lettres en trop.
const LEVELS = [
  { words: 'short', model: true, upper: true },
  { words: 'copy', model: true },
  { words: 'copy', model: true, cursive: true },
  { words: 'heard', model: false },
  { words: 'long', model: false, extra: 2 },
];

const name = l => LETTER_NAMES[l.toLowerCase()] ?? l.toLowerCase(); // é, è… se disent comme ils s'écrivent

export default {
  id: 'construire',
  title: 'Le mot à construire',
  emoji: '🧩',
  color: '#00838f',
  grades: ['GS', 'CP'],
  maxLevel: LEVELS.length,
  questions: 5,
  startLevel: g => ({ GS: 1, CP: 2 }[g] ?? 1),

  play(ctx) {
    const L = LEVELS[ctx.level - 1];
    // Jamais deux fois de suite le même mot.
    const word = pick(BUILD_WORDS[L.words].filter(x => x.w !== ctx.stage.dataset.word));
    ctx.stage.dataset.word = word.w;
    const text = L.upper ? word.w.toUpperCase() : word.w;
    const letters = [...text];
    const extra = L.extra ? sample([...'abcdefgilmnoprstuv'].filter(l => !letters.includes(l)), L.extra) : [];
    let order = shuffle([...letters, ...extra]);
    while (order.join('').startsWith(text)) order = shuffle(order); // jamais déjà dans l'ordre

    return new Promise(resolve => {
      let next = 0;
      let mistakes = 0;
      let here = 0; // erreurs sur la lettre en cours

      const model = L.model && letters.map(l => el('span', {}, l));
      const slots = letters.map(() => el('span', { class: 'build-slot' }));
      const line = el('div', { class: `build-line${L.cursive ? ' cursive' : ''}` }, slots);
      const mark = () => {
        slots.forEach((s, i) => s.classList.toggle('now', i === next));
        if (model) model.forEach((s, i) => s.classList.toggle('now', i === next));
      };

      const tiles = order.map(l => {
        const b = el('button', {
          class: `build-tile${L.cursive ? ' cursive' : ''}`,
          onClick: () => touch(l, b),
        }, el('span', {}, l));
        return b;
      });

      async function touch(l, b) {
        if (next >= letters.length || b.classList.contains('used')) return;
        if (l !== letters[next]) {
          mistakes++;
          here++;
          animate(b, 'shake');
          ctx.sfx.oops();
          if (here >= 2) tiles.find((t, i) => order[i] === letters[next] && !t.classList.contains('used')).classList.add('hint');
          ctx.sayAll([`Non, ça c'est la lettre ${name(l)}.`,
            L.model ? `Cherche la lettre ${name(letters[next])}.` : `Écoute bien : ${word.w}.`]);
          return;
        }
        b.classList.add('used');
        tiles.forEach(t => t.classList.remove('hint', 'shake'));
        slots[next].textContent = l;
        slots[next].classList.add('filled');
        next++;
        here = 0;
        mark();
        ctx.sfx.tap();
        if (next < letters.length) { ctx.say(name(l)); return; }
        await ctx.say(name(l));
        await sleep(200);
        // Le mot entier, d'un seul tenant (en cursive, les lettres s'attachent).
        line.classList.add('whole');
        line.replaceChildren(text);
        await ctx.praise(`Tu as écrit : ${word.w} !`);
        resolve({ firstTry: mistakes <= (L.model ? 0 : 1) });
      }

      const q = L.model
        ? `Écris le mot ${word.w}. Touche les lettres dans l'ordre, comme sur le modèle !`
        : `Écris le mot ${word.w}. Touche les lettres dans l'ordre !`;
      ctx.setReplay(() => ctx.say(q));
      ctx.say(q);
      mark();
      ctx.stage.append(
        el('div', { class: 'build-top' },
          el('button', { class: 'card build-pic', 'aria-label': word.w, onClick: () => ctx.say(word.w) }, word.e),
          model && el('div', { class: 'build-model' }, model)),
        line,
        el('div', { class: 'build-tiles' }, tiles));
    });
  },
};
