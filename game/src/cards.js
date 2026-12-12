// The card library: 24 original cards in three suits. Ember cards stack Burn
// and cash it in, Ledger cards turn Block and gold into damage, Tide cards
// draw, discard and refund energy. Effects are data; combat.js interprets them.

export const SUIT_COLORS = {
  ember: { main: '#ff7a2f', dark: '#7a2c10', paper: '#fff1e2' },
  ledger: { main: '#f2c14e', dark: '#6e5212', paper: '#fff7dd' },
  tide: { main: '#35c4b5', dark: '#0e4f4a', paper: '#e2fbf6' },
  plain: { main: '#b8c4d8', dark: '#39445c', paper: '#eef2fa' },
};

export const CARDS = {
  cinderJab: { name: 'Cinder Jab', cost: 1, suit: 'ember', kind: 'attack', icon: 'flame', text: 'Deal 6 damage.', fx: { damage: 6 } },
  ledgerGuard: { name: 'Ledger Guard', cost: 1, suit: 'plain', kind: 'block', icon: 'shield', text: 'Gain 6 Block.', fx: { block: 6 } },
  kindle: { name: 'Kindle', cost: 1, suit: 'ember', kind: 'skill', icon: 'spark', text: 'Apply 4 Burn.', fx: { burn: 4 } },
  secondDraft: { name: 'Second Draft', cost: 0, suit: 'tide', kind: 'skill', icon: 'wave', text: 'Draw 2 cards.', fx: { draw: 2 }, exhaust: true },
  heavyToll: { name: 'Heavy Toll', cost: 2, suit: 'ledger', kind: 'attack', icon: 'bell', text: 'Deal 14 damage.', fx: { damage: 14 } },
  ashVeil: { name: 'Ash Veil', cost: 1, suit: 'ember', kind: 'block', icon: 'veil', text: 'Gain 5 Block.\nApply 2 Burn.', fx: { block: 5, burn: 2 } },
  doubleEntry: { name: 'Double Entry', cost: 1, suit: 'ledger', kind: 'attack', icon: 'coin', text: 'Deal 4 damage twice.\nGain 4 gold.', fx: { damage: 4, hits: 2, gold: 4 } },
  tideStep: { name: 'Tide Step', cost: 0, suit: 'tide', kind: 'skill', icon: 'wave', text: 'Gain 4 Block.\nDraw 1 card.', fx: { block: 4, draw: 1 } },
  bellRinger: { name: 'Bell Ringer', cost: 2, suit: 'ledger', kind: 'attack', icon: 'bell', text: 'Deal 9 damage.\nApply 2 Weak.', fx: { damage: 9, weak: 2 } },
  stoke: { name: 'Stoke the Debt', cost: 1, suit: 'ember', kind: 'skill', icon: 'flame', text: 'Double enemy Burn.\nDraw 1 card.', fx: { doubleBurn: true, draw: 1 } },
  detonate: { name: 'Call It Due', cost: 1, suit: 'ember', kind: 'attack', icon: 'burst', text: 'Deal damage equal to\n3x enemy Burn. Remove it.', fx: { detonate: 3 } },
  ironLedger: { name: 'Iron Ledger', cost: 2, suit: 'ledger', kind: 'block', icon: 'shield', text: 'Gain 13 Block.', fx: { block: 13 } },
  shieldBash: { name: 'Audit Slam', cost: 1, suit: 'ledger', kind: 'attack', icon: 'shield', text: 'Deal damage equal\nto your Block.', fx: { damageFromBlock: true } },
  undertow: { name: 'Undertow', cost: 1, suit: 'tide', kind: 'attack', icon: 'wave', text: 'Deal 7 damage.\nApply 1 Vulnerable.', fx: { damage: 7, vulnerable: 1 } },
  riptide: { name: 'Riptide', cost: 2, suit: 'tide', kind: 'attack', icon: 'wave', text: 'Deal 5 damage 3 times.', fx: { damage: 5, hits: 3 } },
  saltWard: { name: 'Salt Ward', cost: 1, suit: 'tide', kind: 'block', icon: 'veil', text: 'Gain 7 Block.\nHeal 2 HP.', fx: { block: 7, heal: 2 } },
  foundryHeart: { name: 'Foundry Heart', cost: 1, suit: 'ember', kind: 'power', icon: 'heart', text: 'Gain 2 Strength.', fx: { strength: 2 }, exhaust: true },
  interestDue: { name: 'Interest Due', cost: 0, suit: 'ledger', kind: 'skill', icon: 'coin', text: 'Gain 1 Energy.\nLose 3 HP.', fx: { energy: 1, selfDamage: 3 }, exhaust: true },
  paperStorm: { name: 'Paper Storm', cost: 1, suit: 'tide', kind: 'skill', icon: 'paper', text: 'Draw 3. Discard 1\nat random.', fx: { draw: 3, discardRandom: 1 } },
  emberRain: { name: 'Ember Rain', cost: 2, suit: 'ember', kind: 'attack', icon: 'burst', text: 'Deal 8 damage.\nApply 5 Burn.', fx: { damage: 8, burn: 5 } },
  vaultDoor: { name: 'Vault Door', cost: 1, suit: 'ledger', kind: 'block', icon: 'shield', text: 'Gain 8 Block.\nNext turn +1 Energy.', fx: { block: 8, energyNext: 1 } },
  drownedChoir: { name: 'Drowned Choir', cost: 2, suit: 'tide', kind: 'skill', icon: 'bell', text: 'Apply 3 Weak and\n2 Vulnerable.', fx: { weak: 3, vulnerable: 2 } },
  finalAccounting: { name: 'Final Accounting', cost: 3, suit: 'ledger', kind: 'attack', icon: 'coin', text: 'Deal 10 + 1 per 10\ngold you hold.', fx: { damage: 10, damagePerGold: 10 } },
  phoenixClause: { name: 'Phoenix Clause', cost: 2, suit: 'ember', kind: 'skill', icon: 'heart', text: 'Heal 9 HP.\nApply 3 Burn.', fx: { heal: 9, burn: 3 }, exhaust: true },
};

export const STARTER_DECK = [
  'cinderJab', 'cinderJab', 'cinderJab', 'cinderJab',
  'ledgerGuard', 'ledgerGuard', 'ledgerGuard', 'ledgerGuard',
  'kindle', 'secondDraft',
];

export const REWARD_POOL = Object.keys(CARDS).filter((id) => !STARTER_DECK.includes(id));

// An upgraded copy keeps its id and gains a plus flag; numbers grow by a step.
export function upgradedFx(card) {
  const fx = { ...card.fx };
  if (fx.damage) fx.damage += 3;
  if (fx.block) fx.block += 3;
  if (fx.burn) fx.burn += 2;
  if (fx.heal) fx.heal += 3;
  if (fx.draw) fx.draw += 1;
  return fx;
}

export function cardTitle(instance) {
  return CARDS[instance.id].name + (instance.plus ? '+' : '');
}
