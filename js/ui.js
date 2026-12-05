// Petits utilitaires d'interface.

export function el(tag, props = {}, ...children) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(props || {})) {
    if (v == null || v === false) continue;
    if (k === 'class') node.className = v;
    else if (k === 'html') node.innerHTML = v;
    else if (k === 'style' && typeof v === 'object') {
      for (const [sk, sv] of Object.entries(v)) node.style.setProperty(sk.startsWith('--') ? sk : sk.replace(/[A-Z]/g, m => '-' + m.toLowerCase()), sv);
    } else if (k.startsWith('on') && typeof v === 'function') node.addEventListener(k.slice(2).toLowerCase(), v);
    else if (k in node && typeof v !== 'string') node[k] = v;
    else node.setAttribute(k, v === true ? '' : v);
  }
  for (const c of children.flat(Infinity)) {
    if (c == null || c === false) continue;
    node.append(c instanceof Node ? c : document.createTextNode(String(c)));
  }
  return node;
}

export const sleep = ms => new Promise(r => setTimeout(r, ms));
export const randInt = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
export const pick = arr => arr[Math.floor(Math.random() * arr.length)];

export function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export const sample = (arr, n) => shuffle(arr).slice(0, n);

/** Rejoue une animation CSS sur un élément. */
export function animate(node, cls) {
  node.classList.remove(cls);
  void node.offsetWidth;
  node.classList.add(cls);
}

const CONFETTI = ['⭐', '🌟', '✨', '🎉', '💛', '💜', '💙', '💚'];

export function confetti(count = 16) {
  const layer = el('div', { class: 'confetti' });
  for (let i = 0; i < count; i++) {
    layer.append(el('span', {
      style: {
        left: `${Math.random() * 100}%`,
        animationDelay: `${Math.random() * 0.4}s`,
        animationDuration: `${1.2 + Math.random() * 1.2}s`,
        fontSize: `${24 + Math.random() * 28}px`,
      },
    }, pick(CONFETTI)));
  }
  document.body.append(layer);
  setTimeout(() => layer.remove(), 3000);
}

/** « de pommes », « d'étoiles » */
export const de = word => (/^[aeiouyhéèêàâîôû]/i.test(word) ? `d'${word}` : `de ${word}`);

/** « le chien » -> « du chien », « la vache » -> « de la vache », « l'abeille » -> « de l'abeille » */
export const deArt = name => (name.startsWith('le ') ? `du ${name.slice(3)}` : `de ${name}`);

const NUM_F = ['zéro', 'une', 'deux', 'trois', 'quatre', 'cinq', 'six', 'sept', 'huit', 'neuf', 'dix'];
const NUM_M = ['zéro', 'un', ...NUM_F.slice(2)];
/** qty(2, pomme) -> « deux pommes » ; qty(1, ballon) -> « un ballon » */
export const qty = (n, item) => `${(item.f ? NUM_F : NUM_M)[n] ?? n} ${n === 1 ? item.s : item.pl}`;
