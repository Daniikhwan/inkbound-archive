// Branching map generation: 11 floors per act, 3-4 rooms per floor, edges
// to the nearest rooms above. Room types are dealt with pacing rules so a
// run always offers rests before the boss, shops to spend gold in, elites
// worth risking, and events/treasure for texture.

export const FLOORS_PER_ACT = 11;

export const NODE_META = {
  combat: { label: 'Combat', icon: 'nib', blurb: 'A living page blocks the aisle.' },
  elite: { label: 'Elite', icon: 'crown', blurb: 'A guardian. Rich rewards, real danger.' },
  rest: { label: 'Reading Nook', icon: 'candle', blurb: 'Heal, or upgrade a card.' },
  shop: { label: 'Ink Merchant', icon: 'coin', blurb: 'Buy cards, relics, potions. Remove a card.' },
  event: { label: 'Strange Margin', icon: 'spiral', blurb: 'Something is written here. Risky.' },
  treasure: { label: 'Sealed Vault', icon: 'key', blurb: 'A relic sleeps inside.' },
  boss: { label: 'The Boss', icon: 'eye', blurb: 'The act ends here, one way or another.' },
};

function roomType(rng, floor) {
  if (floor === 0) return 'combat';
  if (floor === FLOORS_PER_ACT - 1) return 'boss';
  if (floor === FLOORS_PER_ACT - 2) return rng.weighted(
    [['rest', 5], ['shop', 2], ['combat', 2], ['treasure', 1]]);
  if (floor === 5) return rng.weighted(
    [['treasure', 3], ['event', 2], ['shop', 2], ['combat', 2]]);
  return rng.weighted([
    ['combat', 44], ['elite', floor >= 3 ? 13 : 0], ['rest', 11],
    ['shop', floor >= 2 ? 11 : 0], ['event', 15], ['treasure', 6],
  ]);
}

export function generateMap(rng, act) {
  const floors = [];
  for (let f = 0; f < FLOORS_PER_ACT; f++) {
    const count = f === FLOORS_PER_ACT - 1 ? 1 : rng.int(3, 4);
    const nodes = [];
    for (let i = 0; i < count; i++) {
      const spread = count === 1 ? 0.5 : 0.14 + (0.72 * i) / (count - 1);
      nodes.push({
        id: `a${act}f${f}n${i}`, floor: f, index: i,
        x: Math.min(0.92, Math.max(0.08, spread + (rng.next() - 0.5) * 0.07)),
        type: roomType(rng, f), next: [], visited: false,
      });
    }
    floors.push(nodes);
  }
  // Guarantee at least one shop and one rest in the middle floors.
  const mid = floors.slice(2, 9).flat();
  if (!mid.some((n) => n.type === 'shop')) rng.pick(mid).type = 'shop';
  if (!mid.some((n) => n.type === 'rest')) rng.pick(mid).type = 'rest';
  // Edges: each node links to 1-2 nearest nodes on the floor above; then
  // repair orphans so every room is reachable from below.
  for (let f = 0; f < FLOORS_PER_ACT - 1; f++) {
    const above = floors[f + 1];
    for (const node of floors[f]) {
      const sorted = above.slice().sort((a, b) =>
        Math.abs(a.x - node.x) - Math.abs(b.x - node.x));
      node.next.push(sorted[0].id);
      if (sorted[1] && rng.chance(0.55)) node.next.push(sorted[1].id);
    }
    for (const target of above) {
      if (!floors[f].some((n) => n.next.includes(target.id))) {
        const nearest = floors[f].slice().sort((a, b) =>
          Math.abs(a.x - target.x) - Math.abs(b.x - target.x))[0];
        nearest.next.push(target.id);
      }
    }
  }
  return { act, floors, byId: Object.fromEntries(floors.flat().map((n) => [n.id, n])) };
}

export function reachableNodes(map, currentId) {
  if (!currentId) return map.floors[0].slice();
  const cur = map.byId[currentId];
  return cur.next.map((id) => map.byId[id]);
}
