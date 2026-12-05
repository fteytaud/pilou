// Enregistrement de la voix du parent, directement dans l'application.
// Les enregistrements sont nettoyés (silences coupés, volume égalisé), convertis en WAV
// (lisible partout, iPad compris) et rangés dans IndexedDB, sur cet appareil.

const DB = 'pilou-voix';
const STORE = 'enregistrements';
let dbPromise = null;

function db() {
  dbPromise ??= new Promise((resolve, reject) => {
    const r = indexedDB.open(DB, 1);
    r.onupgradeneeded = () => r.result.createObjectStore(STORE);
    r.onsuccess = () => resolve(r.result);
    r.onerror = () => reject(r.error);
  });
  return dbPromise;
}

async function run(mode, fn) {
  const d = await db();
  return new Promise((resolve, reject) => {
    const t = d.transaction(STORE, mode);
    const req = fn(t.objectStore(STORE));
    t.oncomplete = () => resolve(req?.result);
    t.onerror = () => reject(t.error);
  });
}

/** Tous les enregistrements : Map nom -> Blob. */
export async function loadRecordings() {
  const out = new Map();
  try {
    const d = await db();
    await new Promise((resolve, reject) => {
      const t = d.transaction(STORE, 'readonly');
      const req = t.objectStore(STORE).openCursor();
      req.onsuccess = () => {
        const c = req.result;
        if (c) { out.set(c.key, c.value); c.continue(); }
      };
      t.oncomplete = resolve;
      t.onerror = () => reject(t.error);
    });
  } catch (e) {
    console.warn('Enregistrements indisponibles', e);
  }
  return out;
}

export const saveRecording = (key, blob) => run('readwrite', s => s.put(blob, key));
export const deleteRecording = key => run('readwrite', s => s.delete(key));

export const canRecord = () => !!(window.isSecureContext && navigator.mediaDevices?.getUserMedia && window.MediaRecorder);

/** Démarre le micro. Renvoie { stop() } qui résout le Blob brut. */
export async function startRecording() {
  const stream = await navigator.mediaDevices.getUserMedia({
    audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true },
  });
  const mime = ['audio/webm;codecs=opus', 'audio/mp4', 'audio/webm'].find(m => MediaRecorder.isTypeSupported?.(m));
  const rec = new MediaRecorder(stream, mime ? { mimeType: mime } : undefined);
  const chunks = [];
  rec.ondataavailable = e => { if (e.data.size) chunks.push(e.data); };
  rec.start();
  return {
    stop: () => new Promise(resolve => {
      rec.onstop = () => {
        stream.getTracks().forEach(t => t.stop());
        resolve(new Blob(chunks, { type: rec.mimeType }));
      };
      rec.stop();
    }),
  };
}

/** Coupe les silences, égalise le volume, convertit en WAV mono 22 kHz. Renvoie null si rien n'a été dit. */
export async function cleanUp(blob) {
  const Ctx = window.AudioContext || window.webkitAudioContext;
  const ac = new Ctx();
  let audio;
  try { audio = await ac.decodeAudioData(await blob.arrayBuffer()); } finally { ac.close?.(); }
  const sr = audio.sampleRate;
  const data = audio.getChannelData(0);

  let peak = 0;
  for (let i = 0; i < data.length; i++) peak = Math.max(peak, Math.abs(data[i]));
  if (peak < 0.02) return null;
  const thr = Math.max(0.01, peak * 0.08);
  let start = 0;
  while (start < data.length && Math.abs(data[start]) < thr) start++;
  let end = data.length - 1;
  while (end > start && Math.abs(data[end]) < thr) end--;
  start = Math.max(0, start - Math.floor(sr * 0.08));
  end = Math.min(data.length, end + Math.floor(sr * 0.2));
  if (end - start < sr * 0.15) return null;
  const seg = data.slice(start, end);

  const outRate = 22050;
  const off = new OfflineAudioContext(1, Math.ceil((seg.length * outRate) / sr), outRate);
  const src = off.createBuffer(1, seg.length, sr);
  src.copyToChannel(seg, 0);
  const node = off.createBufferSource();
  node.buffer = src;
  node.connect(off.destination);
  node.start();
  const out = (await off.startRendering()).getChannelData(0);

  const gain = Math.min(0.9 / peak, 6);
  const fade = Math.floor(outRate * 0.01);
  return encodeWav(out, outRate, (v, i) => {
    const f = Math.min(1, i / fade, (out.length - 1 - i) / fade);
    return v * gain * f;
  });
}

function encodeWav(samples, rate, map) {
  const buf = new ArrayBuffer(44 + samples.length * 2);
  const v = new DataView(buf);
  const str = (o, s) => { for (let i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i)); };
  str(0, 'RIFF'); v.setUint32(4, 36 + samples.length * 2, true); str(8, 'WAVE');
  str(12, 'fmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
  v.setUint32(24, rate, true); v.setUint32(28, rate * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true);
  str(36, 'data'); v.setUint32(40, samples.length * 2, true);
  for (let i = 0; i < samples.length; i++) {
    const s = Math.max(-1, Math.min(1, map(samples[i], i)));
    v.setInt16(44 + i * 2, s < 0 ? s * 0x8000 : s * 0x7fff, true);
  }
  return new Blob([buf], { type: 'audio/wav' });
}
