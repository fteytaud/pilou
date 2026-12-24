// Le parcours : quelques questions de plusieurs jeux à la suite, en alternant
// langage et maths. Chaque jeu garde son propre niveau, qui continue de s'adapter.
import { ACTIVITIES } from './index.js';
import { shuffle } from '../ui.js';

const STEPS = 4; // nombre de jeux dans un parcours
const PER_STEP = 2; // questions par jeu

// Jeux qui ne se découpent pas en questions courtes.
const EXCLUDED = new Set(['imagier', 'memory', 'memory-nombres', 'familles', 'bataille', 'oie', 'sudoku', 'loto']);
const MATHS = new Set(['petits-nombres', 'compter', 'donne', 'plus-moins', 'comptine', 'fusee', 'nombres', 'dix-et', 'manque', 'additions', 'problemes', 'rang', 'suites', 'formes', 'chasse-formes', 'chemin', 'grand-petit']);

export default {
  id: 'parcours',
  title: 'Le parcours',
  emoji: '🚀',
  color: '#7e57c2',
  maxLevel: 1,

  /** Les jeux de chaque question, tirés au hasard pour cet enfant. */
  plan(profile) {
    const pool = ACTIVITIES.filter(a => !EXCLUDED.has(a.id) && (profile.grade === 'TOUT' || a.grades.includes(profile.grade)));
    const maths = shuffle(pool.filter(a => MATHS.has(a.id)));
    const lang = shuffle(pool.filter(a => !MATHS.has(a.id)));
    // On alterne les deux familles ; si l'une est épuisée, on complète avec l'autre.
    const first = Math.random() < 0.5 ? lang : maths;
    const second = first === lang ? maths : lang;
    const picked = [];
    while (picked.length < STEPS && (first.length || second.length)) {
      const from = picked.length % 2 === 0 ? (first.length ? first : second) : (second.length ? second : first);
      picked.push(from.shift());
    }
    return picked.flatMap(a => Array(PER_STEP).fill(a));
  },
};
