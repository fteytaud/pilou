import { LETTER_NAMES } from '../data.js';
import { el, pick } from '../ui.js';

const SETS = [
  ['I', 'L', 'T', 'E', 'F', 'H'],            // lettres en bâtons simples
  'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split(''),     // toutes les majuscules
  '0123456789'.split(''),                     // chiffres
  'abcdefghijklmnopqrstuvwxyz'.split(''),     // minuscules
  'abcdefghijklmnopqrstuvwxyz'.split(''),     // minuscules en écriture attachée
];
const FONT = '"Arial Rounded MT Bold", "Arial", sans-serif';
const CURSIVE = '"Cursive École", cursive';

/**
 * Vérification : on échantillonne les pixels de la lettre modèle et du tracé.
 * - couverture : part de la lettre recouverte par le tracé
 * - débordement : part du tracé hors de la lettre (élargie)
 */
function score(glyph, wide, drawn, w, h) {
  const step = 4;
  let inGlyph = 0, covered = 0, ink = 0, outside = 0;
  for (let y = 0; y < h; y += step) {
    for (let x = 0; x < w; x += step) {
      const i = (y * w + x) * 4 + 3;
      const g = glyph[i] > 0;
      const d = drawn[i] > 0;
      if (g) { inGlyph++; if (d) covered++; }
      if (d) { ink++; if (wide[i] === 0) outside++; }
    }
  }
  return { coverage: inGlyph ? covered / inGlyph : 0, outside: ink ? outside / ink : 1 };
}

export default {
  id: 'tracer',
  title: 'Tracer',
  emoji: '✏️',
  color: '#3949ab',
  grades: ['MS', 'GS', 'CP'],
  maxLevel: 5,
  questions: 4,
  startLevel: g => ({ MS: 1, GS: 2, CP: 3 }[g] ?? 1),

  play(ctx) {
    return new Promise(async resolve => {
      const ch = pick(SETS[ctx.level - 1]);
      const cursive = ctx.level === 5;
      const font = cursive ? CURSIVE : FONT;
      if (cursive) await document.fonts?.load(`100px ${CURSIVE}`).catch(() => {});
      if (!ctx.alive) return;
      const isDigit = /\d/.test(ch);
      const q = isDigit
        ? `Trace le chiffre ${ch} avec ton doigt, en suivant le modèle.`
        : `Trace la lettre ${LETTER_NAMES[ch.toLowerCase()]}${cursive ? ' en écriture attachée' : ''} avec ton doigt, en suivant le modèle.`;
      let tries = 0;
      let busy = false;

      const guide = el('canvas', { class: 'trace-guide' });
      const pad = el('canvas', { class: 'trace-pad' });
      const box = el('div', { class: 'trace-box' }, guide, pad);
      const clear = el('button', { class: 'btn-round', 'aria-label': 'Effacer', onClick: () => { if (!busy) wipe(); } }, '↺');
      const ok = el('button', { class: 'btn-round ok', 'aria-label': 'Valider', onClick: validate }, '✔');
      ctx.stage.append(box, el('div', { class: 'row' }, clear, ok));

      // Taille réelle en pixels (écrans haute densité).
      const css = box.getBoundingClientRect().width || 300;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const W = Math.round(css * dpr);
      for (const c of [guide, pad]) { c.width = W; c.height = W; }
      const brush = W * 0.075;

      // Taille et position pour que le caractère (boucles comprises) tienne centré dans le cadre.
      const { px, x, y } = (() => {
        const g = guide.getContext('2d');
        g.font = `100px ${font}`;
        const m = g.measureText(ch);
        const w = m.actualBoundingBoxLeft + m.actualBoundingBoxRight;
        const h = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent;
        const room = W * 0.72 - brush;
        const k = Math.min(room / w, room / h, (W * 1.4) / 100);
        return {
          px: 100 * k,
          x: (W - w * k) / 2 + m.actualBoundingBoxLeft * k,
          y: (W - h * k) / 2 + m.actualBoundingBoxAscent * k,
        };
      })();
      const setFont = g => {
        g.font = `${px}px ${font}`;
        g.textAlign = 'left';
        g.textBaseline = 'alphabetic';
      };

      const drawGlyph = (c, color, extra = 0) => {
        const g = c.getContext('2d');
        setFont(g);
        g.fillStyle = color;
        g.strokeStyle = color;
        g.lineJoin = 'round';
        // Les traits de la police sont fins : on les épaissit pour faire un « chemin » à suivre.
        g.lineWidth = brush * 0.9 + extra;
        g.fillText(ch, x, y);
        g.strokeText(ch, x, y);
        return g;
      };
      drawGlyph(guide, '#e3dff2');
      const gctx = guide.getContext('2d');
      gctx.setLineDash([brush * 0.3, brush * 0.4]);
      setFont(gctx);
      gctx.lineWidth = Math.max(2, W * 0.006);
      gctx.strokeStyle = '#9c92c4';
      gctx.strokeText(ch, x, y);

      // Versions invisibles pour la vérification.
      const off = (extra) => { const c = document.createElement('canvas'); c.width = W; c.height = W; drawGlyph(c, '#000', extra); return c.getContext('2d').getImageData(0, 0, W, W).data; };
      const glyphData = off(0);
      const wideData = off(brush * 2.2);

      const pctx = pad.getContext('2d');
      pctx.lineCap = 'round';
      pctx.lineJoin = 'round';
      pctx.lineWidth = brush;
      pctx.strokeStyle = getComputedStyle(ctx.stage).getPropertyValue('--accent').trim() || '#3949ab';
      let last = null;
      let strokes = []; // tracés de l'enfant, pour la vérification

      const pos = e => {
        const r = pad.getBoundingClientRect();
        return [(e.clientX - r.left) * (W / r.width), (e.clientY - r.top) * (W / r.height)];
      };
      pad.addEventListener('pointerdown', e => {
        if (busy) return;
        try { pad.setPointerCapture(e.pointerId); } catch {}
        last = pos(e);
        strokes.push([last]);
        pctx.beginPath();
        pctx.arc(last[0], last[1], brush / 2, 0, Math.PI * 2);
        pctx.fillStyle = pctx.strokeStyle;
        pctx.fill();
      });
      pad.addEventListener('pointermove', e => {
        if (!last || busy) return;
        const p = pos(e);
        pctx.beginPath();
        pctx.moveTo(...last);
        pctx.lineTo(...p);
        pctx.stroke();
        strokes.at(-1).push(p);
        last = p;
      });
      const up = () => { last = null; };
      pad.addEventListener('pointerup', up);
      pad.addEventListener('pointercancel', up);

      function wipe() { pctx.clearRect(0, 0, W, W); strokes = []; }

      /** Redessine les tracés de l'enfant avec un trait plus ou moins épais. */
      function render(width) {
        const c = document.createElement('canvas');
        c.width = W; c.height = W;
        const g = c.getContext('2d');
        g.lineCap = 'round'; g.lineJoin = 'round'; g.lineWidth = width; g.strokeStyle = '#000';
        for (const st of strokes) {
          g.beginPath();
          g.moveTo(...st[0]);
          for (const p of st.length > 1 ? st.slice(1) : [st[0]]) g.lineTo(...p);
          g.stroke();
        }
        return g.getImageData(0, 0, W, W).data;
      }

      async function validate() {
        if (busy || !strokes.length) return;
        busy = true;
        // Couverture mesurée avec un trait élargi (tolère un doigt un peu à côté),
        // débordement mesuré avec le vrai trait.
        const coverage = score(glyphData, wideData, render(brush * 2.6), W, W).coverage;
        const { outside } = score(glyphData, wideData, render(brush), W, W);
        if (coverage >= 0.6 && outside <= 0.3) {
          box.classList.add('right');
          await ctx.praise();
          resolve({ firstTry: tries === 0 });
          return;
        }
        tries++;
        const hint = coverage < 0.6 ? 'Il manque des morceaux.' : 'Reste bien sur le modèle.';
        if (tries < 2) {
          await ctx.retry(`Essaie encore ! ${hint}`);
          wipe();
          busy = false;
        } else {
          await ctx.say('Ce n’est pas facile ! On en essaie une autre.');
          resolve({ firstTry: false });
        }
      }

      ctx.setReplay(() => ctx.say(q));
      ctx.say(q);
    });
  },
};
