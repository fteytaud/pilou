// Jeu générique « quelle image a le même son que le modèle ? » (son initial, rimes…).
import { el, sample, shuffle, pick, sleep } from '../ui.js';

export function soundMatch({ groups, question, good, wrong, ...meta }) {
  return {
    maxLevel: 3,
    questions: 5,
    ...meta,

    play(ctx) {
      const n = [2, 3, 4][ctx.level - 1];
      const group = pick(groups);
      const [model, answer] = sample(group.words, 2);
      const others = sample(groups.filter(g => g !== group), n - 1).map(g => pick(g.words));
      const items = shuffle([answer, ...others]);
      let buttons = [];
      let asking = 0; // toute réponse de l'enfant interrompt l'énumération des images

      // On nomme chaque image : l'enfant ne connaît pas forcément le mot (ex. 🍈 melon).
      const ask = async () => {
        const my = ++asking;
        buttons.forEach(b => b.classList.remove('focus'));
        await ctx.say(question(model));
        for (let i = 0; i < items.length; i++) {
          if (!ctx.alive || my !== asking) break;
          buttons[i].classList.add('focus');
          await ctx.say(items[i].w);
          buttons[i].classList.remove('focus');
          await sleep(150);
        }
      };

      ctx.stage.append(el('div', { class: 'model' },
        el('button', { class: 'card model-card', onClick: () => { asking++; ctx.say(model.w); } }, model.e),
        el('span', { class: 'model-ear' }, '👂')));
      ctx.setReplay(ask);

      return ctx.choice({
        items,
        cols: items.length === 4 ? 2 : items.length,
        render: x => x.e,
        isCorrect: x => x === answer,
        onReady: b => { buttons = b; ask(); },
        onGood: () => { asking++; return ctx.praise(good(model, answer)); },
        onWrong: x => { asking++; return ctx.retry(wrong(model, x)); },
      });
    },
  };
}
