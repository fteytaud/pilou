// Donne-moi ! : préparer une quantité demandée à l'oral, en chiffres ou avec les doigts.
// C'est l'inverse de « Compter » : il faut garder le nombre en tête et s'arrêter au bon moment.
import { QTY_ITEMS } from '../data.js';
import { el, pick, randInt, qty, de, animate } from '../ui.js';
import { handSVG } from './manque.js';

// voice : Pilou compte avec l'enfant ; show : façons de demander.
const LEVELS = [
  { min: 1, max: 5, voice: true, show: ['number'] },
  { min: 4, max: 10, show: ['number'] },
  { min: 3, max: 10, show: ['fingers', 'read'] },
  { min: 11, max: 19, show: ['heard'] },
];
const MAX = 20; // l'assiette est pleine

const hands = n => [Math.min(n, 5), n - 5].filter(k => k > 0).map((k, i) =>
  el('span', { class: `give-hand${i === 0 && n > 5 ? ' left' : ''}`, html: handSVG(Array.from({ length: 5 }, (_, f) => (f < k ? 'up' : 'down'))) }));

export default {
  id: 'donne',
  title: 'Donne-moi !',
  emoji: '🤲',
  color: '#6d4c41',
  grades: ['MS', 'GS', 'CP'],
  maxLevel: 4,
  questions: 5,
  startLevel: g => ({ MS: 1, GS: 2, CP: 3 }[g] ?? 1),

  play(ctx) {
    return new Promise(resolve => {
      const L = LEVELS[ctx.level - 1];
      const N = randInt(L.min, L.max);
      const show = pick(L.show);
      const item = pick(QTY_ITEMS);
      let voice = L.voice;
      let tries = 0;
      let busy = false;

      const q = {
        number: `Donne-moi ${qty(N, item)} !`,
        heard: `Écoute bien. Donne-moi ${qty(N, item)} !`,
        read: `Lis le nombre, et donne-moi autant ${de(item.pl)} !`,
        fingers: `Regarde les doigts, et donne-moi autant ${de(item.pl)} !`,
      }[show];
      const order = show === 'heard' ? el('span', {}, '👂') : show === 'fingers' ? hands(N) : el('b', {}, String(N));

      const plate = el('div', { class: 'give-plate' });
      const count = () => plate.children.length;
      const changed = () => {
        ok.disabled = count() === 0;
        if (voice) ctx.say(String(count()));
      };
      const add = () => {
        if (busy) return;
        if (count() >= MAX) { animate(plate, 'shake'); return; }
        // Toucher un objet de l'assiette le remet dans la réserve.
        const it = el('button', { class: 'give-item', 'aria-label': `Enlever : ${item.s}`, onClick: () => {
          if (busy) return;
          it.remove();
          ctx.sfx.tap();
          changed();
        } }, item.e);
        plate.append(it);
        ctx.sfx.tap();
        changed();
      };

      async function validate() {
        const n = count();
        if (busy || !n) return;
        busy = true;
        if (n === N) {
          plate.classList.add('right');
          await ctx.praise(`Oui, ${qty(N, item)} !`);
          resolve({ firstTry: tries === 0 });
          return;
        }
        tries++;
        animate(plate, 'shake');
        // Au deuxième essai raté, Pilou redit le nombre et compte avec l'enfant.
        if (tries >= 2) voice = true;
        const told = ctx.retry(`Tu m'en as donné ${n === 1 && item.f ? 'une' : n}.`, n < N ? "Ce n'est pas assez !" : "C'est trop !",
          tries >= 2 ? `J'en veux ${N === 1 && item.f ? 'une' : N}. Compte avec moi !` : 'Corrige, puis valide.');
        busy = false; // il peut corriger pendant que Pilou parle
        await told;
      }

      const ok = el('button', { class: 'btn-round ok', 'aria-label': 'Valider', onClick: validate }, '✔');
      ok.disabled = true;
      ctx.stage.append(
        el('div', { class: 'give-order' }, el('span', { class: 'give-owl' }, '🦉'), el('div', { class: 'give-bubble' }, order)),
        plate,
        el('div', { class: 'row' }, el('button', { class: 'give-stock', 'aria-label': `Ajouter : ${item.s}`, onClick: add }, el('span', {}, item.e), el('span', { class: 'give-plus' }, '+')), ok));
      ctx.setReplay(() => ctx.say(q));
      ctx.say(q);
    });
  },
};
