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
import sonLettres from './son-lettres.js';
import tracer from './tracer.js';
import lire from './lire.js';
import joursSaisons from './jours-saisons.js';
import compter from './compter.js';
import donne from './donne.js';
import plusMoins from './plus-moins.js';
import fusee from './fusee.js';
import nombres from './nombres.js';
import comptine from './comptine.js';
import dixEt from './dix-et.js';
import manque from './manque.js';
import additions from './additions.js';
import problemes from './problemes.js';
import rang from './rang.js';
import chasseFormes from './chasse-formes.js';
import chemin from './chemin.js';
import suites from './suites.js';
import memory from './memory.js';

// Pour ajouter une activité : créer un fichier sur le modèle des autres, l'ajouter ici et dans sw.js.
// L'ordre est celui de la carte : d'abord le langage, puis les maths, puis les jeux.
export const ACTIVITIES = [
  imagier, ouest, couleurs, formes, ombres, grandPetit, petitsNombres,
  syllabes, sonInitial, rimes, motsJumeaux, lettres, sonLettres, tracer, lire, joursSaisons,
  compter, donne, plusMoins, comptine, fusee, nombres, dixEt, manque, additions, problemes, rang, chasseFormes, chemin, suites,
  memory,
];
