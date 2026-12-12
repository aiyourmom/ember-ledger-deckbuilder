// Combat rules: energy, hand, block, Burn / Weak / Vulnerable, enemy intents.
// Pure state transitions with an event log the renderer turns into juice.

import { CARDS, upgradedFx } from './cards.js';

export function makeInstance(id) {
  return { id, plus: false, uid: id + '-' + Math.floor(performanceSafeCounter()) };
}
let counter = 1;
function performanceSafeCounter() { return counter++; }

// Intents are softened by 2 and their labels rewritten, so the bubble the
// player reads always matches the hit that lands.
function softenPattern(pattern) {
  return pattern.map((move) => {
    if (move.kind !== 'attack' && move.kind !== 'blockAttack') return move;
    const value = Math.max(1, move.value - 2);
    const label = 'ATK ' + value + (move.hits ? 'x' + move.hits : '') + (move.block ? ' + BLK' : '');
    return { ...move, value, label };
  });
}

export function startCombat(run, enemyDef) {
  const combat = {
    enemy: {
      def: enemyDef, hp: enemyDef.hp, maxHp: enemyDef.hp, block: 0,
      pattern: softenPattern(enemyDef.pattern),
      enragedPattern: enemyDef.enragedPattern ? softenPattern(enemyDef.enragedPattern) : null,
      burn: 0, weak: 0, vulnerable: 0, strength: 0, intentIndex: 0, enraged: false,
    },
    drawPile: run.rng.shuffle(run.deck.map((c) => ({ ...c }))),
    hand: [], discardPile: [], exhaustPile: [],
    energy: 3, block: 0, strength: 0, weak: 0, vulnerable: 0,
    energyNext: 0, turn: 0, over: null, events: [],
  };
  beginPlayerTurn(run, combat, true);
  return combat;
}

export function currentIntent(combat) {
  const e = combat.enemy;
  const pattern = e.enraged && e.enragedPattern ? e.enragedPattern : e.pattern;
  return pattern[e.intentIndex % pattern.length];
}

export function drawCards(run, combat, n) {
  for (let i = 0; i < n; i++) {
    if (combat.hand.length >= 10) return;
    if (combat.drawPile.length === 0) {
      if (combat.discardPile.length === 0) return;
      combat.drawPile = run.rng.shuffle(combat.discardPile);
      combat.discardPile = [];
      combat.events.push({ type: 'reshuffle' });
    }
    combat.hand.push(combat.drawPile.pop());
  }
}

function beginPlayerTurn(run, combat, first = false) {
  combat.turn += 1;
  combat.block = 0;
  combat.energy = 3 + combat.energyNext;
  combat.energyNext = 0;
  if (first && run.relics.includes('brassKey')) combat.energy += 1;
  const draw = first && run.relics.includes('tideCharm') ? 6 : 5;
  drawCards(run, combat, draw);
  if (combat.weak > 0) combat.weak -= 1;
  if (combat.vulnerable > 0) combat.vulnerable -= 1;
}

function damageEnemy(run, combat, raw) {
  const e = combat.enemy;
  let amount = Math.max(0, raw);
  if (e.vulnerable > 0) amount = Math.floor(amount * 1.5);
  const blocked = Math.min(e.block, amount);
  e.block -= blocked;
  const dealt = amount - blocked;
  e.hp -= dealt;
  run.stats.damageDealt += dealt;
  combat.events.push({ type: 'enemyHit', amount: dealt, blocked });
  if (e.def.boss && !e.enraged && e.hp <= e.maxHp / 2 && e.hp > 0) {
    e.enraged = true;
    e.intentIndex = 0;
    combat.events.push({ type: 'enrage' });
  }
  if (e.hp <= 0) { e.hp = 0; combat.over = 'won'; }
  return dealt;
}

function damagePlayer(run, combat, raw) {
  let amount = Math.max(0, raw);
  if (combat.vulnerable > 0) amount = Math.floor(amount * 1.5);
  const blocked = Math.min(combat.block, amount);
  combat.block -= blocked;
  const dealt = amount - blocked;
  run.hp -= dealt;
  combat.events.push({ type: 'playerHit', amount: dealt, blocked });
  if (run.hp <= 0) { run.hp = 0; combat.over = 'lost'; }
  return dealt;
}

export function playCard(run, combat, handIndex) {
  const instance = combat.hand[handIndex];
  if (!instance || combat.over) return false;
  const card = CARDS[instance.id];
  if (card.cost > combat.energy) {
    combat.events.push({ type: 'noEnergy' });
    return false;
  }
  combat.energy -= card.cost;
  combat.hand.splice(handIndex, 1);
  const fx = instance.plus ? upgradedFx(card) : card.fx;
  const e = combat.enemy;
  run.stats.cardsPlayed += 1;
  combat.events.push({ type: 'cardPlayed', id: instance.id, plus: instance.plus });

  if (fx.energy) combat.energy += fx.energy;
  if (fx.energyNext) combat.energyNext += fx.energyNext;
  if (fx.strength) combat.strength += fx.strength;
  if (fx.block) { combat.block += fx.block; combat.events.push({ type: 'block', amount: fx.block }); }
  if (fx.heal) { run.hp = Math.min(run.maxHp, run.hp + fx.heal); combat.events.push({ type: 'heal', amount: fx.heal }); }
  if (fx.selfDamage) damagePlayer(run, combat, fx.selfDamage);
  if (fx.gold) { run.gold += fx.gold; combat.events.push({ type: 'gold', amount: fx.gold }); }
  if (fx.burn) { e.burn += fx.burn; combat.events.push({ type: 'burn', amount: e.burn }); }
  if (fx.doubleBurn) { e.burn *= 2; combat.events.push({ type: 'burn', amount: e.burn }); }
  if (fx.weak) e.weak += fx.weak;
  if (fx.vulnerable) e.vulnerable += fx.vulnerable;

  let damage = 0;
  if (fx.damage) damage = fx.damage + combat.strength;
  if (fx.damageFromBlock) damage = combat.block + combat.strength;
  if (fx.damagePerGold) damage += Math.floor(run.gold / fx.damagePerGold);
  if (fx.detonate) { damage = e.burn * fx.detonate + combat.strength; e.burn = 0; }
  if (combat.weak > 0 && damage > 0) damage = Math.floor(damage * 0.75);
  const hits = fx.hits || 1;
  for (let h = 0; h < hits && damage > 0 && !combat.over; h++) damageEnemy(run, combat, damage);

  if (fx.draw) drawCards(run, combat, fx.draw);
  if (fx.discardRandom && combat.hand.length) {
    const at = Math.floor(run.rng.next() * combat.hand.length);
    combat.discardPile.push(combat.hand.splice(at, 1)[0]);
  }
  if (card.exhaust) combat.exhaustPile.push(instance);
  else combat.discardPile.push(instance);
  return true;
}

export function endTurn(run, combat) {
  if (combat.over) return;
  combat.discardPile.push(...combat.hand);
  combat.hand = [];
  const e = combat.enemy;
  // Burn ticks before the enemy acts, then fades by one.
  if (e.burn > 0) {
    const tick = e.burn + (run.relics.includes('emberLens') ? 2 : 0);
    combat.events.push({ type: 'burnTick', amount: tick });
    damageEnemy(run, combat, tick);
    e.burn = Math.max(0, e.burn - 1);
    if (combat.over) return;
  }
  const intent = currentIntent(combat);
  e.block = 0;
  if (intent.kind === 'attack' || intent.kind === 'blockAttack') {
    let hit = intent.value + e.strength;
    if (e.weak > 0) hit = Math.floor(hit * 0.75);
    const hits = intent.hits || 1;
    for (let h = 0; h < hits && !combat.over; h++) damagePlayer(run, combat, hit);
    if (intent.block) e.block += intent.block;
  } else if (intent.kind === 'block') {
    e.block += intent.value;
    combat.events.push({ type: 'enemyBlock', amount: intent.value });
  } else if (intent.kind === 'buff') {
    e.strength += intent.strength;
    combat.events.push({ type: 'enemyBuff', amount: intent.strength });
  } else if (intent.kind === 'debuff') {
    if (intent.weak) combat.weak += intent.weak;
    if (intent.vulnerable) combat.vulnerable += intent.vulnerable;
    combat.events.push({ type: 'debuff' });
  }
  if (e.weak > 0) e.weak -= 1;
  if (e.vulnerable > 0) e.vulnerable -= 1;
  e.intentIndex += 1;
  if (!combat.over) beginPlayerTurn(run, combat);
}
