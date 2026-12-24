// Jeu générique « quelle image a le même son que le modèle ? » (son initial, rimes…).
// `round(level)` (facultatif) choisit les groupes, les phrases et le nombre d'images `n` de chaque question.
// Deux groupes de même clé `k` se ressemblent trop (bateau / vélo) : on ne les propose jamais ensemble.
import { el, sample, shuffle, pick, sleep } from '../ui.js';

export function soundMatch({ round, groups: allGroups, question: q, good: g, wrong: w, ...meta }) {
  return {
    maxLevel: 4,
    questions: 5,
    ...meta,

    play(ctx) {
      const { groups, question, good, wrong, n } = round?.(ctx.level)
        ?? { groups: allGroups, question: q, good: g, wrong: w, n: [2, 3, 4, 6][ctx.level - 1] };
      const group = pick(groups);
      const [model, answer] = sample(group.words, 2);
      const others = sample(groups.filter(o => o !== group && (!o.k || o.k !== group.k)), n - 1).map(g => pick(g.words));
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
        cols: { 4: 2, 6: 3 }[items.length] ?? items.length,
        render: x => x.e,
        isCorrect: x => x === answer,
        onReady: b => { buttons = b; ask(); },
        onGood: () => { asking++; return ctx.praise(good(model, answer, group)); },
        onWrong: x => { asking++; return ctx.retry(wrong(model, x, group)); },
      });
    },
  };
}
