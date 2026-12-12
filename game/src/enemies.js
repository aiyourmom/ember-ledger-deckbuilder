// Enemy library: each foe telegraphs its next move as an intent, and its
// pattern mixes attacks with blocks, buffs and debuffs so the intent matters.

export const ENEMIES = {
  ashMoth: {
    name: 'Ash Moth', hp: 34, art: 'moth', tint: '#c9a2ff',
    blurb: 'It eats lamplight and unpaid minutes.',
    pattern: [
      { kind: 'attack', value: 7, label: 'ATK 7' },
      { kind: 'attack', value: 5, hits: 2, label: 'ATK 5x2' },
      { kind: 'debuff', weak: 1, label: 'WEAKEN' },
    ],
  },
  tollGolem: {
    name: 'Toll Golem', hp: 52, art: 'golem', tint: '#f2c14e',
    blurb: 'Every step up the tower was weighed. So are you.',
    pattern: [
      { kind: 'attack', value: 10, label: 'ATK 10' },
      { kind: 'block', value: 12, label: 'BLOCK 12' },
      { kind: 'attack', value: 14, label: 'ATK 14' },
    ],
  },
  brineEel: {
    name: 'Brine Eel', hp: 42, art: 'eel', tint: '#35c4b5',
    blurb: 'It swims the flooded stairwell, patient as interest.',
    pattern: [
      { kind: 'attack', value: 6, hits: 2, label: 'ATK 6x2' },
      { kind: 'buff', strength: 2, label: '+2 STR' },
      { kind: 'attack', value: 11, label: 'ATK 11' },
    ],
  },
  ledgerKnight: {
    name: 'Ledger Knight', hp: 58, art: 'knight', tint: '#ff8a5c',
    blurb: 'Its shield is a page. Your name is already on it.',
    pattern: [
      { kind: 'blockAttack', value: 9, block: 8, label: 'ATK 9 + BLK' },
      { kind: 'attack', value: 12, label: 'ATK 12' },
      { kind: 'debuff', vulnerable: 1, label: 'EXPOSE' },
    ],
  },
  cinderWitch: {
    name: 'Cinder Witch', hp: 46, art: 'witch', tint: '#ff5c7a',
    blurb: 'She lends fire at rates no one survives.',
    pattern: [
      { kind: 'attack', value: 9, label: 'ATK 9' },
      { kind: 'buff', strength: 3, label: '+3 STR' },
      { kind: 'attack', value: 6, hits: 3, label: 'ATK 6x3' },
    ],
  },
  drownedSaint: {
    name: 'Drowned Saint', hp: 80, art: 'saint', tint: '#8fd0ff', elite: true,
    blurb: 'An elite: it forgives debts by collecting the debtor.',
    pattern: [
      { kind: 'attack', value: 13, label: 'ATK 13' },
      { kind: 'block', value: 16, label: 'BLOCK 16' },
      { kind: 'attack', value: 8, hits: 2, label: 'ATK 8x2' },
      { kind: 'buff', strength: 2, label: '+2 STR' },
    ],
  },
  vaultSeraph: {
    name: 'Vault Seraph', hp: 88, art: 'seraph', tint: '#ffe28a', elite: true,
    blurb: 'An elite with six wings and one locked door.',
    pattern: [
      { kind: 'attack', value: 15, label: 'ATK 15' },
      { kind: 'debuff', weak: 2, label: 'WEAKEN' },
      { kind: 'attack', value: 9, hits: 2, label: 'ATK 9x2' },
      { kind: 'blockAttack', value: 10, block: 12, label: 'ATK 10 + BLK' },
    ],
  },
  bellWarden: {
    name: 'THE BELL WARDEN', hp: 134, art: 'boss', tint: '#ffb03a', boss: true,
    blurb: 'It rang the tower under. Ring it back, or join the choir.',
    pattern: [
      { kind: 'attack', value: 14, label: 'ATK 14' },
      { kind: 'attack', value: 8, hits: 3, label: 'ATK 8x3' },
      { kind: 'blockAttack', value: 11, block: 14, label: 'ATK 11 + BLK' },
      { kind: 'buff', strength: 3, label: 'TOLL +3 STR' },
    ],
    enragedPattern: [
      { kind: 'attack', value: 18, label: 'ATK 18' },
      { kind: 'attack', value: 10, hits: 3, label: 'ATK 10x3' },
      { kind: 'debuff', vulnerable: 2, label: 'EXPOSE' },
      { kind: 'attack', value: 22, label: 'ATK 22' },
    ],
  },
};

export const NORMAL_FOES = ['ashMoth', 'tollGolem', 'brineEel', 'ledgerKnight', 'cinderWitch'];
export const ELITE_FOES = ['drownedSaint', 'vaultSeraph'];

export const RELICS = [
  { id: 'brassKey', name: 'Brass Key', icon: 'key', text: '+1 Energy on turn 1 of each fight.' },
  { id: 'saltHeart', name: 'Salt Heart', icon: 'heart', text: 'Heal 4 HP after each fight.' },
  { id: 'emberLens', name: 'Ember Lens', icon: 'flame', text: 'Burn deals +2 damage.' },
  { id: 'widePockets', name: 'Wide Pockets', icon: 'coin', text: '+40% gold from fights.' },
  { id: 'tideCharm', name: 'Tide Charm', icon: 'wave', text: 'Draw 6 cards on turn 1.' },
];
