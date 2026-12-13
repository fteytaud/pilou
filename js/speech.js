// Voix : un enregistrement (audio/voix/<nom>.mp3…) s'il existe, sinon la synthèse vocale.
import { getState, save, logSpoken } from './storage.js';
import { sleep } from './ui.js';
import { SPOKEN_AS } from './data.js';
import { loadRecordings } from './recorder.js';

const hasTTS = 'speechSynthesis' in window;
const PREFERRED = [/natural/i, /google/i, /am[ée]lie/i, /audrey/i, /aur[ée]lie/i, /marie/i, /thomas/i, /denise|julie|hortense/i];

let voice = null;
const recorded = new Map(); // nom sans extension -> nom de fichier (audio/voix/)
const local = new Map();    // nom -> URL d'un enregistrement fait dans l'application (prioritaire)
const listeners = new Set();
let gen = 0;          // incrémenté à chaque nouvelle prise de parole : annule les phrases en attente
let current = null;   // { audio?, done }
let speaking = 0;

export const slug = text => text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
  .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

export const listFrenchVoices = () => (hasTTS ? speechSynthesis.getVoices().filter(v => /^fr/i.test(v.lang)) : []);
/** 'local' (enregistré dans l'appli), 'file' (audio/voix/) ou null (synthèse vocale). */
export const recordingSource = key => (local.has(key) ? 'local' : recorded.has(key) ? 'file' : null);
export const hasRecording = key => recordingSource(key) !== null;

export const localRecordingURL = key => local.get(key);

export function setLocalRecording(key, blob) {
  if (local.has(key)) URL.revokeObjectURL(local.get(key));
  if (blob) local.set(key, URL.createObjectURL(blob));
  else local.delete(key);
}

function pickVoice() {
  const vs = listFrenchVoices();
  const wanted = getState().settings.voiceURI;
  if (wanted) { const v = vs.find(v => v.voiceURI === wanted); if (v) return v; }
  for (const re of PREFERRED) {
    const v = vs.find(v => re.test(v.name) && /fr[-_]FR/i.test(v.lang)) ?? vs.find(v => re.test(v.name));
    if (v) return v;
  }
  return vs.find(v => /fr[-_]FR/i.test(v.lang)) ?? vs[0] ?? null;
}

export function onVoicesChanged(fn) { listeners.add(fn); return () => listeners.delete(fn); }

export function setVoice(uri) {
  getState().settings.voiceURI = uri;
  save();
  voice = pickVoice();
}

export function initSpeech() {
  if (hasTTS) {
    voice = pickVoice();
    speechSynthesis.onvoiceschanged = () => { voice = pickVoice(); listeners.forEach(f => f()); };
  }
  fetch('audio/manifest.json', { cache: 'no-cache' })
    .then(r => (r.ok ? r.json() : []))
    .then(list => { for (const f of list) recorded.set(f.replace(/\.[a-z0-9]+$/i, ''), f); })
    .catch(() => {});
  loadRecordings().then(m => m.forEach((blob, key) => setLocalRecording(key, blob)));
}

function setSpeaking(delta) {
  speaking = Math.max(0, speaking + delta);
  document.body.classList.toggle('speaking', speaking > 0);
}

function speakOne(text) {
  return new Promise(resolve => {
    const key = slug(text);
    logSpoken(key, text);
    let finished = false;
    const done = () => {
      if (finished) return;
      finished = true;
      setSpeaking(-1);
      if (current?.done === done) current = null;
      resolve();
    };
    setSpeaking(1);

    const file = recorded.get(key);
    const url = local.get(key) ?? (file && `audio/voix/${encodeURIComponent(file)}`);
    if (url) {
      const audio = new Audio(url);
      current = { audio, done };
      audio.onended = done;
      audio.onerror = done;
      audio.play().catch(done);
      return;
    }
    if (!hasTTS) { setTimeout(done, 300); return; }

    const u = new SpeechSynthesisUtterance(SPOKEN_AS[text] ?? text);
    u.lang = voice?.lang ?? 'fr-FR';
    if (voice) u.voice = voice;
    u.rate = getState().settings.rate ?? 0.9;
    u.pitch = 1.1;
    current = { done };
    u.onend = done;
    u.onerror = done;
    // Certains navigateurs n'envoient jamais « onend » : filet de sécurité.
    setTimeout(done, 2500 + (text.length * 120) / u.rate);
    speechSynthesis.speak(u);
  });
}

export function stop() {
  gen++;
  if (hasTTS) speechSynthesis.cancel();
  if (current) {
    current.audio?.pause();
    const d = current.done;
    current = null;
    d();
  }
}

/** Dit une phrase (coupe ce qui était en cours). */
export async function say(text) {
  stop();
  const my = gen;
  await sleep(40); // Safari ignore parfois une phrase lancée juste après cancel()
  if (my !== gen) return;
  await speakOne(text);
}

/** Dit plusieurs phrases à la suite ; chacune peut être enregistrée séparément. */
export async function sayAll(parts, pause = 180) {
  stop();
  const my = gen;
  await sleep(40);
  for (const p of parts.filter(Boolean)) {
    if (my !== gen) return;
    await speakOne(p);
    if (my !== gen) return;
    await sleep(pause);
  }
}
