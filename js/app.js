import { getState, save, addProfile, removeProfile, activityState, limitReached, exportData, importData, todayKey } from './storage.js';
import { initSpeech, say, sayAll, stop, listFrenchVoices, setVoice, onVoicesChanged, hasRecording, recordingSource, setLocalRecording, localRecordingURL, slug } from './speech.js';
import { canRecord, startRecording, cleanUp, saveRecording, deleteRecording } from './recorder.js';
import { sfx } from './sound.js';
import { el, pick, randInt, confetti, animate } from './ui.js';
import { ACTIVITIES, THEMES, themeOf } from './activities/index.js';
import { PAIRS } from './activities/memory.js';
import parcours from './activities/parcours.js';
import { runSession, PRAISE, RETRY } from './runner.js';
import { STICKERS, TROPHIES, AVATARS, GRADES, DEFAULT_DAILY_LIMIT, LETTER_SOUNDS } from './data.js';

const root = document.getElementById('app');
const gradeLabel = g => GRADES.find(([k]) => k === g)?.[1] ?? g;
const activitiesFor = p => (p.grade === 'TOUT' ? ACTIVITIES : ACTIVITIES.filter(a => a.grades.includes(p.grade)));

let leaveHook = null; // ex. couper le micro si on quitte l'écran pendant un enregistrement

function screen(cls, ...children) {
  leaveHook?.();
  leaveHook = null;
  const s = el('div', { class: `screen ${cls}` }, ...children);
  root.replaceChildren(s);
  scrollTo(0, 0);
  return s;
}

const topbar = (onBack, middle, right) => el('header', { class: 'topbar' },
  el('button', { class: 'btn-round', 'aria-label': 'Retour', onClick: onBack }, '⬅'),
  el('div', { class: 'who' }, middle),
  right ?? el('span', { class: 'spacer' }));

/* ---------- Accueil : qui joue ? ---------- */
function home() {
  stop();
  const { profiles } = getState();
  if (!profiles.length) return parent({ firstRun: true });
  screen('home',
    el('button', { class: 'parent-link', onClick: parentGate }, '⚙️ Parents'),
    el('h1', { class: 'logo' }, el('span', { class: 'logo-owl' }, '🦉'), 'Pilou'),
    el('p', { class: 'subtitle' }, 'Qui joue aujourd’hui ?'),
    el('div', { class: 'profiles' }, profiles.map(p =>
      el('button', {
        class: 'profile-card',
        onClick: () => { sfx.tap(); say(`Bonjour ${p.name} !`); map(p); },
      }, el('span', { class: 'avatar' }, p.avatar), el('span', { class: 'name' }, p.name)))));
}

/* ---------- La carte des activités ---------- */
const FLAT_MAP_MAX = 9; // au-delà, la carte montre des thèmes au lieu de tous les jeux

const mapBar = (p, onBack, here) => topbar(onBack, [el('span', { class: 'avatar sm' }, p.avatar), p.name],
  el('button', { class: 'btn-pill', onClick: () => album(p, here) }, p.trophies > 0 && el('span', { class: 'cups' }, `🏆 ${p.trophies} `), '📒 ', String(p.stickers.length)));

function map(p) {
  const tired = limitReached(p);
  const games = activitiesFor(p);
  const here = () => map(p);
  screen('map',
    mapBar(p, home, here),
    tired
      ? el('div', { class: 'tired' },
          el('div', { class: 'tired-owl' }, '😴'),
          el('p', {}, 'Pilou est fatigué… On rejoue demain !'),
          el('button', { class: 'btn-big', onClick: () => album(p) }, '📒 Mon album'))
      : [
          el('button', { class: 'parcours-btn', onClick: () => { sfx.tap(); play(p, parcours, here); } },
            el('span', { class: 'island-emoji' }, parcours.emoji),
            el('span', {}, el('b', {}, parcours.title), el('small', {}, 'Plusieurs jeux à la suite'))),
          el('div', { class: `islands${games.length > FLAT_MAP_MAX ? ' themes' : ''}` }, games.length <= FLAT_MAP_MAX
            ? games.map(a => island(p, a, here))
            : THEMES.map(t => themeIsland(p, t, games.filter(a => themeOf(a) === t)))),
        ]);
  if (tired) say('Pilou est fatigué. On rejoue demain !');
}

function themeIsland(p, t, games) {
  return games.length > 0 && el('button', {
    class: 'island',
    style: { '--c': t.color },
    onClick: () => { sfx.tap(); say(t.title); theme(p, t, games); },
  },
  el('span', { class: 'island-emoji' }, t.emoji),
  el('span', { class: 'island-title' }, t.title),
  el('span', { class: 'theme-games', 'aria-hidden': 'true' }, games.map(a => el('span', {}, a.emoji))));
}

/** Les jeux d'un thème. On y revient après chaque partie. */
function theme(p, t, games) {
  if (limitReached(p)) return map(p);
  const here = () => theme(p, t, games);
  screen('map',
    mapBar(p, () => map(p), here),
    el('h2', { class: 'theme-title', style: { '--c': t.color } }, `${t.emoji} ${t.title}`),
    el('div', { class: 'islands' }, games.map(a => island(p, a, here))));
}

function island(p, a, back) {
  const lvl = activityState(p, a).level;
  return el('button', {
    class: 'island',
    style: { '--c': a.color },
    onClick: () => { sfx.tap(); play(p, a, back); },
  },
  el('span', { class: 'island-emoji' }, a.emoji),
  el('span', { class: 'island-title' }, a.title),
  el('span', { class: 'lvl', title: `Niveau ${lvl}` }, Array.from({ length: a.maxLevel }, (_, i) => el('i', { class: i < lvl ? 'on' : '' }))));
}

/** `back` : l'écran (carte ou thème) d'où l'on vient. */
function play(p, a, back) {
  runSession({ activity: a, profile: p, root, onExit: back, onDone: ({ leveledUp, careless }) => (careless ? stickerLost(p, a, back) : reward(p, a, back, leveledUp)) });
}

/* ---------- Récompense ---------- */
const trophy = i => TROPHIES[i % TROPHIES.length];
const missingStickers = p => STICKERS.filter(s => !p.stickers.includes(s));

/** Album complet : un trophée de plus et un album vide. Les niveaux et les progrès ne bougent pas. */
function closeAlbum(p) {
  if (missingStickers(p).length) return null;
  p.trophies = (p.trophies ?? 0) + 1;
  p.stickers = [];
  return trophy(p.trophies - 1);
}

function reward(p, a, back, leveledUp = false) {
  const before = closeAlbum(p); // album déjà plein avant l'arrivée des trophées
  const sticker = pick(missingStickers(p));
  p.stickers.push(sticker);
  const won = closeAlbum(p) ?? before;
  save();
  if (won) return trophyWon(p, won, sticker, back, leveledUp);
  screen('reward',
    el('div', { class: 'sticker-big' }, sticker),
    el('h2', {}, `Bravo ${p.name} !`),
    el('p', {}, 'Un nouvel autocollant pour ton album !'),
    leveledUp && el('p', { class: 'levelup-note' }, '⬆️ Niveau supérieur ! La prochaine fois, ce sera plus difficile.'),
    el('div', { class: 'row' },
      el('button', { class: 'btn-big', onClick: () => (limitReached(p) ? map(p) : play(p, a, back)) }, '🔁 Encore'),
      el('button', { class: 'btn-big alt', onClick: back }, '🗺️ La carte')));
  sfx.win();
  confetti(40);
  sayAll([`Bravo ${p.name} ! Tu as gagné un autocollant !`, leveledUp && 'Et tu passes au niveau supérieur !']);
}

/** Trop d'erreurs : pas de nouvel autocollant, et le dernier gagné s'en va (jamais un trophée). */
function stickerLost(p, a, back) {
  const lost = p.stickers.pop();
  save();
  const text = lost ? 'Tu perds un autocollant.' : "Pas d'autocollant cette fois.";
  screen('reward',
    el('div', { class: `sticker-big${lost ? ' lost' : ''}` }, lost ?? '🦉'),
    el('h2', {}, "Beaucoup d'erreurs…"),
    el('p', {}, text),
    el('p', {}, 'Réfléchis bien avant de toucher, et tu en gagneras un autre !'),
    el('div', { class: 'row' },
      el('button', { class: 'btn-big', onClick: () => (limitReached(p) ? map(p) : play(p, a, back)) }, '🔁 Je réessaie'),
      el('button', { class: 'btn-big alt', onClick: back }, '🗺️ La carte')));
  sfx.oops();
  sayAll([`Oh, il y a eu beaucoup d'erreurs. ${text}`, 'Réfléchis bien avant de toucher, et tu en gagneras un autre !']);
}

/** Le dernier autocollant de l'album : on fête le trophée. */
function trophyWon(p, won, sticker, back, leveledUp) {
  screen('reward',
    el('div', { class: 'sticker-big' }, won.e),
    el('h2', {}, `Bravo ${p.name} !`),
    el('p', {}, `${sticker} Ton album est complet ! Tu gagnes ${won.un} !`),
    el('p', {}, '📒 Un nouvel album commence.'),
    leveledUp && el('p', { class: 'levelup-note' }, '⬆️ Niveau supérieur ! La prochaine fois, ce sera plus difficile.'),
    el('div', { class: 'row' },
      el('button', { class: 'btn-big', onClick: () => album(p, back) }, '🏆 Mes trophées'),
      el('button', { class: 'btn-big alt', onClick: back }, '🗺️ La carte')));
  sfx.win();
  confetti(90);
  sayAll([`Bravo ${p.name} ! Ton album est complet !`, `Tu gagnes ${won.un} !`, 'Et maintenant, un nouvel album commence.', leveledUp && 'Et tu passes au niveau supérieur !']);
}

/** Les trophées gagnés, puis le prochain en gris. */
function trophyShelf(p) {
  const n = p.trophies ?? 0;
  return el('div', { class: 'shelf' },
    Array.from({ length: n }, (_, i) => el('button', {
      'aria-label': trophy(i).un,
      onClick: e => { sfx.tap(); animate(e.currentTarget, 'boing'); say(`Tu as gagné ${trophy(i).un} !`); },
    }, trophy(i).e)),
    el('button', {
      class: 'next', 'aria-label': 'Prochain trophée',
      onClick: () => { sfx.tap(); say(`Remplis ton album, et tu gagneras ${trophy(n).un} !`); },
    }, trophy(n).e));
}

/* ---------- Album d'autocollants ---------- */
function album(p, back = () => map(p)) {
  const owned = new Set(p.stickers);
  screen('album',
    topbar(back, ['📒 ', `${owned.size} / ${STICKERS.length}`]),
    trophyShelf(p),
    el('div', { class: 'album-grid' }, STICKERS.map(s => (owned.has(s)
      ? el('button', { class: 'slot full', onClick: e => { sfx.tap(); animate(e.currentTarget, 'boing'); } }, s)
      : el('div', { class: 'slot' }, '?')))));
}

/* ---------- Espace parents ---------- */
function parentGate() {
  const a = randInt(6, 9);
  const b = randInt(6, 9);
  const input = el('input', { type: 'number', inputmode: 'numeric', class: 'gate-input', autocomplete: 'off' });
  const msg = el('p', { class: 'note' });
  screen('parent',
    el('div', { class: 'panel gate' },
      el('h2', {}, 'Espace parents'),
      el('p', {}, `Combien font ${a} × ${b} ?`),
      el('form', {
        onSubmit: e => {
          e.preventDefault();
          if (Number(input.value) === a * b) parent();
          else { msg.textContent = 'Ce n’est pas ça.'; input.value = ''; }
        },
      }, input, el('button', { class: 'btn primary', type: 'submit' }, 'Entrer')),
      msg,
      el('button', { class: 'btn ghost', onClick: home }, '← Retour')));
  input.focus();
}

function parent({ firstRun = false } = {}) {
  const s = getState();
  screen('parent', el('div', { class: 'panel' },
    el('div', { class: 'phead' },
      el('h2', {}, '⚙️ Espace parents'),
      s.profiles.length > 0 && el('button', { class: 'btn', onClick: home }, 'Fermer')),
    firstRun && el('p', { class: 'note' }, 'Bienvenue ! Commence par créer un profil pour chaque enfant.'),

    el('h3', {}, 'Enfants'),
    s.profiles.map(p => el('div', { class: 'prow' },
      el('span', { class: 'avatar sm' }, p.avatar),
      el('div', { class: 'pinfo' }, el('strong', {}, p.name),
        el('small', {}, `${gradeLabel(p.grade)} · ${p.stickers.length} autocollants · ${p.trophies ? `${p.trophies} 🏆 · ` : ''}${p.dailyLimit ? `${p.dailyLimit} séances/jour` : 'sans limite'}`)),
      el('button', { class: 'btn', onClick: () => stats(p) }, 'Progrès'),
      el('button', { class: 'btn', onClick: () => profileForm(p) }, 'Modifier'))),
    el('button', { class: 'btn primary', onClick: () => profileForm(null) }, '+ Ajouter un enfant'),

    el('h3', {}, 'Sauvegarde'),
    backupSection(),

    el('h3', {}, 'Voix'),
    voiceSection(),

    el('h3', {}, 'Enregistrer ma voix'),
    recordingsSection()));
}

function backupSection() {
  const status = el('p', { class: 'note', hidden: true });
  const show = msg => { status.textContent = msg; status.hidden = false; };

  const download = () => {
    const url = URL.createObjectURL(new Blob([exportData()], { type: 'application/json' }));
    const a = el('a', { href: url, download: `pilou-progres-${todayKey()}.json` });
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    show('Fichier enregistré dans les téléchargements.');
  };

  const input = el('input', {
    type: 'file', accept: '.json,application/json', hidden: true,
    onChange: async () => {
      const file = input.files[0];
      input.value = '';
      if (!file) return;
      if (!confirm('Remplacer les profils et les progrès de cet appareil par ceux du fichier ?')) return;
      try {
        const profiles = importData(await file.text());
        parent();
        // parent() reconstruit l'écran : on affiche le message dans la nouvelle section.
        const note = root.querySelector('.backup .note');
        if (note) { note.textContent = `Progrès restaurés : ${profiles.map(p => p.name).join(', ') || 'aucun profil'}.`; note.hidden = false; }
      } catch (e) {
        show(e.message);
      }
    },
  });

  return el('div', { class: 'backup' },
    el('p', {}, 'Les progrès sont enregistrés automatiquement, mais seulement sur cet appareil. '
      + 'Pour les retrouver sur un autre appareil, ou les mettre à l’abri, enregistre un fichier puis restaure-le ailleurs.'),
    el('div', { class: 'row' },
      el('button', { class: 'btn', onClick: download }, '⬇ Sauvegarder les progrès'),
      el('button', { class: 'btn', onClick: () => input.click() }, '⬆ Restaurer'),
      input),
    status);
}

function profileForm(p) {
  const isNew = !p;
  const data = p ? { ...p } : { name: '', grade: 'GS', avatar: pick(AVATARS), dailyLimit: DEFAULT_DAILY_LIMIT.GS };
  const name = el('input', { type: 'text', value: data.name, placeholder: 'Prénom', maxlength: 20 });
  const grade = el('select', {
    onChange: () => { if (isNew || grade.value === 'TOUT') limit.value = DEFAULT_DAILY_LIMIT[grade.value]; },
  }, GRADES.map(([k, label]) => el('option', { value: k, selected: k === data.grade }, label)));
  const limit = el('select', {}, [0, 2, 3, 4, 5, 6, 8, 10].map(n =>
    el('option', { value: n, selected: n === (data.dailyLimit ?? 0) }, n ? `${n} séances par jour` : 'Sans limite')));
  let avatar = data.avatar;
  const avatars = el('div', { class: 'avatar-pick' }, AVATARS.map(a => el('button', {
    type: 'button',
    class: a === avatar ? 'sel' : '',
    onClick: e => { avatar = a; [...avatars.children].forEach(c => c.classList.remove('sel')); e.currentTarget.classList.add('sel'); },
  }, a)));

  screen('parent', el('div', { class: 'panel' },
    el('h2', {}, isNew ? 'Nouvel enfant' : `Modifier ${p.name}`),
    el('form', {
      class: 'form',
      onSubmit: e => {
        e.preventDefault();
        const values = { name: name.value.trim(), grade: grade.value, avatar, dailyLimit: Number(limit.value) };
        if (!values.name) { name.focus(); return; }
        if (isNew) addProfile(values);
        else { Object.assign(p, values); save(); }
        parent();
      },
    },
    el('label', {}, 'Prénom', name),
    el('label', {}, 'Niveau', grade),
    el('label', {}, 'Séances par jour (une séance ≈ 3 à 5 minutes)', limit),
    el('div', { class: 'label' }, 'Avatar', avatars),
    el('div', { class: 'row' },
      el('button', { class: 'btn primary', type: 'submit' }, 'Enregistrer'),
      el('button', { class: 'btn', type: 'button', onClick: () => parent() }, 'Annuler'),
      !isNew && el('button', {
        class: 'btn danger', type: 'button',
        onClick: () => { if (confirm(`Supprimer le profil de ${p.name} et toute sa progression ?`)) { removeProfile(p.id); parent(); } },
      }, 'Supprimer')))));
  if (isNew) name.focus();
}

function stats(p) {
  const acts = activitiesFor(p).concat(ACTIVITIES.filter(a => !activitiesFor(p).includes(a) && p.activities[a.id]));
  screen('parent', el('div', { class: 'panel' },
    el('div', { class: 'phead' },
      el('h2', {}, `${p.avatar} Progrès de ${p.name}`),
      el('button', { class: 'btn', onClick: () => parent() }, '← Retour')),
    el('p', { class: 'note' }, 'Le niveau monte après 3 bonnes réponses du premier coup d’affilée, et redescend après 2 difficultés d’affilée.'),
    el('table', { class: 'stats' },
      el('thead', {}, el('tr', {}, ['Activité', 'Niveau', 'Séances', 'Réussite du 1er coup', ''].map(h => el('th', {}, h)))),
      el('tbody', {}, acts.map(a => {
        const st = p.activities[a.id];
        const pct = st?.total ? `${Math.round((100 * st.correct) / st.total)} %` : '–';
        const lvl = el('select', {
          onChange: e => { activityState(p, a).level = Number(e.target.value); save(); },
        }, Array.from({ length: a.maxLevel }, (_, i) => el('option', { value: i + 1, selected: i + 1 === activityState(p, a).level }, `${i + 1} / ${a.maxLevel}`)));
        return el('tr', {},
          el('td', {}, `${a.emoji} ${a.title}`),
          el('td', {}, lvl),
          el('td', {}, String(st?.sessions ?? 0)),
          el('td', {}, pct),
          el('td', {}, el('button', {
            class: 'btn small',
            onClick: () => { delete p.activities[a.id]; save(); stats(p); },
          }, 'Réinitialiser')));
      }))),
    memoryRecords(p)));
  save(); // activityState peut avoir créé des entrées
}

/** Les records du memory, un par nombre de cartes. On peut les corriger à la main. */
function memoryRecords(p) {
  const a = ACTIVITIES.find(x => x.id === 'memory');
  const best = (activityState(p, a).best ??= {});
  return el('div', {},
    el('h3', {}, '🏆 Records du memory'),
    el('p', { class: 'note' }, 'Le plus petit nombre de coups pour chaque nombre de cartes. Vide : pas encore de record.'),
    el('div', { class: 'records' }, PAIRS.map(pairs => {
      const cards = pairs * 2;
      return el('label', {}, `${cards} cartes`, el('input', {
        type: 'number',
        min: String(pairs),
        value: best[cards] ? String(best[cards]) : '',
        onChange: e => {
          const n = Math.floor(Number(e.target.value));
          if (n >= pairs) best[cards] = n; else delete best[cards]; // impossible en moins d'un coup par paire
          e.target.value = best[cards] ?? '';
          save();
        },
      }));
    })));
}

function voiceSection() {
  const s = getState();
  const select = el('select', { onChange: e => setVoice(e.target.value) });
  const warn = el('p', { class: 'note' });
  const fill = () => {
    const voices = listFrenchVoices();
    select.replaceChildren(
      el('option', { value: '' }, 'Automatique (la meilleure trouvée)'),
      ...voices.map(v => el('option', { value: v.voiceURI, selected: v.voiceURI === s.settings.voiceURI }, `${v.name} (${v.lang})`)));
    warn.textContent = voices.length ? '' : 'Aucune voix française trouvée sur cet appareil : installe-en une dans les réglages du système (Langue → Voix / Synthèse vocale).';
  };
  fill();
  const off = onVoicesChanged(() => (select.isConnected ? fill() : off()));
  const rate = el('input', {
    type: 'range', min: 0.6, max: 1.2, step: 0.05, value: s.settings.rate,
    onChange: e => { s.settings.rate = Number(e.target.value); save(); },
  });
  return el('div', { class: 'form' },
    el('label', {}, 'Voix', select),
    el('label', {}, 'Vitesse', rate),
    el('div', { class: 'row' }, el('button', { class: 'btn', onClick: () => say('Bonjour ! Je suis Pilou. On va bien s’amuser ensemble !') }, '▶ Tester')),
    warn);
}

/* ---------- Enregistrer sa voix ---------- */
// Phrases utiles quoi qu'il arrive : proposées même si elles n'ont pas encore été entendues.
const COMMON_PHRASES = [
  ...PRAISE, ...RETRY,
  'Bravo ! Ça devient plus difficile !', 'Et tu passes au niveau supérieur !', 'Regarde bien !',
  'Touche les animaux pour les entendre !', 'Tu as écouté tous les animaux !',
  'Retourne les cartes et trouve les paires !', 'Tu as trouvé toutes les paires !', 'Nouveau record !',
  "Qu'est-ce qui vient après ?", 'Lis le mot et touche la bonne image !',
  'Pilou est fatigué. On rejoue demain !',
  ...Object.values(LETTER_SOUNDS).map(s => s.son),
];
// « sss » seul ne serait pas clair dans la liste.
const SOUND_LABELS = Object.fromEntries(Object.entries(LETTER_SOUNDS).map(([l, s]) => [s.son, `${s.son} (le son de la lettre ${l})`]));
const phraseLabel = text => SOUND_LABELS[text] ?? text;
let recFilter = 'todo';
let recQuery = '';
let recording = null; // { key, session }

function recordingsSection() {
  const ok = canRecord();
  const msg = el('p', { class: 'note rec-msg' });
  const list = el('div', { class: 'phrases' });
  const counter = el('p', {});

  const filters = [['todo', 'À enregistrer'], ['done', 'Enregistrées'], ['all', 'Toutes']];
  const tabs = el('div', { class: 'rec-tabs' }, filters.map(([k, label]) => el('button', {
    class: `btn small ${k === recFilter ? 'primary' : ''}`,
    onClick: e => { recFilter = k; [...tabs.children].forEach(b => b.classList.remove('primary')); e.currentTarget.classList.add('primary'); renderList(); },
  }, label)));
  const search = el('input', {
    type: 'search', placeholder: 'Chercher une phrase…', value: recQuery,
    onInput: e => { recQuery = e.target.value.trim().toLowerCase(); renderList(); },
  });

  function renderList() {
    const common = new Set(COMMON_PHRASES.map(slug));
    const all = new Map(COMMON_PHRASES.map(t => [slug(t), t]));
    for (const [k, t] of Object.entries(getState().spoken)) if (!all.has(k)) all.set(k, t);
    const entries = [...all.entries()];
    counter.textContent = `${entries.filter(([k]) => hasRecording(k)).length} / ${entries.length} phrases avec ta voix.`;
    const shown = entries
      .filter(([k]) => recFilter === 'all' || (recFilter === 'done') === hasRecording(k))
      .filter(([, t]) => !recQuery || phraseLabel(t).toLowerCase().includes(recQuery))
      .sort((a, b) => (common.has(b[0]) - common.has(a[0])) || a[1].localeCompare(b[1], 'fr'));
    list.replaceChildren(...(shown.length ? shown.map(([k, text]) => row(k, text)) : [el('p', { class: 'note' }, 'Aucune phrase ici.')]));
  }

  function row(key, text) {
    const src = recordingSource(key);
    const isRec = recording?.key === key;
    return el('div', { class: `phrase ${src ? 'ok' : ''} ${isRec ? 'recording' : ''}` },
      el('span', { title: { local: 'Ta voix (cet appareil)', file: 'Fichier audio/voix/' }[src] ?? 'Voix de synthèse' },
        { local: '🎙️', file: '📁' }[src] ?? '⬜'),
      el('button', { class: 'ptext', title: 'Écouter', onClick: () => say(text) }, '▶ ', phraseLabel(text)),
      el('div', { class: 'pbtns' },
        ok && el('button', { class: `btn small rec ${isRec ? 'on' : ''}`, onClick: () => toggle(key, text) }, isRec ? '■ Stop' : '● Enregistrer'),
        src === 'local' && el('a', { class: 'btn small', href: localRecordingURL(key), download: `${key}.wav`, title: 'Télécharger' }, '⬇'),
        src === 'local' && el('button', {
          class: 'btn small', title: 'Supprimer',
          onClick: async () => { await deleteRecording(key); setLocalRecording(key, null); renderList(); },
        }, '🗑')));
  }

  async function toggle(key, text) {
    if (recording) {
      const { key: k, text: t, session } = recording;
      recording = null;
      leaveHook = null;
      msg.textContent = 'Traitement…';
      renderList();
      try {
        const wav = await cleanUp(await session.stop());
        if (!wav) msg.textContent = 'Je n’ai rien entendu : réessaie en parlant un peu plus fort.';
        else {
          await saveRecording(k, wav);
          setLocalRecording(k, wav);
          msg.textContent = `Enregistré : « ${t} »`;
          say(t); // réécoute immédiate
        }
      } catch (e) {
        console.warn(e);
        msg.textContent = 'L’enregistrement a échoué.';
      }
      renderList();
      if (k === key) return; // sinon : on enchaîne sur la phrase demandée
    }
    stop();
    try {
      recording = { key, text, session: await startRecording() };
      leaveHook = () => { recording?.session.stop(); recording = null; };
      msg.textContent = `🔴 Parle maintenant : « ${text} », puis appuie sur Stop.`;
    } catch (e) {
      msg.textContent = 'Impossible d’utiliser le micro (accès refusé ?).';
    }
    renderList();
  }

  renderList();
  return el('div', {},
    el('p', { class: 'note' },
      'Appuie sur ● Enregistrer, dis la phrase, puis ■ Stop : ta voix remplace aussitôt la voix de synthèse. ',
      'Les silences sont coupés et le volume ajusté automatiquement. Touche une phrase pour l’écouter. ',
      'Les phrases les plus fréquentes sont en haut ; les autres apparaissent quand les enfants les ont entendues.'),
    !ok && el('p', { class: 'note warn' }, 'L’enregistrement nécessite le micro et une adresse sécurisée (https:// ou localhost).'),
    el('div', { class: 'rec-tools' }, tabs, search),
    counter, msg, list,
    el('details', { class: 'note' },
      el('summary', {}, 'Utiliser ces enregistrements sur un autre appareil'),
      el('p', {}, 'Les enregistrements restent sur cet appareil (dans ce navigateur). Pour les mettre dans l’application elle-même : ',
        'télécharge-les (⬇), place les fichiers dans ', el('code', {}, 'audio/voix/'), ' puis lance ',
        el('code', {}, 'python3 tools/audio_manifest.py'), '. Ils apparaîtront alors avec 📁 sur tous les appareils.')));
}

/* ---------- Démarrage ---------- */
initSpeech();
home();

if ('serviceWorker' in navigator && isSecureContext) {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}
navigator.storage?.persist?.().catch(() => {});
