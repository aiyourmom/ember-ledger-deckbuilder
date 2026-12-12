// The run map: nine floors of branching rooms up the drowned bell tower,
// ending at the Bell Warden. Every node links upward so no road dead-ends.

export const NODE_STYLE = {
  combat: { label: 'FIGHT', icon: 'swords', color: '#ff7a2f' },
  elite: { label: 'ELITE', icon: 'skull', color: '#ff5c7a' },
  rest: { label: 'REST', icon: 'moon', color: '#35c4b5' },
  shop: { label: 'SHOP', icon: 'coin', color: '#f2c14e' },
  treasure: { label: 'RELIC', icon: 'gem', color: '#c9a2ff' },
  boss: { label: 'BOSS', icon: 'bell', color: '#ffb03a' },
};

const FLOOR_PLANS = [
  ['combat', 'combat'],
  ['combat', 'shop', 'combat'],
  ['combat', 'elite', 'rest'],
  ['shop', 'combat', 'treasure'],
  ['elite', 'combat', 'rest'],
  ['combat', 'treasure', 'combat'],
  ['rest', 'elite', 'shop'],
  ['combat', 'rest'],
  ['boss'],
];

export function buildRunMap(rng) {
  const rows = FLOOR_PLANS.map((plan, floor) => {
    const types = floor === 0 || floor === FLOOR_PLANS.length - 1 ? plan : rng.shuffle(plan);
    return types.map((type, col) => ({
      id: floor + '-' + col, floor, col, type, links: [], visited: false,
    }));
  });
  for (let floor = 0; floor < rows.length - 1; floor++) {
    const here = rows[floor];
    const above = rows[floor + 1];
    for (const node of here) {
      const nearest = above
        .map((target, i) => ({ target, dist: Math.abs(i / Math.max(1, above.length - 1) - node.col / Math.max(1, here.length - 1)) }))
        .sort((a, b) => a.dist - b.dist);
      node.links.push(nearest[0].target.id);
      if (nearest[1] && rng.chance(0.65)) node.links.push(nearest[1].target.id);
    }
    // Guarantee every room above is reachable from somewhere below.
    for (const target of above) {
      if (!here.some((node) => node.links.includes(target.id))) {
        rng.pick(here).links.push(target.id);
      }
    }
  }
  return { rows, currentId: null };
}

export function nodeById(map, id) {
  for (const row of map.rows) for (const node of row) if (node.id === id) return node;
  return null;
}

export function reachableNodes(map) {
  if (!map.currentId) return map.rows[0];
  const current = nodeById(map, map.currentId);
  return current.links.map((id) => nodeById(map, id)).filter(Boolean);
}
