// Le sudoku d'images : jamais deux fois la même image sur une ligne, une colonne ou dans un bloc.
// Les grilles sont tirées au hasard, et se résolvent toujours sans deviner : à tout moment,
// une case au moins n'a qu'une seule image possible.
import { el, pick, sample, shuffle, animate } from '../ui.js';

const THEMES = [
  [['🐸', 'une grenouille'], ['🐷', 'un cochon'], ['🐥', 'un poussin'], ['🐳', 'une baleine'], ['🦊', 'un renard'], ['🐰', 'un lapin']],
  [['🍓', 'une fraise'], ['🍌', 'une banane'], ['🍇', 'du raisin'], ['🍏', 'une pomme'], ['🍊', 'une orange'], ['🥕', 'une carotte']],
  [['⭐', 'une étoile'], ['💚', 'un cœur'], ['🔵', 'un rond'], ['🌸', 'une fleur'], ['🎈', 'un ballon'], ['🌙', 'une lune']],
];

// n : côté de la grille ; h × w : taille d'un bloc ; holes : cases vides ; guide : Pilou choisit la case à remplir.
const LEVELS = [
  { n: 3, h: 1, w: 3, holes: 4, guide: true },
  { n: 4, h: 2, w: 2, holes: 4, guide: true },
  { n: 4, h: 2, w: 2, holes: 7 },
  { n: 4, h: 2, w: 2, holes: 10 },
  { n: 6, h: 2, w: 3, holes: 12 },
  { n: 6, h: 2, w: 3, holes: 18 },
];

const range = n => Array.from({ length: n }, (_, i) => i);

/** Les cases qui voient la case i : même ligne, même colonne ou même bloc. */
function peersOf(L, i) {
  const { n, h, w } = L;
  const [r, c] = [Math.floor(i / n), i % n];
  return range(n * n).filter(j => {
    const [r2, c2] = [Math.floor(j / n), j % n];
    return j !== i && (r === r2 || c === c2 || (Math.floor(r / h) === Math.floor(r2 / h) && Math.floor(c / w) === Math.floor(c2 / w)));
  });
}

/** Les valeurs encore possibles pour la case i. */
const candidates = (L, peers, grid, i) => range(L.n).filter(v => !peers[i].some(j => grid[j] === v));
/** Les cases vides qui n'ont qu'une valeur possible. */
const singles = (L, peers, grid) => range(grid.length).filter(i => grid[i] === null && candidates(L, peers, grid, i).length === 1);

function solvable(L, peers, start) {
  const grid = [...start];
  for (;;) {
    const s = singles(L, peers, grid);
    if (!s.length) return grid.every(v => v !== null);
    [grid[s[0]]] = candidates(L, peers, grid, s[0]);
  }
}

/** Une grille pleine et la même avec des cases vides. */
export function makeGrid(L, peers) {
  const { n, h, w } = L;
  // On mélange les lignes dans leur bande et les colonnes dans leur pile : la grille reste juste.
  const mix = (size, count) => shuffle(range(count)).flatMap(b => shuffle(range(size)).map(k => b * size + k));
  let best = null;
  for (let t = 0; t < 40; t++) {
    const rows = mix(h, n / h);
    const cols = mix(w, n / w);
    const full = rows.flatMap(r => cols.map(c => (w * (r % h) + Math.floor(r / h) + c) % n));
    const grid = [...full];
    let holes = 0;
    for (const i of shuffle(range(n * n))) {
      if (holes === L.holes) break;
      grid[i] = null;
      if (solvable(L, peers, grid)) holes++; else grid[i] = full[i];
    }
    if (!best || holes > best.holes) best = { full, grid, holes };
    if (holes === L.holes) break;
  }
  return best;
}

export default {
  id: 'sudoku',
  title: "Le sudoku d'images",
  emoji: '🧠',
  color: '#6a1b9a',
  grades: ['MS', 'GS', 'CP'],
  maxLevel: LEVELS.length,
  questions: 2,
  levelUpAfter: 2,
  startLevel: g => ({ MS: 1, GS: 1, CP: 2 }[g] ?? 1),

  play(ctx) {
    const L = LEVELS[ctx.level - 1];
    const { n, h, w } = L;
    const peers = range(n * n).map(i => peersOf(L, i));
    const { full, grid } = makeGrid(L, peers);
    const images = sample(pick(THEMES), n).map(([e, un]) => ({ e, un }));
    const again = ctx.stage.dataset.q === '1'; // deuxième grille : la règle est déjà connue
    ctx.stage.dataset.q = '1';

    return new Promise(resolve => {
      let chosen = null;
      let mistakes = 0;
      let here = 0; // erreurs sur la case choisie

      const cells = grid.map((v, i) => {
        const tint = h > 1 && (Math.floor(i / n / h) + Math.floor((i % n) / w)) % 2;
        return el('button', {
          class: `su-cell${tint ? ' tint' : ''}${v === null ? ' hole' : ''}`,
          'aria-label': `Ligne ${Math.floor(i / n) + 1}, colonne ${(i % n) + 1}`,
          onClick: () => { if (grid[i] === null) choose(i); },
        }, v === null ? '' : images[v].e);
      });
      const palette = images.map((m, v) => el('button', { class: 'su-pick', 'aria-label': m.un, onClick: () => put(v) }, m.e));

      function choose(i) {
        if (i !== chosen) here = 0;
        chosen = i;
        palette.forEach(b => b.classList.remove('hint'));
        cells.forEach((c, j) => {
          c.classList.toggle('chosen', j === i);
          c.classList.toggle('near', i !== null && peers[i].includes(j));
          c.classList.remove('clash');
        });
      }

      async function put(v) {
        if (!grid.includes(null)) return;
        if (chosen === null) { ctx.say("Touche d'abord une case vide."); return; }
        const i = chosen;
        cells.forEach(c => c.classList.remove('clash'));
        if (v === full[i]) {
          grid[i] = v;
          cells[i].textContent = images[v].e;
          cells[i].classList.remove('hole');
          cells[i].classList.add('filled');
          if (grid.includes(null)) {
            ctx.sfx.tap();
            choose(L.guide ? pick(singles(L, peers, grid)) : null);
            return;
          }
          choose(null);
          await ctx.praise('Ta grille est complète !');
          resolve({ firstTry: mistakes <= 1 });
          return;
        }

        const clash = peers[i].find(j => grid[j] === v);
        ctx.sfx.oops();
        animate(palette[v], 'shake');
        if (clash === undefined) {
          // Possible pour l'instant, mais pas sûr : on l'envoie vers une case où il n'y a qu'un choix.
          choose(pick(singles(L, peers, grid)));
          ctx.say("Là, plusieurs images sont possibles : il ne faut pas deviner. Essaie plutôt cette case !");
          return;
        }
        mistakes++;
        here++;
        cells[clash].classList.add('clash');
        const where = Math.floor(clash / n) === Math.floor(i / n) ? 'sur cette ligne'
          : clash % n === i % n ? 'dans cette colonne' : 'dans ce groupe de cases';
        ctx.say(`Regarde : il y a déjà ${images[v].un} ${where} !`);
        if (here >= 2 && candidates(L, peers, grid, i).length === 1) palette[full[i]].classList.add('hint');
      }

      const rule = h > 1
        ? 'Jamais deux fois la même image sur une ligne, dans une colonne, ou dans un groupe de cases de la même couleur !'
        : 'Jamais deux fois la même image sur une ligne ou dans une colonne !';
      const todo = L.guide ? "Quelle image va dans la case jaune ?" : 'Touche une case vide, puis choisis son image.';
      ctx.setReplay(() => ctx.sayAll([rule, todo]));
      ctx.sayAll(again ? ['Voici une autre grille !', todo] : [rule, todo]);
      if (L.guide) choose(pick(singles(L, peers, grid)));
      ctx.stage.append(el('div', { class: 'su', style: { '--n': n } },
        el('div', { class: 'su-board' }, cells),
        el('div', { class: 'su-palette' }, palette)));
    });
  },
};
