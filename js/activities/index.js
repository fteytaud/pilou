import imagier from './imagier.js';
import ouest from './ouest.js';
import couleurs from './couleurs.js';
import formes from './formes.js';
import ombres from './ombres.js';
import grandPetit from './grand-petit.js';
import petitsNombres from './petits-nombres.js';
import syllabes from './syllabes.js';
import sonInitial from './son-initial.js';
import rimes from './rimes.js';
import motsJumeaux from './mots-jumeaux.js';
import lettres from './lettres.js';
import loto from './loto.js';
import sonLettres from './son-lettres.js';
import tracer from './tracer.js';
import lire from './lire.js';
import construire from './construire.js';
import joursSaisons from './jours-saisons.js';
import compter from './compter.js';
import donne from './donne.js';
import plusMoins from './plus-moins.js';
import fusee from './fusee.js';
import nombres from './nombres.js';
import bataille from './bataille.js';
import oie from './oie.js';
import comptine from './comptine.js';
import dixEt from './dix-et.js';
import manque from './manque.js';
import additions from './additions.js';
import problemes from './problemes.js';
import rang from './rang.js';
import chasseFormes from './chasse-formes.js';
import chemin from './chemin.js';
import suites from './suites.js';
import intrus from './intrus.js';
import sudoku from './sudoku.js';
import memory from './memory.js';
import memoryNombres from './memory-nombres.js';
import familles from './familles.js';

// Pour ajouter une activité : créer un fichier sur le modèle des autres, l'ajouter ici et dans sw.js.
// L'ordre est celui de la carte (et de chaque thème).
export const ACTIVITIES = [
  imagier, ouest, couleurs, formes, ombres, grandPetit, petitsNombres,
  syllabes, sonInitial, rimes, motsJumeaux, lettres, loto, sonLettres, tracer, lire, construire, joursSaisons,
  compter, donne, plusMoins, bataille, oie, comptine, fusee, nombres, dixEt, manque, additions, problemes, rang, chasseFormes, chemin, suites, intrus, sudoku,
  memory, memoryNombres, familles,
];

// Les thèmes de la carte, pour les classes qui ont beaucoup de jeux.
// Un jeu oublié ici se retrouve dans le dernier thème.
export const THEMES = [
  { title: 'Les lettres et les sons', emoji: '📚', color: '#5e35b1', games: [syllabes, sonInitial, rimes, motsJumeaux, lettres, loto, sonLettres, tracer, lire, construire] },
  { title: 'Compter et comparer', emoji: '🎲', color: '#1565c0', games: [petitsNombres, compter, donne, plusMoins, bataille, oie, comptine, fusee, nombres, dixEt, memoryNombres] },
  { title: 'Les calculs', emoji: '🧮', color: '#c62828', games: [manque, additions, problemes] },
  { title: "Les formes et l'espace", emoji: '📐', color: '#2e7d32', games: [formes, ombres, grandPetit, rang, chasseFormes, chemin] },
  { title: 'Découvrir et jouer', emoji: '🌍', color: '#b45309', games: [imagier, ouest, couleurs, joursSaisons, suites, intrus, sudoku, memory, familles] },
];
export const themeOf = a => THEMES.find(t => t.games.includes(a)) ?? THEMES.at(-1);
