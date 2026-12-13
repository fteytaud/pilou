// Le chemin de Pilou : gauche, droite, haut, bas, puis un programme de flèches sur un quadrillage.
// 1 : les flèches déplacent Pilou tout de suite. 2 et 3 : on prépare toutes les flèches, puis on lance.
// 4 : à l'envers, on lit (ou on écoute) les flèches et on trouve la case d'arrivée.
import { el, pick, randInt, sample, shuffle, sleep, animate } from '../ui.js';

const DIRS = {
  haut: { dx: 0, dy: -1, turn: 0, vers: 'vers le haut' },
  gauche: { dx: -1, dy: 0, turn: -90, vers: 'vers la gauche' },
  bas: { dx: 0, dy: 1, turn: 180, vers: 'vers le bas' },
  droite: { dx: 1, dy: 0, turn: 90, vers: 'vers la droite' },
};
const NAMES = Object.keys(DIRS);
const MAX_ARROWS = 8;
const STEP_MS = 480;

const same = (a, b) => a.x === b.x && a.y === b.y;
const move = (p, d) => ({ x: p.x + DIRS[d].dx, y: p.y + DIRS[d].dy });
const cases = k => (k === 1 ? "d'une case" : `de ${k} cases`);
const arrow = d => el('span', { class: 'arrow', style: { transform: `rotate(${DIRS[d].turn}deg)` },
  html: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2 L22 13 H16 V22 H8 V13 H2 Z" fill="currentColor"/></svg>' });

/** Le plus court chemin (cases après le départ), ou null. */
function shortest(n, start, goal, walls) {
  const key = p => p.y * n + p.x;
  const from = new Map([[key(start), null]]);
  const queue = [start];
  while (queue.length) {
    const p = queue.shift();
    if (same(p, goal)) {
      const path = [];
      for (let q = p; !same(q, start); q = from.get(key(q))) path.unshift(q);
      return path;
    }
    for (const d of NAMES) {
      const q = move(p, d);
      if (q.x < 0 || q.y < 0 || q.x >= n || q.y >= n || from.has(key(q)) || walls.some(w => same(w, q))) continue;
      from.set(key(q), p);
      queue.push(q);
    }
  }
  return null;
}

/** Un départ, une étoile à `min`–`max` pas, et `count` arbres. */
function puzzle(n, min, max, count) {
  const all = Array.from({ length: n * n }, (_, i) => ({ x: i % n, y: Math.floor(i / n) }));
  for (;;) {
    const [start, goal, ...walls] = sample(all, 2 + count);
    const path = shortest(n, start, goal, walls);
    if (path && path.length >= min && path.length <= max) return { n, start, goal, walls, path };
  }
}

/** Le quadrillage, avec Pilou posé dessus. `onCell` : les cases se touchent (niveau 4). */
function board({ n, start, goal, walls = [] }, onCell) {
  const cells = Array.from({ length: n * n }, (_, i) => {
    const p = { x: i % n, y: Math.floor(i / n) };
    const what = goal && same(p, goal) ? '⭐' : walls.some(w => same(w, p)) ? '🌳' : '';
    return el(onCell ? 'button' : 'span', { class: 'sq', onClick: onCell && (() => onCell(p, cells[i])) }, what);
  });
  const owl = el('span', { class: 'sq-owl', style: { width: `${100 / n}%`, height: `${100 / n}%` } }, '🦉');
  let pos = start;
  const put = p => { pos = p; owl.style.left = `${(p.x * 100) / n}%`; owl.style.top = `${(p.y * 100) / n}%`; };
  put(start);
  return {
    node: el('div', { class: 'grid-board', style: { '--n': n } }, cells, owl),
    cell: p => cells[p.y * n + p.x],
    get pos() { return pos; },
    put,
    /** Avance d'une case ; renvoie false (et secoue Pilou) si c'est impossible. */
    step(d) {
      const q = move(pos, d);
      if (q.x < 0 || q.y < 0 || q.x >= n || q.y >= n || walls.some(w => same(w, q))) { animate(owl, 'shake'); return false; }
      put(q);
      return true;
    },
  };
}

/** Les quatre flèches, disposées comme sur un clavier, et un bouton facultatif en haut à droite. */
function pad(onArrow, extra) {
  const keys = Object.fromEntries(NAMES.map(d => [d, el('button', { class: `key k-${d}`, 'aria-label': DIRS[d].vers, onClick: () => onArrow(d) }, arrow(d))]));
  return { node: el('div', { class: 'keypad' }, Object.values(keys), extra), keys };
}

/** Niveau 1 : aller jusqu'à l'étoile, chaque flèche fait avancer Pilou. */
function drive(ctx) {
  return new Promise(resolve => {
    const pz = puzzle(3, 2, 3, 0);
    const b = board(pz);
    let moves = 0;
    let done = false;
    const k = pad(async d => {
      if (done) return;
      moves++;
      if (!b.step(d)) { ctx.sfx.oops(); ctx.say('Pilou ne peut pas sortir !'); return; }
      ctx.sfx.tap();
      if (!same(b.pos, pz.goal)) { ctx.say(DIRS[d].vers); return; }
      done = true;
      await sleep(STEP_MS);
      await ctx.praise(`${DIRS[d].vers[0].toUpperCase()}${DIRS[d].vers.slice(1)} ! Pilou a trouvé l'étoile !`);
      resolve({ firstTry: moves <= pz.path.length + 1 });
    });
    const q = "Emmène Pilou jusqu'à l'étoile, avec les flèches !";
    ctx.stage.append(el('div', { class: 'way' }, b.node, k.node));
    ctx.setReplay(() => ctx.say(q));
    ctx.say(q);
  });
}

/** Niveau 1 : « Avance Pilou de 2 cases vers la gauche ». */
function obey(ctx) {
  return new Promise(resolve => {
    const n = 3;
    const d = pick(['gauche', 'droite', 'gauche', 'droite', 'haut', 'bas']);
    const count = randInt(1, 2);
    // On part assez loin du bord pour que l'ordre soit possible.
    const along = delta => (delta > 0 ? randInt(0, n - 1 - count) : delta < 0 ? randInt(count, n - 1) : randInt(0, n - 1));
    const b = board({ n, start: { x: along(DIRS[d].dx), y: along(DIRS[d].dy) } });
    let left = count;
    let mistakes = 0;
    const k = pad(async key => {
      if (!left) return;
      if (key !== d) {
        mistakes++;
        ctx.sfx.oops();
        animate(k.keys[key], 'shake');
        if (mistakes >= 2) k.keys[d].classList.add('hint');
        ctx.say(`Non, ça c'est ${DIRS[key].vers}. Cherche ${DIRS[d].vers}.`);
        return;
      }
      b.step(d);
      ctx.sfx.tap();
      left--;
      if (left) { ctx.say('Encore une case !'); return; }
      await sleep(STEP_MS);
      await ctx.praise(`Pilou a avancé ${cases(count)} ${DIRS[d].vers}.`);
      resolve({ firstTry: mistakes === 0 });
    });
    const q = `Avance Pilou ${cases(count)} ${DIRS[d].vers} !`;
    ctx.stage.append(el('div', { class: 'way' }, b.node, k.node));
    ctx.setReplay(() => ctx.say(q));
    ctx.say(q);
  });
}

/** Niveaux 2 et 3 : préparer toutes les flèches, puis lancer Pilou. */
function program(ctx) {
  return new Promise(resolve => {
    const pz = ctx.level === 2 ? puzzle(4, 2, 4, 0) : puzzle(4, 4, 6, 4);
    const b = board(pz);
    const track = el('div', { class: 'track' });
    let code = [];
    let busy = false;
    let tries = 0;

    const draw = () => {
      track.replaceChildren(...code.map((d, i) => el('button', { class: 'chip', 'aria-label': 'Enlever cette flèche', onClick: () => {
        if (busy) return;
        code.splice(i, 1);
        ctx.sfx.tap();
        draw();
      } }, arrow(d))));
      go.disabled = !code.length;
    };
    const go = el('button', { class: 'key go', 'aria-label': 'Lancer Pilou', onClick: run }, '▶');
    const k = pad(d => {
      if (busy) return;
      if (code.length >= MAX_ARROWS) { animate(track, 'shake'); return; }
      code.push(d);
      ctx.sfx.tap();
      ctx.say(DIRS[d].vers);
      draw();
    }, go);

    async function run() {
      if (busy || !code.length) return;
      busy = true;
      let bumped = false;
      for (let i = 0; i < code.length && !bumped && !same(b.pos, pz.goal); i++) {
        track.children[i].classList.add('now');
        bumped = !b.step(code[i]);
        if (!bumped) ctx.sfx.tap();
        await sleep(STEP_MS);
        if (!ctx.alive) return;
        track.children[i].classList.remove('now');
      }
      if (same(b.pos, pz.goal)) {
        await ctx.praise("Pilou a trouvé l'étoile !");
        resolve({ firstTry: tries === 0 });
        return;
      }
      tries++;
      // Après deux essais, un chemin possible s'allume.
      if (tries >= 2) pz.path.forEach(p => b.cell(p).classList.add('path'));
      await ctx.retry(bumped ? 'Aïe ! Pilou est bloqué.' : "Pilou n'est pas arrivé à l'étoile.",
        tries >= 2 ? 'Suis le chemin jaune.' : 'Touche une flèche pour l’enlever, et corrige ton chemin.');
      if (!ctx.alive) return;
      b.put(pz.start);
      busy = false;
    }

    const q = `Prépare les flèches pour emmener Pilou jusqu'à l'étoile${ctx.level === 3 ? ', sans toucher les arbres' : ''}. Puis appuie sur le bouton vert !`;
    ctx.stage.append(el('div', { class: 'way' }, b.node, el('div', { class: 'way-side' }, track, k.node)));
    draw();
    ctx.setReplay(() => { if (!busy) ctx.say(q); });
    ctx.say(q);
  });
}

/** Niveau 4 : où arrive Pilou ? Les flèches sont écrites, ou dites à l'oral. */
function follow(ctx) {
  return new Promise(resolve => {
    const n = 4;
    const heard = Math.random() < 0.5;
    // Deux directions, pour un chemin en angle : 3 ou 4 flèches.
    const [h, v] = [pick(['gauche', 'droite']), pick(['haut', 'bas'])];
    const runs = shuffle([[h, randInt(1, 2)], [v, 2]]);
    const code = runs.flatMap(([d, k]) => Array(k).fill(d));
    // À l'écrit, les flèches peuvent alterner.
    const steps = heard ? code : shuffle(code);
    const room = d => runs.find(r => r[0] === d)[1];
    const start = {
      x: h === 'droite' ? randInt(0, n - 1 - room(h)) : randInt(room(h), n - 1),
      y: v === 'bas' ? randInt(0, n - 1 - room(v)) : randInt(room(v), n - 1),
    };
    const goal = steps.reduce(move, start);
    let tries = 0;
    let busy = false;

    const walk = async () => {
      for (let i = 0; i < steps.length; i++) {
        const chip = track?.children[i];
        chip?.classList.add('now');
        b.step(steps[i]);
        ctx.sfx.tap();
        await sleep(STEP_MS);
        if (!ctx.alive) return;
        chip?.classList.remove('now');
      }
    };
    const b = board({ n, start }, async (p, cell) => {
      if (busy || same(p, start) || cell.classList.contains('wrong')) return;
      busy = true;
      if (same(p, goal)) {
        cell.classList.add('path');
        await walk();
        if (!ctx.alive) return;
        await ctx.praise("C'est là que Pilou arrive !");
        resolve({ firstTry: tries === 0 });
        return;
      }
      tries++;
      cell.classList.add('wrong');
      if (tries >= 2) b.cell(goal).classList.add('path');
      busy = false;
      await ctx.retry("Non, Pilou n'arrive pas ici.", heard ? orders : 'Pars de Pilou, et suis les flèches une par une.');
    });
    const orders = `Pilou avance ${runs.map(([d, k]) => `${cases(k)} ${DIRS[d].vers}`).join(', puis ')}.`;
    const q = heard ? `Écoute bien. ${orders} Touche la case où il arrive !` : 'Pilou suit ces flèches. Touche la case où il arrive !';
    const track = heard ? null : el('div', { class: 'track fixed' }, steps.map(d => el('span', { class: 'chip' }, arrow(d))));
    ctx.stage.append(el('div', { class: 'way' }, b.node, el('div', { class: 'way-side' }, track ?? el('div', { class: 'track fixed' }, el('span', { class: 'way-ear' }, '👂')))));
    ctx.setReplay(() => { if (!busy) ctx.say(q); });
    ctx.say(q);
  });
}

export default {
  id: 'chemin',
  title: 'Le chemin de Pilou',
  emoji: '🧭',
  color: '#2e7d32',
  grades: ['GS', 'CP'],
  maxLevel: 4,
  questions: 4,
  startLevel: g => ({ GS: 1, CP: 2 }[g] ?? 1),

  play(ctx) {
    const i = Number(ctx.stage.dataset.q ?? 0);
    ctx.stage.dataset.q = i + 1;
    if (ctx.level === 1) return i % 2 === 0 ? drive(ctx) : obey(ctx);
    return ctx.level === 4 ? follow(ctx) : program(ctx);
  },
};
