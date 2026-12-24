# 🦉 Pilou – jeux pour apprendre

Petits jeux éducatifs pour la maternelle et le CP, utilisables sur ordinateur, tablette et téléphone.
Les consignes sont dites à voix haute : l'enfant n'a pas besoin de savoir lire.

## Lancer l'application

```bash
cd ~/repos/homeschool
python3 -m http.server 8000
```

Puis ouvrir <http://localhost:8000>. Au premier lancement, l'espace parents s'ouvre pour créer les profils.

> On ne peut pas simplement double-cliquer sur `index.html` : les navigateurs bloquent les modules JavaScript en `file://`.

### Sur une tablette ou un téléphone

- **Pour essayer, sur le réseau de la maison** : lancer le serveur avec `python3 -m http.server 8000 --bind 0.0.0.0`
  et ouvrir `http://<IP-du-PC>:8000` sur la tablette. Ça fonctionne, mais sans installation ni mode hors ligne
  (ceux-ci exigent du HTTPS). Sous WSL, il faut en plus autoriser le port côté Windows.
- **Pour un usage durable** : héberger le dossier en HTTPS (GitHub Pages, Netlify… c'est gratuit et statique),
  puis « Ajouter à l'écran d'accueil ». L'application marche alors hors ligne, en plein écran.

Les données (profils, progrès, autocollants) restent **sur chaque appareil** (localStorage) : pas de compte, rien n'est envoyé.
Elles sont enregistrées automatiquement après chaque question. Pour les passer d'un appareil à l'autre, ou les mettre à l'abri :
*Espace parents → Sauvegarde* : **⬇ Sauvegarder les progrès** télécharge un fichier `pilou-progres-<date>.json`,
**⬆ Restaurer** le recharge (il remplace alors les profils et progrès de l'appareil ; le choix de la voix est conservé).

## Les activités

| Activité | Classes | Ce qu'on travaille | Niveaux de difficulté |
|---|---|---|---|
| 🐮 L'imagier des animaux | TPS, PS | vocabulaire, écoute (exploration libre) | 4 → 6 → 8 animaux |
| 🔎 Où est… ? | TPS, PS | vocabulaire, désigner | 2 → 3 → 4 images, objets ajoutés |
| 🎨 Les couleurs | TPS, PS, MS | reconnaître les couleurs | 4 → 6 → 11 couleurs |
| 🔺 Les formes | TPS, PS, MS | rond, carré, triangle… losange, ovale, croix | 3 → 5 → 10 formes |
| 👤 Les ombres | TPS, PS, MS | discrimination visuelle | 2 → 3 → 4 silhouettes |
| 🐘 Grand ou petit ? | TPS, PS, MS | comparer des tailles | écarts de taille de plus en plus fins |
| 🖐️ Un, deux, trois | TPS, PS | petites quantités | 1 à 3, puis 1 à 5 |
| 👏 Les syllabes | MS, GS, CP | taper les syllabes d'un mot | mots de 2 → 3 → 4 syllabes → mots longs → mot à trouver seul → « quel mot a 3 syllabes ? » |
| 👂 Le premier son | GS, CP | son d'attaque | 2 → 3 → 4 → 6 images |
| 🎵 Les rimes | GS, CP | son final | 2 → 3 → 4 → 6 images |
| 👯 Les mots jumeaux | GS, CP | même syllabe au début (moto / mobilier) ou à la fin (bateau / manteau) | début → fin → les deux, 4 images → 6 images |
| 🔤 Les lettres | MS, GS, CP | reconnaître les lettres (b/d/p/q proposées ensemble) | majuscules → minuscules → associer MAJ/min → cursive → associer script/cursive |
| 🎯 Le loto des lettres | MS, GS, CP | reconnaître une lettre à son nom, en jouant contre Pilou | majuscules → minuscules → lettres qui se ressemblent (b, d, p, q…) → lettres attachées → majuscule montrée, à trouver en attaché |
| 🗣️ Le son des lettres | GS, CP | le son que fait une lettre, et pas son nom (s fait « sss ») | voyelles et s, f, m, r, l → avec v, z, j, n, e → première lettre d'un mot → de la lettre à l'image |
| ✏️ Tracer | MS, GS, CP | tracer au doigt sur un modèle | lettres simples → majuscules → chiffres → minuscules → minuscules attachées |
| 📖 Lire | GS, CP | combinatoire puis lecture de mots | syllabes → mots simples → sons complexes (ou, on, ch…) → mots longs → mots en cursive → mots qui se ressemblent (poule / boule) → petites phrases |
| 🧩 Le mot à construire | GS, CP | écrire un mot en remettant ses lettres dans l'ordre | recopier en majuscules → en minuscules → en lettres attachées → sans modèle (moto, vélo) → mots plus longs, avec 2 lettres en trop |
| 📅 Les jours et les saisons | GS, CP | jours de la semaine, hier et demain, saisons, mois | réciter la semaine, reconnaître une saison → jour d'après → hier et demain, ordre des saisons → dans deux jours, mois |
| 🍎 Compter | MS, GS, CP | dénombrer en touchant chaque objet | jusqu'à 5 → 10 → 15 → 20 |
| 🤲 Donne-moi ! | MS, GS, CP | préparer une quantité demandée | jusqu'à 5, Pilou compte aussi → jusqu'à 10 → nombre à lire ou doigts à regarder → à l'oreille, de 11 à 19 |
| ⚖️ Plus ou moins ? | MS, GS, CP | comparer deux quantités, sans se fier à la place qu'elles prennent | plus (écart net) → plus ou moins, jusqu'à 10 → avec « autant » → nombres écrits jusqu'à 20 |
| ⚔️ La bataille | MS, GS, CP | comparer deux nombres, en jouant contre Pilou | cartes de 1 à 5 → 1 à 10 → sans les points → jusqu'à 20 → additionner deux cartes |
| 🦢 Le jeu de l'oie | MS, GS, CP | avancer d'un nombre de cases sans recompter la case de départ (contre Pilou) | 20 cases, une par une → 30, toucher la case d'arrivée → 40, avec ponts et puits → 50, avec deux dés |
| 🎴 Le memory des nombres | GS, CP | associer un nombre et sa quantité, connaître les amis de 10 | chiffres et doigts jusqu'à 5 → chiffres et jetons jusqu'à 10 → chiffres et doigts, de 4 à 10 → de 11 à 19 → deux cartes qui font 10 → calculs et résultats ; compteur de coups et record |
| 🎶 La comptine | MS, GS, CP | réciter la comptine, continuer à partir d'un nombre, nombre d'après / d'avant / caché | jusqu'à 10 → 15 → 20 → 30 → 50 → 100 |
| 🚀 La fusée | GS, CP | compter à rebours, jusqu'au décollage | de 5 à 1 → de 10 à 1 → nombre caché → jusqu'à 20 → jusqu'à 40 |
| 🔢 Les nombres | GS, CP | écriture chiffrée (12/21 proposés ensemble) | jusqu'à 5 → 10 → 15 → 20 → 30 → 60 → 100 |
| 🔟 Dix et… | GS, CP | reconnaître les nombres de 11 à 19 (14, c'est 10 et 4) | jetons et nombres (11 à 16) → jetons (11 à 19) → à l'oreille, avec pièges (4, 41) |
| ✋ Combien il en manque ? | GS, CP | compléments avec les doigts et le dé (« je veux 5, j'en ai 2 ») | une main (2 à 5) → dé (3 à 6) → deux mains (6 à 10) → sans image (4 + ? = 7) → jusqu'à 20 (8 + ? = 13) |
| ➕ Additions | GS, CP | réunir, calculer | images ≤ 5 → images ≤ 10 → écrit ≤ 10 → compléments à 10 → écrit ≤ 20 → soustractions ≤ 10 |
| 🍬 Les petits problèmes | GS, CP | retirer, ajouter, partager, trouver combien sont partis | objets ≤ 5 → objets ≤ 10, l'enfant barre lui-même → partage équitable entre 2 ou 3 → sans les objets → jusqu'à 20 |
| 🏁 La course | GS, CP | repérer un rang (premier, cinquième, dernier, avant-dernier), dans les deux sens | 5 animaux → jusqu'au 5e, sens variable → 8 animaux, avant-dernier → dire la place d'un animal |
| 🔷 La chasse aux formes | GS, CP | reconnaître carré, rectangle, triangle et disque, même tournés | une forme parmi 4 → toutes les mêmes parmi 8 → parmi 12 avec losanges et ovales → devinettes (« j'ai 3 côtés ») |
| 🧭 Le chemin de Pilou | GS, CP | gauche, droite, haut, bas ; coder et suivre un déplacement | flèches en direct → préparer les flèches puis lancer → avec des arbres à contourner → trouver la case d'arrivée |
| 🔴 Les suites | MS, GS, CP | logique, algorithmes | AB → AAB/ABB → ABC → AABB… → ABAC, ABCD → symbole caché au milieu |
| 🔍 L'intrus | MS, GS, CP | classer, trouver ce que des images ont en commun, comparer des sons | catégories très différentes → plus variées → proches (fruits / légumes, ferme / sauvages) → premier son → rime |
| 🧠 Le sudoku d'images | MS, GS, CP | logique : jamais deux fois la même image sur une ligne, une colonne ou dans un bloc | 3 × 3, Pilou choisit la case → 4 × 4, 4 cases vides → 7 → 10 → 6 × 6, 12 cases vides → 18 |
| 🃏 Memory | tous | mémoire, attention | 4 → 6 → 8 → 12 → 16 → 20 → 24 → 30 cartes, avec un compteur de coups et un record par nombre de cartes |
| 👨‍👩‍👧‍👦 Les 7 familles | GS, CP | écouter, mémoriser qui a quoi, attendre son tour (contre Pilou) | 3 familles de 4 cartes → 5 de 4 → 5 de 6 → 7 de 6 (le vrai jeu, 42 cartes) ; Pilou retient de mieux en mieux |

**🗺️ La carte** : jusqu'à 9 jeux (TPS, PS), ils sont tous affichés. Au-delà (MS, GS, CP), ils sont rangés par thème
(`THEMES` dans `js/activities/index.js`) : lettres et sons, compter et comparer, calculs, formes et espace, découvrir et jouer.

**🚀 Le parcours** (bouton en haut de la carte) : 4 jeux tirés au hasard parmi ceux de la classe de l'enfant, 2 questions chacun,
en alternant langage et maths (sans l'imagier, les memory, les 7 familles, la bataille, le jeu de l'oie, le loto ni le sudoku). Chaque jeu garde et fait évoluer son propre niveau.

**Séance** : 5 questions (une partie pour les memory, les 7 familles, la bataille, le loto et le jeu de l'oie, deux grilles pour le sudoku, moins de questions pour l'imagier), puis un autocollant pour l'album.
**Réponses au hasard** (GS et CP) : après une erreur, les cartes se bloquent 3 secondes. dans les jeux à questions, à partir de 4 erreurs sur 5 questions (2 comptées au plus par question), l'enfant ne gagne pas d'autocollant et perd le dernier. Pilou le prévient avant.
Quand l'album est complet (48 autocollants), l'enfant gagne un trophée et un nouvel album commence ; ses niveaux et ses progrès ne changent pas.
**Niveau adaptatif** : +1 après 3 réussites du premier coup d'affilée (2 grilles réussies pour le sudoku, 1 partie réussie pour les memory, les 7 familles, la bataille, le loto et le jeu de l'oie), −1 après 2 difficultés d'affilée.
La montée de niveau est annoncée à l'enfant.
On peut aussi le régler à la main dans *Espace parents → Progrès*.
**Limite quotidienne** : réglable par enfant (Pilou « va dormir » quand elle est atteinte).

L'espace parents est protégé par une multiplication (7 × 8…), pour que les enfants n'y aillent pas par hasard.

## Mettre sa propre voix

**Dans l'application** : *Espace parents → Enregistrer ma voix*. Appuie sur ● Enregistrer, dis la phrase, puis ■ Stop.
Ta voix remplace aussitôt la synthèse pour cette phrase. Les silences sont coupés et le volume égalisé automatiquement.
Les phrases les plus fréquentes (félicitations, consignes) sont proposées d'emblée ; les autres apparaissent dès que
les enfants les ont entendues.
Les **sons des lettres** (« sss », « fff »…) sont à enregistrer en priorité : c'est ce que la synthèse dit le moins bien.
Cherche « son de la lettre » dans la liste, et dis le son seul, sans « e » derrière. Il faut une adresse sécurisée pour accéder au micro (`localhost` ou `https://`).

Ces enregistrements restent **sur l'appareil** (IndexedDB du navigateur). Pour les avoir partout :
1. les télécharger (bouton ⬇, fichiers `.wav` déjà nommés correctement) ;
2. les mettre dans `audio/voix/` ;
3. lancer `python3 tools/audio_manifest.py`.

On peut aussi y déposer des enregistrements faits ailleurs (mp3, m4a, wav ; évite ogg/webm que l'iPad ne lit pas),
avec le nom de fichier indiqué dans la liste. Ordre de priorité : enregistrement de l'appareil 🎙️, puis fichier 📁, puis synthèse.

**Qualité de la synthèse vocale** : elle dépend de l'appareil. Les voix « Natural » d'Edge, « Google français »
de Chrome, ou Amélie/Thomas sur iPad sont bonnes. Le choix de la voix et la vitesse se règlent dans l'espace parents.

## Écriture cursive

La cursive utilise la police **Playwrite FR Trad** (écriture scolaire française traditionnelle, licence libre SIL OFL :
`fonts/OFL.txt`), incluse dans l'application pour fonctionner hors ligne.

## Modifier le contenu

- `js/data.js` : les mots, images (emoji), couleurs, autocollants. Pour les syllabes, le champ `s` contient la
  prononciation de chaque syllabe pour la synthèse vocale (on écrit parfois un homophone : `['ba', 'tôt']` pour *bateau*).
- `js/activities/` : une activité par fichier. Pour en créer une, copier une activité existante et l'ajouter
  dans `js/activities/index.js`, avec son thème (et dans la liste `ASSETS` de `sw.js` pour le hors ligne).

## Organisation du code

Pas de dépendance ni d'étape de compilation : HTML, CSS et JavaScript (modules ES).

```
index.html, manifest.webmanifest, sw.js   page, installation, hors ligne
css/style.css
js/app.js        écrans : accueil, carte, récompense, album, espace parents
js/runner.js     déroulement d'une séance, niveau adaptatif, questions à choix
js/speech.js     voix (enregistrement sinon synthèse)
js/recorder.js   enregistrement au micro, nettoyage du son, stockage local
js/sound.js      bruitages synthétisés
js/storage.js    sauvegarde locale
js/data.js       contenu
js/activities/   les jeux
```
