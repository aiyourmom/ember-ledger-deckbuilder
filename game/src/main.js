// Ember Ledger game flow: title, map, combat, reward, shop, rest, relic and
// the end of the run. Input is mouse plus keys 1-9, E to end turn, M for map.

import { CARDS, REWARD_POOL, STARTER_DECK } from './cards.js';
import { ELITE_FOES, ENEMIES, NORMAL_FOES, RELICS } from './enemies.js';
import { buildRunMap, nodeById, reachableNodes } from './map.js';
import { currentIntent, endTurn, makeInstance, playCard, startCombat } from './combat.js';
import { makeRng } from './rng.js';
import {
  W, H, cardRects, drawBackground, drawButton, drawChoiceCards, drawCombat,
  drawEnd, drawHud, drawMap, drawTitle, mapNodePos,
} from './render.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const BASE_SEED = Number(params.get('seed')) || 20261212;

let runCount = 0;
let run = null;
let screen = 'title';
let combat = null;
let hoverCard = -1;
let hoverNode = null;
let hoverChoice = -1;
let mouse = { x: 0, y: 0 };
let floaters = [];
let particles = [];
let enemyFlash = 0;
let playerFlash = 0;
let message = '';
let messageUntil = 0;
let choice = null;
let audio = null;

function newRun(seed) {
  const rng = makeRng(seed);
  return {
    seed, rng, hp: 88, maxHp: 88, gold: 60, floor: 0,
    deck: STARTER_DECK.map(makeInstance), relics: [],
    map: buildRunMap(rng),
    stats: { damageDealt: 0, cardsPlayed: 0, turns: 0, roomsCleared: 0 },
  };
}

function reset(seed) {
  run = newRun(seed);
  combat = null;
  choice = null;
  floaters = [];
  screen = 'title';
}

function say(msg) {
  message = msg;
  messageUntil = performance.now() + 2600;
}

function beep(freq, dur = 0.09, type = 'triangle', gain = 0.05) {
  try {
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    const osc = audio.createOscillator();
    const amp = audio.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    amp.gain.setValueAtTime(gain, audio.currentTime);
    amp.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + dur);
    osc.connect(amp).connect(audio.destination);
    osc.start();
    osc.stop(audio.currentTime + dur);
  } catch (err) { /* sound is decoration; silence is fine */ }
}

function floater(label, x, y, color, size = 34) {
  floaters.push({ label, x, y, color, size, age: 0 });
}

function drainEvents() {
  if (!combat) return;
  for (const ev of combat.events.splice(0)) {
    if (ev.type === 'enemyHit') {
      enemyFlash = 0.22;
      floater(ev.amount > 0 ? '-' + ev.amount : 'BLOCKED', 930, 250, ev.amount > 0 ? '#ffe28a' : '#8fd0ff', 42);
      beep(ev.amount > 0 ? 160 : 320, 0.1, 'square', 0.04);
    } else if (ev.type === 'playerHit') {
      playerFlash = 0.22;
      floater(ev.amount > 0 ? '-' + ev.amount : 'BLOCKED', 300, 240, ev.amount > 0 ? '#ff8a7a' : '#8fd0ff', 42);
      beep(110, 0.12, 'sawtooth', 0.04);
    } else if (ev.type === 'block') floater('+' + ev.amount + ' BLOCK', 300, 300, '#8fd0ff', 28);
    else if (ev.type === 'heal') floater('+' + ev.amount + ' HP', 300, 300, '#7dffb0', 30);
    else if (ev.type === 'burnTick') floater('BURN -' + ev.amount, 930, 210, '#ff7a2f', 34);
    else if (ev.type === 'gold') floater('+' + ev.amount + ' GOLD', 640, 350, '#ffe28a', 28);
    else if (ev.type === 'enrage') { say('The Bell Warden cracks open - ENRAGED!'); beep(70, 0.4, 'sawtooth', 0.08); }
    else if (ev.type === 'noEnergy') say('Not enough energy for that card.');
    else if (ev.type === 'reshuffle') say('Discard shuffled back into the deck.');
    else if (ev.type === 'cardPlayed') beep(520, 0.06, 'triangle', 0.03);
  }
}

function enterNode(node) {
  node.visited = true;
  run.map.currentId = node.id;
  run.floor = node.floor;
  hoverNode = null;
  if (node.type === 'combat' || node.type === 'elite' || node.type === 'boss') {
    const foeId = node.type === 'boss' ? 'bellWarden'
      : node.type === 'elite' ? run.rng.pick(ELITE_FOES)
      : run.rng.pick(NORMAL_FOES);
    const def = { ...ENEMIES[foeId] };
    def.hp = Math.round(def.hp * 0.82);
    if (node.type === 'combat') def.hp += node.floor * 2;
    combat = startCombat(run, def);
    screen = 'combat';
    beep(220, 0.15, 'triangle', 0.05);
  } else if (node.type === 'rest') {
    screen = 'rest';
    choice = { kind: 'rest' };
  } else if (node.type === 'shop') {
    const offers = run.rng.sample(REWARD_POOL, 3).map((id) => ({
      instance: makeInstance(id),
      price: 45 + CARDS[id].cost * 25 + run.rng.int(0, 15),
      sold: false,
    }));
    choice = { kind: 'shop', offers };
    screen = 'shop';
  } else if (node.type === 'treasure') {
    const left = RELICS.filter((r) => !run.relics.includes(r.id));
    const relic = left.length ? run.rng.pick(left) : null;
    if (relic) run.relics.push(relic.id);
    else run.gold += 60;
    choice = { kind: 'treasure', relic };
    screen = 'treasure';
  }
}

function finishRoom() {
  run.stats.roomsCleared += 1;
  combat = null;
  choice = null;
  screen = 'map';
}

function combatWon() {
  const node = nodeById(run.map, run.map.currentId);
  run.stats.turns += combat.turn;
  if (node.type === 'boss') {
    run.stats.roomsCleared += 1;
    screen = 'won';
    combat = null;
    beep(660, 0.3, 'triangle', 0.07);
    return;
  }
  let gold = node.type === 'elite' ? run.rng.int(55, 80) : run.rng.int(24, 42);
  if (run.relics.includes('widePockets')) gold = Math.floor(gold * 1.4);
  run.gold += gold;
  run.hp = Math.min(run.maxHp, run.hp + 4);
  if (run.relics.includes('saltHeart')) run.hp = Math.min(run.maxHp, run.hp + 4);
  const offers = run.rng.sample(REWARD_POOL, 3).map(makeInstance);
  choice = { kind: 'reward', offers, gold, elite: node.type === 'elite' };
  if (node.type === 'elite') {
    const left = RELICS.filter((r) => !run.relics.includes(r.id));
    if (left.length) {
      const relic = run.rng.pick(left);
      run.relics.push(relic.id);
      choice.relic = relic;
    }
  }
  combat = null;
  screen = 'reward';
  beep(880, 0.18, 'triangle', 0.06);
}

function tryPlay(index) {
  if (screen !== 'combat' || !combat) return;
  if (playCard(run, combat, index)) {
    hoverCard = -1;
    drainEvents();
    if (combat && combat.over === 'won') combatWon();
    else if (combat && combat.over === 'lost') { screen = 'lost'; }
  } else drainEvents();
}

function tryEndTurn() {
  if (screen !== 'combat' || !combat) return;
  endTurn(run, combat);
  drainEvents();
  if (combat && combat.over === 'won') combatWon();
  else if (combat && combat.over === 'lost') screen = 'lost';
}

function pickChoice(index) {
  if (!choice) return;
  if (choice.kind === 'reward') {
    if (index >= 0 && choice.offers[index]) run.deck.push(choice.offers[index]);
    finishRoom();
  } else if (choice.kind === 'shop') {
    const offer = choice.offers[index];
    if (offer && !offer.sold && run.gold >= offer.price) {
      run.gold -= offer.price;
      offer.sold = true;
      run.deck.push(offer.instance);
      beep(990, 0.12, 'triangle', 0.05);
    } else if (offer) say('Not enough gold.');
  }
}

const BUTTONS = {
  start: { x: 490, y: 348, w: 300, h: 78 },
  again: { x: 490, y: 632, w: 300, h: 62 },
  endTurn: { x: 1082, y: 352, w: 182, h: 68 },
  skip: { x: 540, y: 596, w: 200, h: 56 },
  leave: { x: 540, y: 596, w: 200, h: 56 },
  heal: { x: 300, y: 360, w: 300, h: 110 },
  upgrade: { x: 680, y: 360, w: 300, h: 110 },
  claim: { x: 490, y: 470, w: 300, h: 70 },
};
const inside = (r, x, y) => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;

function choiceRects(count) {
  return Array.from({ length: count }, (_, i) => ({
    x: 640 - count * 112 + i * 224 + 18, y: 226, w: 188, h: 258,
  }));
}

canvas.addEventListener('mousemove', (ev) => {
  const rect = canvas.getBoundingClientRect();
  mouse = {
    x: ((ev.clientX - rect.left) / rect.width) * W,
    y: ((ev.clientY - rect.top) / rect.height) * H,
  };
  hoverCard = -1;
  hoverNode = null;
  hoverChoice = -1;
  if (screen === 'combat' && combat) {
    cardRects(combat.hand.length).forEach((r, i) => { if (inside(r, mouse.x, mouse.y)) hoverCard = i; });
  } else if (screen === 'map') {
    for (const node of reachableNodes(run.map)) {
      const p = mapNodePos(node);
      if (Math.hypot(p.x - mouse.x, p.y - mouse.y) < 46) hoverNode = node.id;
    }
  } else if (choice && (choice.kind === 'reward' || choice.kind === 'shop')) {
    const list = choice.kind === 'reward' ? choice.offers : choice.offers.map((o) => o.instance);
    choiceRects(list.length).forEach((r, i) => { if (inside(r, mouse.x, mouse.y)) hoverChoice = i; });
  }
});

canvas.addEventListener('click', () => {
  const { x, y } = mouse;
  if (screen === 'title' && inside(BUTTONS.start, x, y)) { screen = 'map'; beep(440, 0.1); return; }
  if ((screen === 'won' || screen === 'lost') && inside(BUTTONS.again, x, y)) {
    runCount += 1;
    reset(BASE_SEED + runCount * 7919);
    screen = 'map';
    return;
  }
  if (screen === 'map' && hoverNode) { enterNode(nodeById(run.map, hoverNode)); return; }
  if (screen === 'combat') {
    if (inside(BUTTONS.endTurn, x, y)) tryEndTurn();
    else if (hoverCard >= 0) tryPlay(hoverCard);
    return;
  }
  if (screen === 'reward') {
    if (hoverChoice >= 0) pickChoice(hoverChoice);
    else if (inside(BUTTONS.skip, x, y)) pickChoice(-1);
    return;
  }
  if (screen === 'shop') {
    if (hoverChoice >= 0) pickChoice(hoverChoice);
    else if (inside(BUTTONS.leave, x, y)) finishRoom();
    return;
  }
  if (screen === 'rest') {
    if (inside(BUTTONS.heal, x, y)) {
      run.hp = Math.min(run.maxHp, run.hp + Math.floor(run.maxHp * 0.3));
      say('Rested. HP restored.');
      finishRoom();
    } else if (inside(BUTTONS.upgrade, x, y)) {
      const plain = run.deck.filter((c) => !c.plus);
      if (plain.length) {
        const card = run.rng.pick(plain);
        card.plus = true;
        say(CARDS[card.id].name + ' upgraded to +.');
      }
      finishRoom();
    }
    return;
  }
  if (screen === 'treasure' && inside(BUTTONS.claim, x, y)) finishRoom();
});

window.addEventListener('keydown', (ev) => {
  const key = ev.key.toLowerCase();
  if (screen === 'title' && (key === 'enter' || key === ' ')) { screen = 'map'; return; }
  if ((screen === 'won' || screen === 'lost') && key === 'enter') {
    runCount += 1;
    reset(BASE_SEED + runCount * 7919);
    screen = 'map';
    return;
  }
  if (screen === 'combat') {
    if (key === 'e' || key === ' ') { ev.preventDefault(); tryEndTurn(); }
    else if (key >= '1' && key <= '9') tryPlay(Number(key) - 1);
    else if (key === 'm') screen = 'mapPeek';
  } else if (screen === 'mapPeek' && (key === 'm' || key === 'escape')) screen = 'combat';
  else if ((screen === 'reward' || screen === 'shop') && key >= '1' && key <= '3') pickChoice(Number(key) - 1);
  else if (screen === 'reward' && key === 's') pickChoice(-1);
  else if (screen === 'shop' && key === 'l') finishRoom();
});

function seedParticles() {
  const rng = makeRng(4242);
  particles = Array.from({ length: 70 }, () => ({
    x: rng.next() * W, y: rng.next() * H, r: 1 + rng.next() * 2.6,
    speed: 9 + rng.next() * 26, drift: rng.next() * Math.PI * 2,
    glow: rng.next(), alpha: 0.25 + rng.next() * 0.55,
  }));
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  const t = now / 1000;
  for (const p of particles) {
    p.y -= p.speed * dt;
    p.x += Math.sin(t + p.drift) * 12 * dt;
    if (p.y < -6) { p.y = H + 6; p.x = (p.x * 7919) % W; }
  }
  enemyFlash = Math.max(0, enemyFlash - dt);
  playerFlash = Math.max(0, playerFlash - dt);
  floaters = floaters.filter((f) => (f.age += dt) < 1.15);

  drawBackground(ctx, t, particles);
  if (screen !== 'title') drawHud(ctx, run);
  if (screen === 'title') drawTitle(ctx, run);
  else if (screen === 'map' || screen === 'mapPeek') {
    drawMap(ctx, run, hoverNode);
    if (screen === 'mapPeek') drawButton(ctx, { x: 1030, y: 636, w: 220, h: 56 }, 'BACK (M)', '', false);
  } else if (screen === 'combat' && combat) {
    drawCombat(ctx, {
      run, combat, hoverCard, t, floaters, enemyFlash, playerFlash,
      message: now < messageUntil ? message : '',
    });
  } else if (screen === 'reward' && choice) {
    drawChoiceCards(ctx, 'VICTORY  +' + choice.gold + ' GOLD',
      (choice.relic ? 'Relic gained: ' + choice.relic.name + ' - ' : '') + 'Choose 1 card for your deck (' + run.deck.length + ' cards)',
      choice.offers, hoverChoice, '');
    drawButton(ctx, BUTTONS.skip, 'SKIP (S)', '', inside(BUTTONS.skip, mouse.x, mouse.y));
  } else if (screen === 'shop' && choice) {
    const instances = choice.offers.map((o) => o.instance);
    drawChoiceCards(ctx, 'THE TOLL SHOP', 'You hold ' + run.gold + ' gold. Click a card to buy it.',
      instances, hoverChoice, '');
    choice.offers.forEach((offer, i) => {
      const r = choiceRects(3)[i];
      ctx.font = 'bold 26px "Trebuchet MS", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = offer.sold ? '#8d97b5' : '#ffe28a';
      ctx.fillText(offer.sold ? 'SOLD' : offer.price + ' GOLD', r.x + r.w / 2, r.y + r.h + 34);
    });
    drawButton(ctx, BUTTONS.leave, 'LEAVE (L)', '', inside(BUTTONS.leave, mouse.x, mouse.y));
  } else if (screen === 'rest') {
    ctx.fillStyle = 'rgba(8,5,22,0.72)';
    ctx.fillRect(0, 61, W, H - 61);
    ctx.font = 'bold 46px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#35c4b5';
    ctx.fillText('A DRY LANDING', 640, 190);
    ctx.font = '600 24px "Trebuchet MS", sans-serif';
    ctx.fillStyle = '#ffffff';
    ctx.fillText('The water cannot reach you here. HP ' + run.hp + ' / ' + run.maxHp, 640, 238);
    drawButton(ctx, BUTTONS.heal, 'REST', 'heal ' + Math.floor(run.maxHp * 0.3) + ' HP', inside(BUTTONS.heal, mouse.x, mouse.y));
    drawButton(ctx, BUTTONS.upgrade, 'UPGRADE', 'a random card gains +', inside(BUTTONS.upgrade, mouse.x, mouse.y));
  } else if (screen === 'treasure' && choice) {
    ctx.fillStyle = 'rgba(8,5,22,0.72)';
    ctx.fillRect(0, 61, W, H - 61);
    ctx.font = 'bold 46px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#c9a2ff';
    ctx.fillText(choice.relic ? 'RELIC FOUND' : 'A CACHE OF GOLD', 640, 220);
    ctx.font = 'bold 34px "Trebuchet MS", sans-serif';
    ctx.fillStyle = '#ffffff';
    ctx.fillText(choice.relic ? choice.relic.name : '+60 gold', 640, 300);
    ctx.font = '600 24px "Trebuchet MS", sans-serif';
    ctx.fillStyle = '#cdd6ee';
    ctx.fillText(choice.relic ? choice.relic.text : 'Every relic is already yours.', 640, 348);
    drawButton(ctx, BUTTONS.claim, 'TAKE IT', '', inside(BUTTONS.claim, mouse.x, mouse.y));
  } else if (screen === 'won' || screen === 'lost') {
    drawEnd(ctx, run, screen === 'won');
  }
  requestAnimationFrame(frame);
}

reset(BASE_SEED);
seedParticles();
requestAnimationFrame(frame);

// Hooks for automated play-testing: drive the same functions a player uses.
window.__emberLedger = {
  state: () => ({
    screen, hp: run.hp, gold: run.gold, floor: run.floor, deck: run.deck.length,
    relics: run.relics.slice(),
    combat: combat ? {
      enemy: combat.enemy.def.name, enemyHp: combat.enemy.hp, turn: combat.turn,
      energy: combat.energy, hand: combat.hand.map((c) => c.id),
      intent: currentIntent(combat).label,
    } : null,
    stats: { ...run.stats },
  }),
  start: () => { screen = 'map'; },
  pickFirstRoom: () => enterNode(reachableNodes(run.map)[0]),
  pickRoomType: (type) => {
    const node = reachableNodes(run.map).find((n) => n.type === type) || reachableNodes(run.map)[0];
    enterNode(node);
    return node.type;
  },
  playAffordable: () => {
    if (!combat) return false;
    const i = combat.hand.findIndex((c) => CARDS[c.id].cost <= combat.energy);
    if (i < 0) return false;
    tryPlay(i);
    return true;
  },
  endTurn: () => tryEndTurn(),
  chooseReward: (i = 0) => pickChoice(i),
  leaveChoice: () => { if (screen === 'shop' || screen === 'treasure') finishRoom(); else if (screen === 'reward') pickChoice(-1); },
  restHeal: () => { run.hp = Math.min(run.maxHp, run.hp + Math.floor(run.maxHp * 0.3)); finishRoom(); },
  gotoBoss: () => {
    // Test shortcut: walk the map honestly to the boss door with a grown deck.
    run.deck.push(...['heavyToll', 'emberRain', 'ironLedger', 'detonate', 'riptide', 'foundryHeart'].map(makeInstance));
    const boss = run.map.rows[8][0];
    run.map.rows.forEach((row) => row.forEach((n) => { if (n.floor < 8) n.visited = true; }));
    run.stats.roomsCleared = 8;
    enterNode(boss);
  },
};
