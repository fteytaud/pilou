// Le jeu des familles, contre Pilou. Rien à lire : chaque famille est un animal et une couleur.
// L'enfant voit ses familles rangées, avec une place vide pour chaque carte qui manque :
// toucher une place vide, c'est demander cette carte à Pilou.
import { el, pick, sample, shuffle, sleep, confetti, animate } from '../ui.js';

const FAMILIES = [
  { name: 'Lapin', e: '🐰', color: '#ec407a' },
  { name: 'Ours', e: '🐻', color: '#8d6e63' },
  { name: 'Grenouille', e: '🐸', color: '#43a047' },
  { name: 'Lion', e: '🦁', color: '#f9a825' },
  { name: 'Souris', e: '🐭', color: '#5c6bc0' },
  { name: 'Renard', e: '🦊', color: '#ef6c00' },
  { name: 'Pingouin', e: '🐧', color: '#0288d1' },
];
// Pour bien les distinguer : les enfants sont plus petits, et chacun a son objet.
const MEMBERS = [
  { name: 'le père', e: '🧔', badge: '👔' },
  { name: 'la mère', e: '👩‍🦰', badge: '👜' },
  { name: 'le fils', e: '👦', badge: '⚽', small: true },
  { name: 'la fille', e: '👧', badge: '🎀', small: true },
  { name: 'le grand-père', e: '👴', badge: '🎩' },
  { name: 'la grand-mère', e: '👵', badge: '🧶' },
];

// Nombre de familles (impair : pas d'égalité), de cartes par famille, de cartes au départ,
// et part des tours où Pilou se sert de ce qu'il a entendu au lieu de demander au hasard.
const LEVELS = [
  { families: 3, members: 4, hand: 4, smart: 0 },
  { families: 5, members: 4, hand: 5, smart: 0.3 },
  { families: 5, members: 6, hand: 6, smart: 0.5 },
  { families: 7, members: 6, hand: 7, smart: 0.7 },
];

const cap = s => s[0].toUpperCase() + s.slice(1);
const face = m => el('span', { class: `fam-face${m.small ? ' small' : ''}` }, el('span', {}, m.e), el('i', {}, m.badge));
const fams = n => `${n} famille${n > 1 ? 's' : ''}`;

async function game(ctx) {
  const L = LEVELS[ctx.level - 1];
  const families = sample(FAMILIES, L.families);
  const members = MEMBERS.slice(0, L.members);
  const deck = shuffle(families.flatMap(f => members.map(m => ({ f, m }))));
  const me = new Set(deck.splice(0, L.hand));
  const owl = new Set(deck.splice(0, L.hand));
  const won = { me: [], owl: [] };
  const all = [...me, ...owl, ...deck];
  const cardOf = (f, m) => all.find(c => c.f === f && c.m === m);

  // Ce que Pilou a appris en jouant (il ne regarde jamais les cartes de l'enfant).
  const known = new Set(); // cartes que l'enfant a forcément
  const wanted = new Set(); // familles que l'enfant a demandées
  const absent = new Set(); // cartes que l'enfant n'avait pas

  // ---------- Affichage ----------
  let onSlot = null; // que faire quand l'enfant touche une carte ou une place vide
  let onPile = null; // que faire quand il touche la pioche
  const owlInfo = el('div', { class: 'fam-player' });
  const myInfo = el('div', { class: 'fam-player' });
  const pile = el('button', { class: 'fam-pile', 'aria-label': 'La pioche', onClick: () => onPile?.() });
  const bubble = el('div', { class: 'fam-bubble' });
  const board = el('div', { class: 'fam-board' });
  ctx.stage.append(el('div', {
    class: 'fam',
    style: { '--members': L.members, '--rows': L.families, '--half': Math.ceil(L.families / 2) },
  }, el('div', { class: 'fam-top' }, owlInfo, pile, myInfo), bubble, board));

  const slotOf = c => board.querySelector(`[data-card="${all.indexOf(c)}"]`);

  function draw() {
    owlInfo.replaceChildren(el('b', {}, `🦉 ${owl.size}`), el('span', { class: 'fam-won' }, won.owl.map(f => f.e)));
    myInfo.replaceChildren(el('b', {}, `${ctx.profile.avatar ?? '🙂'} ${me.size}`), el('span', { class: 'fam-won' }, won.me.map(f => f.e)));
    pile.replaceChildren(el('span', {}, deck.length ? '🂠' : ''), el('b', {}, String(deck.length)));
    pile.classList.toggle('empty', !deck.length);
    board.replaceChildren(...families.filter(f => [...me].some(c => c.f === f)).map(f =>
      el('div', { class: 'fam-row', style: { '--fam': f.color } },
        el('span', { class: 'fam-animal' }, f.e),
        members.map(m => {
          const c = cardOf(f, m);
          const mine = me.has(c);
          return el('button', {
            class: `fam-slot${mine ? ' mine' : ''}`,
            'data-card': String(all.indexOf(c)),
            'aria-label': `${cap(m.name)}, famille ${f.name}${mine ? '' : ' (manque)'}`,
            onClick: () => onSlot?.(c),
          }, face(m));
        }))));
  }

  function show(c, owlAsks) {
    bubble.style.setProperty('--fam', c.f.color);
    bubble.replaceChildren(el('span', {}, owlAsks ? '🦉' : ctx.profile.avatar ?? '🙂'), el('span', { class: 'fam-card' }, c.f.e, face(c.m)), el('b', {}, '?'));
  }

  // ---------- Règles ----------
  const request = c => `Dans la famille ${c.f.name}, je demande ${c.m.name}.`;

  /** Pose les familles complètes. Renvoie vrai si l'une vient d'être terminée. */
  async function lay(hand, who) {
    let any = false;
    for (const f of families) {
      const cards = [...hand].filter(c => c.f === f);
      if (cards.length < members.length) continue;
      any = true;
      cards.forEach(c => { hand.delete(c); known.delete(c); });
      won[who].push(f);
      draw();
      if (who === 'me') {
        confetti(20);
        ctx.sfx.win();
        await ctx.say(`Bravo ! Tu as toute la famille ${f.name} !`);
      } else {
        ctx.sfx.good();
        await ctx.say(`J'ai toute la famille ${f.name} !`);
      }
    }
    return any;
  }

  /** L'enfant touche la pioche. Renvoie la carte tirée. */
  function childDraws() {
    return new Promise(resolve => {
      pile.classList.add('go');
      onPile = () => {
        onPile = null;
        pile.classList.remove('go');
        const c = deck.pop();
        me.add(c);
        absent.clear(); // Pilou ne sait pas ce que l'enfant a pioché
        ctx.sfx.flip();
        draw();
        const slot = slotOf(c);
        slot.classList.add('new');
        slot.scrollIntoView?.({ block: 'nearest' });
        resolve(c);
      };
    });
  }

  /** Un tour de l'enfant. Renvoie vrai s'il peut rejouer. */
  async function childTurn(first) {
    if (!me.size) {
      if (!deck.length) return false;
      ctx.setReplay(() => ctx.say("Tu n'as plus de cartes. Pioche !"));
      ctx.say("Tu n'as plus de cartes. Pioche !");
      await childDraws();
    }
    bubble.replaceChildren(el('span', {}, '👇'), el('b', {}, 'À toi !'));
    board.classList.add('asking');
    const help = 'Touche une carte qui te manque, pour la demander à Pilou.';
    ctx.setReplay(() => ctx.say(help));
    ctx.say(first ? `À toi ! ${help}` : 'À toi !');
    const c = await new Promise(resolve => {
      onSlot = card => {
        if (me.has(card)) {
          animate(slotOf(card), 'shake');
          ctx.say(`Ça, c'est ${card.m.name}, tu l'as déjà ! Touche une carte qui te manque.`);
          return;
        }
        onSlot = null;
        resolve(card);
      };
    });
    board.classList.remove('asking');
    ctx.sfx.tap();
    wanted.add(c.f);
    show(c, false);
    slotOf(c).classList.add('picked');
    await ctx.say(request(c));
    if (!ctx.alive) return false;

    if (owl.delete(c)) {
      me.add(c);
      known.add(c);
      draw();
      slotOf(c).classList.add('new');
      ctx.sfx.good();
      await ctx.say('Oui, je te la donne !');
      await lay(me, 'me');
      return true;
    }
    if (!deck.length) { await ctx.say("Non, je ne l'ai pas !"); return false; }
    ctx.setReplay(() => ctx.say('Touche la pioche !'));
    ctx.say("Non, je ne l'ai pas. Pioche !");
    const drawn = await childDraws();
    const lucky = drawn === c;
    if (lucky) {
      known.add(c);
      ctx.sfx.good();
      await ctx.say('Bonne pioche ! Tu rejoues !');
    } else {
      await ctx.say(`Tu as pioché ${drawn.m.name}, famille ${drawn.f.name}.`);
    }
    await lay(me, 'me');
    return lucky;
  }

  /** La carte que Pilou demande : toujours dans une famille dont il a une carte. */
  function owlChoice() {
    const options = all.filter(c => !owl.has(c) && [...owl].some(o => o.f === c.f));
    if (Math.random() < L.smart) {
      const sure = options.filter(c => known.has(c));
      if (sure.length) return pick(sure);
      const likely = options.filter(c => wanted.has(c.f) && !absent.has(c));
      if (likely.length) return pick(likely);
      const possible = options.filter(c => !absent.has(c));
      if (possible.length) return pick(possible);
    }
    return pick(options);
  }

  /** Un tour de Pilou : l'enfant donne la carte, ou dit « pioche ». Renvoie vrai si Pilou rejoue. */
  async function owlTurn() {
    if (!owl.size) {
      if (!deck.length) return false;
      owl.add(deck.pop());
      draw();
    }
    const c = owlChoice();
    show(c, true);
    const ask = () => ctx.say(request(c));
    ctx.setReplay(ask);
    ctx.say(`${request(c)} Est-ce que tu l'as ?`);

    const has = me.has(c);
    await new Promise(resolve => {
      const answer = el('button', {
        class: 'btn-big fam-no',
        onClick: () => {
          if (!onSlot) return;
          if (has) {
            ctx.sfx.oops();
            ctx.say('Regarde bien : tu l’as ! Touche la carte.');
            slotOf(c).classList.add('hint');
            return;
          }
          onSlot = null;
          resolve();
        },
      }, 'Pioche !');
      onSlot = card => {
        if (card === c && has) { onSlot = null; resolve(); return; }
        ctx.sfx.oops();
        animate(slotOf(card), 'shake');
        ctx.say(has
          ? `Non, ça c'est ${card.m.name}, famille ${card.f.name}. Je demande ${c.m.name}, famille ${c.f.name}.`
          : 'Tu ne l’as pas. Touche le bouton : pioche !');
        if (has) slotOf(c).classList.add('hint'); else answer.classList.add('hint');
      };
      bubble.append(answer);
    });
    bubble.querySelector('.fam-no')?.remove();
    if (!ctx.alive) return false;

    if (has) {
      me.delete(c);
      known.delete(c);
      owl.add(c);
      ctx.sfx.tap();
      draw();
      await ctx.say('Merci !');
      await lay(owl, 'owl');
      return true;
    }
    absent.add(c);
    if (!deck.length) return false;
    const drawn = deck.pop();
    owl.add(drawn);
    ctx.sfx.flip();
    draw();
    const lucky = drawn === c;
    await ctx.say(lucky ? 'Bonne pioche ! Je rejoue !' : 'Je pioche.');
    await lay(owl, 'owl');
    return lucky;
  }

  // ---------- Partie ----------
  const over = () => won.me.length + won.owl.length === families.length;
  draw();
  await lay(me, 'me');
  await lay(owl, 'owl');
  let child = true;
  let first = true;
  while (!over() && ctx.alive) {
    const again = child ? await childTurn(first) : await owlTurn();
    if (child) first = false;
    if (!again) child = !child;
    await sleep(250);
  }
  if (!ctx.alive) return { firstTry: false };

  const [a, b] = [won.me.length, won.owl.length];
  const score = `Tu as ${fams(a)}, et moi ${b}.`;
  bubble.replaceChildren(el('b', {}, a > b ? `🏆 ${a} – ${b}` : `${a} – ${b}`));
  if (a > b) await ctx.praise('Tu as gagné !', score);
  else await ctx.sayAll(['Cette fois, c’est moi qui gagne !', score, 'Tu as bien joué ! On fera une revanche.']);
  return { firstTry: a > b };
}

export default {
  id: 'familles',
  title: 'Les 7 familles',
  emoji: '👨‍👩‍👧‍👦',
  color: '#ad1457',
  grades: ['GS', 'CP'],
  maxLevel: LEVELS.length,
  questions: 1,
  levelUpAfter: 1, // une partie par séance : une victoire suffit pour ajouter des cartes
  play: game,
};
