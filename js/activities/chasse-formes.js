// La chasse aux formes : reconnaître carré, rectangle, triangle et disque quels que soient
// leur taille, leur couleur et leur sens (un carré posé sur la pointe reste un carré).
import { COLORS } from '../data.js';
import { el, pick, randInt, sample, shuffle, animate } from '../ui.js';

const pts = list => `<polygon points="${list.map(p => p.join(',')).join(' ')}"/>`;
const box = (w, h) => `<rect x="${50 - w / 2}" y="${50 - h / 2}" width="${w}" height="${h}"/>`;

// Tout tient dans un cercle de rayon 47 : on peut tourner les formes sans les couper.
const KINDS = {
  carre: { un: 'un carré', le: 'le carré', les: 'les carrés', why: 'Un carré a 4 côtés, tous pareils, et des coins bien droits.', draw: () => box(64, 64) },
  rectangle: { un: 'un rectangle', le: 'le rectangle', les: 'les rectangles', why: 'Un rectangle a 2 grands côtés et 2 petits.', draw: () => pick([box(84, 38), box(80, 46), box(88, 28)]) },
  triangle: {
    un: 'un triangle', le: 'le triangle', les: 'les triangles', why: 'Un triangle a 3 côtés.',
    draw: () => pts(pick([[[50, 4], [90, 73], [10, 73]], [[50, 4], [72, 88], [28, 88]], [[14, 22], [14, 78], [92, 78]], [[6, 62], [94, 62], [60, 26]]])),
  },
  disque: { un: 'un disque', le: 'le disque', les: 'les disques', why: 'Un disque est tout rond.', draw: () => '<circle cx="50" cy="50" r="40"/>' },
  losange: { un: 'un losange', draw: () => pts([[50, 4], [76, 50], [50, 96], [24, 50]]) },
  ovale: { un: 'un ovale', draw: () => '<ellipse cx="50" cy="50" rx="46" ry="25"/>' },
};
const BASIC = ['carre', 'rectangle', 'triangle', 'disque'];
// La forme qu'on risque de confondre avec celle qu'on cherche.
const TRAP = { carre: 'losange', rectangle: 'carre', triangle: 'losange', disque: 'ovale' };
const RIDDLES = {
  carre: ['J’ai 4 côtés, tous de la même longueur.', 'J’ai 4 coins et mes 4 côtés sont pareils.'],
  rectangle: ['J’ai 4 côtés : 2 grands et 2 petits.', 'J’ai 4 coins, et je suis plus long que large.'],
  triangle: ['J’ai 3 côtés.', 'J’ai seulement 3 coins.'],
  disque: ['Je n’ai pas de coin, et je suis tout rond.', 'Je n’ai aucun coin, et je roule comme une roue.'],
};
const PALETTE = COLORS.filter(c => !['blanc', 'jaune', 'gris'].includes(c.name));

/** Une forme dessinée, avec couleur, taille et orientation au hasard. */
function figure(kind) {
  const scale = pick([0.62, 0.8, 1]);
  const angle = pick([0, 20, 45, 70, 90, 110, 135, 160, 180, 200, 250, 300]);
  return el('span', {
    class: 'shape',
    html: `<svg viewBox="0 0 100 100" fill="${pick(PALETTE).hex}" aria-hidden="true"><g transform="rotate(${angle} 50 50) translate(50 50) scale(${scale}) translate(-50 -50)">${KINDS[kind].draw()}</g></svg>`,
  });
}

/** Niveaux 1 et 4 : une forme parmi quatre, nommée ou décrite par une devinette. */
function findOne(ctx) {
  const target = pick(BASIC);
  const K = KINDS[target];
  const q = ctx.level === 4 ? `${pick(RIDDLES[target])} Qui suis-je ?` : `Touche ${K.le} !`;
  ctx.setReplay(() => ctx.say(q));
  ctx.say(q);
  return ctx.choice({
    items: shuffle(BASIC),
    cols: 2,
    cardClass: 'figure',
    render: figure,
    isCorrect: k => k === target,
    onGood: () => ctx.praise(`C'est ${K.le} !`, ctx.level === 4 && K.why),
    onWrong: k => ctx.retry(`Non, ça c'est ${KINDS[k].un}.`, ctx.level === 4 ? q : K.why),
  });
}

/** Niveaux 2 et 3 : toucher toutes les formes d'une même famille. */
function findAll(ctx) {
  const target = pick(BASIC);
  const K = KINDS[target];
  const hard = ctx.level === 3;
  const total = hard ? 12 : 8;
  const n = hard ? randInt(3, 5) : randInt(2, 4);
  const others = (hard ? Object.keys(KINDS) : BASIC).filter(k => k !== target);
  const traps = hard ? [TRAP[target], TRAP[target]] : [];
  const fill = Array.from({ length: total - n - traps.length }, () => pick(others));
  const kinds = shuffle([...Array(n).fill(target), ...traps, ...fill]);
  const q = `Touche ${target === 'disque' ? 'tous les disques, ceux qui sont bien ronds' : `tous ${K.les}`} !`;

  return new Promise(resolve => {
    let left = n;
    let mistakes = 0;
    const cards = kinds.map(k => {
      const b = el('button', {
        class: 'card figure',
        onClick: async () => {
          if (!left || b.classList.contains('found') || b.classList.contains('wrong')) return;
          if (k !== target) {
            mistakes++;
            b.classList.add('wrong');
            // Après deux erreurs, une des formes cherchées clignote.
            if (mistakes >= 2) cards.find((c, i) => kinds[i] === target && !c.classList.contains('found')).classList.add('hint');
            ctx.retry(`Non, ça c'est ${KINDS[k].un}.`, K.why);
            return;
          }
          b.classList.remove('hint');
          b.classList.add('found');
          animate(b, 'pop');
          ctx.sfx.tap();
          left--;
          if (left) return;
          await ctx.praise(`Tu as trouvé ${K.les} !`);
          resolve({ firstTry: mistakes === 0 });
        },
      }, figure(k));
      return b;
    });
    ctx.stage.append(el('div', { class: `hunt n${total}` }, cards));
    ctx.setReplay(() => ctx.say(q));
    ctx.say(q);
  });
}

export default {
  id: 'chasse-formes',
  title: 'La chasse aux formes',
  emoji: '🔷',
  color: '#5e35b1',
  grades: ['GS', 'CP'],
  maxLevel: 4,
  questions: 5,
  startLevel: g => ({ GS: 1, CP: 2 }[g] ?? 1),
  play(ctx) { return ctx.level === 1 || ctx.level === 4 ? findOne(ctx) : findAll(ctx); },
};
