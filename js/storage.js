// Tout est stocké dans le navigateur (localStorage) : pas de compte, pas de serveur.
const KEY = 'pilou.v1';
let state = null;
let timer = null;

const fresh = () => ({
  version: 1,
  profiles: [],
  settings: { voiceURI: '', rate: 0.9 },
  spoken: {}, // phrases déjà prononcées : nom de fichier -> texte (pour enregistrer sa voix)
});

export function load() {
  try { state = JSON.parse(localStorage.getItem(KEY)); } catch { state = null; }
  if (!state || typeof state !== 'object') state = fresh();
  const f = fresh();
  for (const k of Object.keys(f)) state[k] ??= f[k];
  state.settings = { ...f.settings, ...state.settings };
  return state;
}

export const getState = () => state ?? load();

export function save() {
  clearTimeout(timer);
  timer = null;
  try { localStorage.setItem(KEY, JSON.stringify(getState())); } catch (e) { console.warn('Sauvegarde impossible', e); }
}

export function saveSoon() {
  if (!timer) timer = setTimeout(save, 1000);
}

/** Le contenu d'un fichier de sauvegarde (profils, progrès, autocollants). */
export function exportData() {
  return JSON.stringify({ app: 'pilou', savedAt: new Date().toISOString(), data: getState() }, null, 1);
}

/**
 * Remplace les données de l'appareil par celles d'un fichier de sauvegarde.
 * Le choix de la voix reste celui de l'appareil (les voix ne sont pas les mêmes partout).
 * Renvoie les profils restaurés ; lève une erreur si le fichier n'est pas une sauvegarde Pilou.
 */
export function importData(text) {
  let file;
  try { file = JSON.parse(text); } catch { throw new Error('Ce fichier n’est pas une sauvegarde Pilou.'); }
  const data = file?.app === 'pilou' ? file.data : null;
  if (!data || !Array.isArray(data.profiles)) throw new Error('Ce fichier n’est pas une sauvegarde Pilou.');
  const current = getState();
  state = { ...data, settings: current.settings, spoken: { ...data.spoken, ...current.spoken } };
  save();
  load();
  return state.profiles;
}

const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36);

export function addProfile(data) {
  const p = { id: uid(), stickers: [], activities: {}, today: { date: '', sessions: 0 }, ...data };
  getState().profiles.push(p);
  save();
  return p;
}

export function removeProfile(id) {
  const s = getState();
  s.profiles = s.profiles.filter(p => p.id !== id);
  save();
}

export function activityState(profile, activity) {
  return (profile.activities[activity.id] ??= {
    level: activity.startLevel?.(profile.grade) ?? 1,
    sessions: 0, total: 0, correct: 0, streak: 0, struggles: 0,
  });
}

export function todayKey() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export const sessionsToday = p => (p.today?.date === todayKey() ? p.today.sessions : 0);

export function countSession(p) {
  const k = todayKey();
  if (p.today?.date !== k) p.today = { date: k, sessions: 0 };
  p.today.sessions++;
  save();
}

export const limitReached = p => (p.dailyLimit || 0) > 0 && sessionsToday(p) >= p.dailyLimit;

export function logSpoken(key, text) {
  const s = getState();
  if (!s.spoken[key]) { s.spoken[key] = text; saveSoon(); }
}

addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden' && timer) save(); });
