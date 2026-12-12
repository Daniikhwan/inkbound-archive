// The pure game engine of The Inkbound Archive: run state, combat, rewards,
// shops, rests and events. No DOM here — the UI renders this state, and a
// headless autopilot simulates hundreds of runs against the same code to
// tune balance. All randomness comes from the run's seeded RNG.

import { makeRng } from './rng.js';
import { CARD_BY_ID, DRAFT_POOL, cardFx, needsTarget } from './cards.js';
import { ENEMY_BY_ID, ENCOUNTERS } from './enemies.js';
import { RELICS, RELIC_BY_ID, POTIONS, POTION_BY_ID } from './relics.js';
import { generateMap, reachableNodes } from './mapgen.js';

let uidCounter = 1;
export const makeCard = (id, up = false) => ({ uid: uidCounter++, id, up });

export function newRun(seed) {
  const rng = makeRng(seed);
  const deck = [
    ...Array.from({ length: 5 }, () => makeCard('nib-strike')),
    ...Array.from({ length: 4 }, () => makeCard('margin-guard')),
    makeCard('wren-resolve'),
  ];
  const run = {
    seed, rng, act: 1, hp: 74, maxHp: 74, gold: 99, deck,
    relics: [], potions: ['healing-draught'], removals: 0,
    map: generateMap(rng, 1), nodeId: null, screen: 'map',
    combat: null, reward: null, shop: null, event: null, treasure: null,
    phoenixUsed: false, over: false, won: false, events: [],
    stats: { kills: 0, combats: 0, elites: 0, cardsPlayed: 0, goldEarned: 0, floors: 0 },
  };
  return run;
}

export const hasRelic = (run, id) => run.relics.includes(id);
const emit = (run, ev) => run.events.push(ev);

export function heal(run, amount) {
  const before = run.hp;
  run.hp = Math.min(run.maxHp, run.hp + amount);
  return run.hp - before;
}

export function gainGold(run, amount, fromCombat = false) {
  let n = amount;
  if (fromCombat && hasRelic(run, 'coin-purse')) n = Math.round(n * 1.3);
  run.gold += n;
  run.stats.goldEarned += n;
  return n;
}

export function addRelic(run, id) {
  if (hasRelic(run, id)) { gainGold(run, 60); return; }
  run.relics.push(id);
  if (id === 'heavy-tome-relic') { run.maxHp += 12; heal(run, 12); }
}

function randomRelic(run, bossOnly = false) {
  const pool = RELICS.filter((r) => r.boss === bossOnly && !hasRelic(run, r.id));
  return pool.length ? run.rng.pick(pool).id : null;
}

function draftChoices(run, count, elite = false) {
  const ids = new Set();
  let guard = 0;
  while (ids.size < count && guard++ < 200) {
    const roll = run.rng.next();
    const rarity = elite
      ? (roll < 0.35 ? 'common' : roll < 0.75 ? 'uncommon' : 'rare')
      : (roll < 0.58 ? 'common' : roll < 0.88 ? 'uncommon' : 'rare');
    const pool = DRAFT_POOL.filter((c) => c.rarity === rarity);
    ids.add(run.rng.pick(pool).id);
  }
  return [...ids];
}

// ---------------------------------------------------------------- map flow
export function enterNode(run, node) {
  run.nodeId = node.id;
  node.visited = true;
  run.stats.floors = Math.max(run.stats.floors,
    (run.act - 1) * 11 + node.floor + 1);
  if (['combat', 'elite', 'boss'].includes(node.type)) {
    startCombat(run, node.type, node.floor);
    run.screen = 'combat';
  } else if (node.type === 'shop') {
    run.shop = generateShop(run);
    run.screen = 'shop';
  } else if (node.type === 'rest') {
    run.screen = 'rest';
  } else if (node.type === 'event') {
    run.event = rollEvent(run);
    run.screen = 'event';
  } else if (node.type === 'treasure') {
    const relicId = randomRelic(run);
    const gold = gainGold(run, run.rng.int(30, 60));
    if (relicId) addRelic(run, relicId);
    run.treasure = { relicId, gold };
    run.screen = 'treasure';
  }
}

export function leaveNode(run) {
  run.combat = null; run.reward = null; run.shop = null;
  run.event = null; run.treasure = null;
  if (!run.over) run.screen = 'map';
}

export function nextAct(run) {
  run.act = 2;
  run.map = generateMap(run.rng, 2);
  run.nodeId = null;
  heal(run, Math.round(run.maxHp * 0.25));
  leaveNode(run);
}

export { reachableNodes };

// ------------------------------------------------------------------ combat
function encounterFor(run, kind, floor) {
  const a = run.act;
  const table = kind === 'boss' ? ENCOUNTERS[`act${a}Boss`]
    : kind === 'elite' ? ENCOUNTERS[`act${a}Elite`]
    : ENCOUNTERS[`act${a}${floor >= 5 ? 'Hard' : 'Easy'}`];
  return run.rng.weighted(table);
}

export function startCombat(run, kind, floor = 0) {
  const ids = encounterFor(run, kind, floor);
  // The Archive deepens: deeper floors and the second act hit harder and
  // last longer, so a deck must grow to keep pace.
  const hpScale = (run.act === 1 ? 1.22 : 1.7) +
    (kind === 'elite' ? 0.12 : kind === 'boss' ? 0.08 : floor * 0.015);
  const dmgBonus = (run.act === 1 ? 1 : 3) +
    (kind === 'elite' ? 1 : kind === 'boss' ? 1 : floor >= 6 ? 1 : 0);
  const enemies = ids.map((id) => {
    const def = ENEMY_BY_ID[id];
    const hp = Math.round(run.rng.int(def.hp[0], def.hp[1]) * hpScale);
    return {
      defId: id, name: def.name, art: def.art, hp, maxHp: hp, block: 0,
      status: {}, intent: null, phase: 1, lastKinds: [], dead: false, dmgBonus,
    };
  });
  const combat = {
    kind, enemies, turn: 0, energy: 0, maxEnergy: 3,
    hand: [], drawPile: run.rng.shuffle(run.deck.map((c) => ({ ...c }))),
    discard: [], exhaustPile: [], pBlock: 0, pStatus: {},
    cardsThisTurn: 0, firstAttackUsed: false, over: false, won: false,
  };
  run.combat = combat;
  run.stats.combats++;
  if (kind === 'elite') run.stats.elites++;
  if (hasRelic(run, 'wax-seal')) combat.pBlock += 10;
  if (hasRelic(run, 'iron-nib')) combat.pStatus.str = 1;
  if (hasRelic(run, 'thorn-binding-relic')) combat.pStatus.thorns = 3;
  if (hasRelic(run, 'heart-of-stacks')) {
    combat.pStatus.plated = 2; combat.pStatus.dex = 1;
  }
  if (hasRelic(run, 'ember-vial')) {
    for (const e of enemies) e.status.burn = 3;
  }
  for (const e of enemies) rollIntent(run, e);
  beginPlayerTurn(run, true);
}

function rollIntent(run, enemy) {
  const def = ENEMY_BY_ID[enemy.defId];
  const moves = enemy.phase === 2 && def.phase2 ? def.phase2 : def.moves;
  let move = run.rng.weighted(moves.map((m) => [m, m.w]));
  // Never the same kind three turns running: intents stay readable.
  if (enemy.lastKinds.length >= 2 &&
      enemy.lastKinds.slice(-2).every((k) => k === move.kind)) {
    const others = moves.filter((m) => m.kind !== move.kind);
    if (others.length) move = run.rng.weighted(others.map((m) => [m, m.w]));
  }
  enemy.intent = move.dmg ? { ...move, dmg: move.dmg + (enemy.dmgBonus || 0) } : move;
  enemy.lastKinds.push(move.kind);
}

function drawCards(run, n) {
  const c = run.combat;
  for (let i = 0; i < n; i++) {
    if (c.drawPile.length === 0) {
      if (c.discard.length === 0) return;
      c.drawPile = run.rng.shuffle(c.discard);
      c.discard = [];
    }
    const card = c.drawPile.pop();
    if (c.hand.length >= 10) c.discard.push(card);
    else c.hand.push(card);
  }
}

function beginPlayerTurn(run, first = false) {
  const c = run.combat;
  c.turn++;
  c.cardsThisTurn = 0;
  if (!first) c.pBlock = 0;
  const st = c.pStatus;
  if (st.plated) c.pBlock += st.plated;
  if (st.regen) { const h = heal(run, st.regen); if (h) emit(run, { kind: 'heal', target: 'player', amount: h }); }
  if (st.poison) {
    damagePlayer(run, st.poison, true);
    st.poison = Math.max(0, st.poison - 1);
    if (run.over) return;
  }
  if (st.burn) {
    damagePlayer(run, st.burn, true);
    st.burn = Math.floor(st.burn / 2);
    if (run.over) return;
  }
  c.maxEnergy = 3 + (hasRelic(run, 'storm-lantern') ? 1 : 0);
  c.energy = c.maxEnergy;
  let draw = 5 + (hasRelic(run, 'endless-inkwell') ? 1 : 0);
  if (first && hasRelic(run, 'brass-bookmark')) draw += 2;
  drawCards(run, draw);
  emit(run, { kind: 'banner', text: first ? 'Combat!' : 'Your turn' });
}

function damageCalc(base, attackerStatus, targetStatus) {
  let dmg = base + (attackerStatus.str || 0);
  if (attackerStatus.weak) dmg = Math.floor(dmg * 0.75);
  if (targetStatus.vuln) dmg = Math.floor(dmg * 1.5);
  return Math.max(0, dmg);
}

function damageEnemy(run, enemy, amount, ignoreBlock = false) {
  if (enemy.dead) return 0;
  let left = amount;
  if (!ignoreBlock && enemy.block > 0) {
    const absorbed = Math.min(enemy.block, left);
    enemy.block -= absorbed; left -= absorbed;
  }
  enemy.hp -= left;
  emit(run, { kind: 'damage', target: run.combat.enemies.indexOf(enemy), amount, hpLoss: left });
  const def = ENEMY_BY_ID[enemy.defId];
  if (enemy.hp > 0 && def.phase2 && enemy.phase === 1 &&
      enemy.hp <= enemy.maxHp / 2) {
    enemy.phase = 2;
    enemy.status.str = (enemy.status.str || 0) + 1;
    rollIntent(run, enemy);
    emit(run, { kind: 'banner', text: `${enemy.name} is enraged!` });
  }
  if (enemy.hp <= 0 && !enemy.dead) {
    enemy.hp = 0; enemy.dead = true;
    run.stats.kills++;
    emit(run, { kind: 'death', target: run.combat.enemies.indexOf(enemy) });
  }
  checkCombatEnd(run);
  return left;
}

function damagePlayer(run, amount, ignoreBlock = false) {
  const c = run.combat;
  let left = amount;
  if (!ignoreBlock && c && c.pBlock > 0) {
    const absorbed = Math.min(c.pBlock, left);
    c.pBlock -= absorbed; left -= absorbed;
  }
  run.hp -= left;
  emit(run, { kind: 'damage', target: 'player', amount, hpLoss: left });
  if (run.hp <= 0) {
    if (hasRelic(run, 'phoenix-page') && !run.phoenixUsed) {
      run.phoenixUsed = true;
      run.hp = Math.max(1, Math.round(run.maxHp * 0.4));
      emit(run, { kind: 'banner', text: 'The Phoenix Page burns — you live!' });
    } else {
      run.hp = 0; run.over = true; run.won = false;
      run.screen = 'gameover';
      if (c) c.over = true;
    }
  }
  return left;
}

function applyStatus(run, status, key, amount, isPlayer) {
  let n = amount;
  if (isPlayer && key === 'poison' && hasRelic(run, 'antidote-ribbon')) {
    n = Math.floor(n / 2);
  }
  status[key] = (status[key] || 0) + n;
  if (status[key] <= 0) delete status[key];
}

function checkCombatEnd(run) {
  const c = run.combat;
  if (!c || c.over || run.over) return;
  if (c.enemies.every((e) => e.dead)) {
    c.over = true; c.won = true;
    if (hasRelic(run, 'vellum-boots')) heal(run, 3);
    run.reward = makeReward(run, c.kind);
    run.screen = 'reward';
    emit(run, { kind: 'banner', text: 'Victory!' });
  }
}

function makeReward(run, kind) {
  const goldBase = kind === 'boss' ? run.rng.int(85, 110)
    : kind === 'elite' ? run.rng.int(45, 70) : run.rng.int(18, 34);
  const gold = gainGold(run, goldBase, true);
  const reward = { kind, gold, cards: [], potion: null, relicId: null, bossRelics: null };
  if (kind === 'boss' && run.act === 1) {
    const pool = RELICS.filter((r) => r.boss && !hasRelic(run, r.id));
    reward.bossRelics = run.rng.shuffle(pool).slice(0, 3).map((r) => r.id);
  } else if (kind === 'boss') {
    run.over = true; run.won = true; run.screen = 'victory';
  } else {
    const count = hasRelic(run, 'card-catalogue') ? 4 : 3;
    reward.cards = draftChoices(run, count, kind === 'elite');
    if (kind === 'elite') reward.relicId = randomRelic(run);
    else if (run.rng.chance(0.35)) reward.potion = run.rng.pick(POTIONS).id;
  }
  return reward;
}

export function claimRewardCard(run, cardId) {
  if (cardId) run.deck.push(makeCard(cardId));
  const r = run.reward;
  if (r.potion && run.potions.length < 3) run.potions.push(r.potion);
  if (r.relicId) addRelic(run, r.relicId);
  leaveNode(run);
}

export function claimBossRelic(run, relicId) {
  if (relicId) addRelic(run, relicId);
  nextAct(run);
}

// Resolve a card/potion fx bundle. `targetIdx` may be null for self/aoe.
function resolveFx(run, fx, targetIdx, bonusDmg = 0) {
  const c = run.combat;
  const targets = fx.aoe
    ? c.enemies.filter((e) => !e.dead)
    : (targetIdx != null && c.enemies[targetIdx] && !c.enemies[targetIdx].dead
      ? [c.enemies[targetIdx]] : []);
  if (fx.block) {
    const gained = fx.block + (c.pStatus.dex || 0);
    c.pBlock += gained;
    emit(run, { kind: 'block', target: 'player', amount: gained });
  }
  if (fx.energy) c.energy += fx.energy;
  if (fx.self) damagePlayer(run, fx.self, true);
  if (fx.heal) { const h = heal(run, fx.heal); emit(run, { kind: 'heal', target: 'player', amount: h }); }
  if (fx.gold) gainGold(run, fx.gold);
  if (fx.purge) { delete c.pStatus.weak; delete c.pStatus.vuln; delete c.pStatus.poison; delete c.pStatus.burn; }
  for (const key of ['str', 'dex', 'thorns', 'regen', 'plated']) {
    if (fx[key]) applyStatus(run, c.pStatus, key, fx[key], true);
  }
  const hits = fx.hits || 1;
  for (const enemy of targets) {
    if (fx.dmg || fx.dmgBlock) {
      for (let h = 0; h < hits && !enemy.dead; h++) {
        const base = fx.dmgBlock ? c.pBlock : fx.dmg + (h === 0 ? bonusDmg : 0);
        damageEnemy(run, enemy, damageCalc(base, c.pStatus, enemy.status));
      }
    }
    for (const key of ['poison', 'burn', 'vuln', 'weak']) {
      if (fx[key] && !enemy.dead) {
        applyStatus(run, enemy.status, key, fx[key], false);
        emit(run, { kind: 'status', target: c.enemies.indexOf(enemy), status: key, amount: fx[key] });
      }
    }
    if (fx.sap && !enemy.dead) applyStatus(run, enemy.status, 'str', -fx.sap, false);
  }
  if (fx.draw) drawCards(run, fx.draw);
}

export function canPlay(run, inst) {
  const c = run.combat;
  if (!c || c.over) return false;
  const def = CARD_BY_ID[inst.id];
  return !cardFx(inst).unplayable && def.cost <= c.energy;
}

export function playCard(run, handIdx, targetIdx = null) {
  const c = run.combat;
  const inst = c.hand[handIdx];
  if (!inst || !canPlay(run, inst)) return false;
  const def = CARD_BY_ID[inst.id];
  const fx = cardFx(inst);
  if (needsTarget(inst) && targetIdx == null) {
    const alive = c.enemies.map((e, i) => (e.dead ? -1 : i)).filter((i) => i >= 0);
    if (alive.length !== 1) return false;
    targetIdx = alive[0];
  }
  c.hand.splice(handIdx, 1);
  c.energy -= def.cost;
  c.cardsThisTurn++;
  run.stats.cardsPlayed++;
  let bonus = 0;
  if (def.type === 'attack' && !c.firstAttackUsed) {
    c.firstAttackUsed = true;
    if (hasRelic(run, 'glass-lens')) bonus = 8;
  }
  emit(run, { kind: 'card', cardId: inst.id, name: def.name });
  resolveFx(run, fx, targetIdx, bonus);
  if (fx.copySelf && c.hand.length < 10) c.hand.push(makeCard(inst.id, inst.up));
  if (def.type === 'power' || fx.exhaust) c.exhaustPile.push(inst);
  else c.discard.push(inst);
  if (hasRelic(run, 'echo-bell') && c.cardsThisTurn % 3 === 0 && !c.over) {
    drawCards(run, 1);
  }
  checkCombatEnd(run);
  return true;
}

export function usePotion(run, potionIdx, targetIdx = null) {
  const c = run.combat;
  if (!c || c.over || !run.potions[potionIdx]) return false;
  const potion = POTION_BY_ID[run.potions[potionIdx]];
  run.potions.splice(potionIdx, 1);
  emit(run, { kind: 'potion', name: potion.name });
  resolveFx(run, potion.fx, targetIdx);
  checkCombatEnd(run);
  return true;
}

export function endTurn(run) {
  const c = run.combat;
  if (!c || c.over || run.over) return;
  // Hand: retain stays, ethereal vanishes, blots bite, the rest discard.
  const kept = [];
  for (const inst of c.hand) {
    const fx = cardFx(inst);
    if (fx.blot) damagePlayer(run, 2, true);
    if (run.over) return;
    if (fx.retain) kept.push(inst);
    else if (fx.ethereal) c.exhaustPile.push(inst);
    else c.discard.push(inst);
  }
  c.hand = kept;
  if (c.pStatus.weak) c.pStatus.weak--;
  if (c.pStatus.vuln) c.pStatus.vuln--;
  if (!c.pStatus.weak) delete c.pStatus.weak;
  if (!c.pStatus.vuln) delete c.pStatus.vuln;
  emit(run, { kind: 'banner', text: 'Enemy turn' });
  for (const enemy of c.enemies) {
    if (enemy.dead || run.over) continue;
    enemy.block = 0;
    if (enemy.status.regen) enemy.hp = Math.min(enemy.maxHp, enemy.hp + enemy.status.regen);
    if (enemy.status.poison) {
      damageEnemy(run, enemy, enemy.status.poison, true);
      enemy.status.poison = Math.max(0, enemy.status.poison - 1);
      if (!enemy.status.poison) delete enemy.status.poison;
      if (enemy.dead || c.over) continue;
    }
    if (enemy.status.burn) {
      damageEnemy(run, enemy, enemy.status.burn, true);
      enemy.status.burn = Math.floor(enemy.status.burn / 2);
      if (!enemy.status.burn) delete enemy.status.burn;
      if (enemy.dead || c.over) continue;
    }
    actIntent(run, enemy);
    if (enemy.status.weak) enemy.status.weak--;
    if (enemy.status.vuln) enemy.status.vuln--;
    if (!enemy.status.weak) delete enemy.status.weak;
    if (!enemy.status.vuln) delete enemy.status.vuln;
    if (!enemy.dead) rollIntent(run, enemy);
  }
  if (!run.over && !c.over) beginPlayerTurn(run);
}

function actIntent(run, enemy) {
  const c = run.combat;
  const move = enemy.intent;
  emit(run, { kind: 'enemyAct', target: c.enemies.indexOf(enemy), label: move.label });
  const hitPlayer = (base) => {
    const dmg = damageCalc(base, enemy.status, c.pStatus);
    damagePlayer(run, dmg);
    if (c.pStatus.thorns && !enemy.dead && !run.over) {
      damageEnemy(run, enemy, c.pStatus.thorns, true);
    }
  };
  switch (move.kind) {
    case 'attack':
      for (let h = 0; h < (move.hits || 1) && !run.over && !enemy.dead; h++) hitPlayer(move.dmg);
      break;
    case 'attackDebuff':
      hitPlayer(move.dmg);
      for (const key of ['weak', 'vuln', 'poison']) {
        if (move[key]) applyStatus(run, c.pStatus, key, move[key], true);
      }
      break;
    case 'block': enemy.block += move.amt; break;
    case 'buff':
      for (const key of ['str', 'dex', 'thorns', 'regen']) {
        if (move[key]) applyStatus(run, enemy.status, key, move[key], false);
      }
      break;
    case 'debuff':
      for (const key of ['weak', 'vuln', 'poison']) {
        if (move[key]) applyStatus(run, c.pStatus, key, move[key], true);
      }
      break;
    case 'curse':
      c.discard.push(makeCard(move.card));
      emit(run, { kind: 'banner', text: `${CARD_BY_ID[move.card].name} added to your discard!` });
      break;
  }
}

export function incomingDamage(run) {
  const c = run.combat;
  if (!c) return 0;
  let total = 0;
  for (const e of c.enemies) {
    if (e.dead || !e.intent) continue;
    if (e.intent.kind === 'attack' || e.intent.kind === 'attackDebuff') {
      total += damageCalc(e.intent.dmg, e.status, c.pStatus) * (e.intent.hits || 1);
    }
  }
  return total;
}

// -------------------------------------------------------------------- shop
function price(run, base) {
  return Math.round(base * (hasRelic(run, 'lucky-quill') ? 0.75 : 1));
}

export function generateShop(run) {
  const cardPrice = { common: [45, 62], uncommon: [72, 95], rare: [135, 165] };
  const cards = draftChoices(run, 5).map((id) => ({
    id, sold: false,
    price: price(run, run.rng.int(...cardPrice[CARD_BY_ID[id].rarity])),
  }));
  const relicPool = RELICS.filter((r) => !r.boss && !hasRelic(run, r.id));
  const relics = run.rng.shuffle(relicPool).slice(0, 2).map((r) => ({
    id: r.id, sold: false, price: price(run, run.rng.int(140, 185)),
  }));
  const potions = run.rng.shuffle(POTIONS).slice(0, 2).map((p) => ({
    id: p.id, sold: false, price: price(run, run.rng.int(42, 62)),
  }));
  return {
    cards, relics, potions, removed: false,
    removePrice: price(run, 75 + run.removals * 25),
  };
}

export function buyShopItem(run, section, idx) {
  const item = run.shop[section][idx];
  if (!item || item.sold || run.gold < item.price) return false;
  if (section === 'potions' && run.potions.length >= 3) return false;
  run.gold -= item.price;
  item.sold = true;
  if (section === 'cards') run.deck.push(makeCard(item.id));
  if (section === 'relics') addRelic(run, item.id);
  if (section === 'potions') run.potions.push(item.id);
  return true;
}

export function removeCardAtShop(run, deckIdx) {
  const shop = run.shop;
  if (!shop || shop.removed || run.gold < shop.removePrice) return false;
  if (!run.deck[deckIdx] || run.deck.length <= 5) return false;
  run.gold -= shop.removePrice;
  run.deck.splice(deckIdx, 1);
  shop.removed = true;
  run.removals++;
  return true;
}

// -------------------------------------------------------------------- rest
export function restHeal(run) {
  const healed = heal(run, Math.round(run.maxHp * 0.3));
  leaveNode(run);
  return healed;
}

export function restUpgrade(run, deckIdx) {
  const inst = run.deck[deckIdx];
  if (!inst || inst.up) return false;
  inst.up = true;
  leaveNode(run);
  return true;
}

// ------------------------------------------------------------------ events
const EVENTS = [
  {
    id: 'fountain', title: 'The Ink Fountain',
    text: 'A fountain burbles with warm, golden ink. It smells of honey and old decisions.',
    choices: [
      { label: 'Drink deeply', detail: 'Heal 25% of max HP', fx: { healPct: 0.25 }, result: 'Warmth spreads through you. The Archive approves.' },
      { label: 'Bottle it', detail: 'Gain a random potion', fx: { potion: true }, result: 'You cork a vial of liquid courage.' },
      { label: 'Wash your pages', detail: 'Remove a random burden or starter card', fx: { purgeDeck: true }, result: 'One page comes clean and drifts away.' },
    ],
  },
  {
    id: 'gambler', title: 'The Margin Gambler',
    text: 'A rat in a waistcoat shuffles three face-down pages. “Double or nothing, archivist?”',
    choices: [
      { label: 'Bet 50 gold', detail: '50% chance: gain 120 gold. Otherwise lose 50.',
        gamble: { p: 0.5, cost: 50, win: { gold: 120 }, lose: {} },
        result: 'The rat flips the page…' },
      { label: 'Walk away', detail: 'Nothing happens', fx: {}, result: 'The rat shrugs and shuffles on.' },
    ],
  },
  {
    id: 'altar', title: 'Altar of the First Draft',
    text: 'An altar demands a sacrifice of blood for a page of power.',
    choices: [
      { label: 'Offer blood', detail: 'Lose 8 HP. Gain a rare card.',
        fx: { hp: -8, card: 'rare' }, result: 'The page writes itself in red, then gold.' },
      { label: 'Offer gold', detail: 'Pay 60 gold. Upgrade a random card.',
        fx: { gold: -60, upgradeRandom: true }, result: 'Coins vanish. A page in your deck glows.' },
      { label: 'Leave', detail: 'Nothing happens', fx: {}, result: 'The altar waits for someone braver.' },
    ],
  },
  {
    id: 'scribe', title: 'The Trapped Scribe',
    text: 'A scribe is pinned beneath a fallen shelf, clutching a sealed reliquary.',
    choices: [
      { label: 'Lift the shelf', detail: 'Lose 6 HP. Gain a relic.',
        fx: { hp: -6, relic: true }, result: 'She presses the reliquary into your hands and flees.' },
      { label: 'Take the reliquary', detail: 'Gain a relic and a Soggy Page.',
        fx: { relic: true, curse: 'soggy-page' }, result: 'Her curse follows you up the stairs.' },
      { label: 'Leave her', detail: 'Gain 40 gold from the floor', fx: { gold: 40 },
        result: 'You pocket the spilled coins and do not look back.' },
    ],
  },
  {
    id: 'mirror', title: 'The Proofreader’s Mirror',
    text: 'Your reflection is editing your deck with a silver pen.',
    choices: [
      { label: 'Let it edit', detail: 'Upgrade 2 random cards',
        fx: { upgradeRandom: 2 }, result: 'Red ink becomes gold. Your pages shine.' },
      { label: 'Shatter it', detail: 'Gain 70 gold. Take an Ink Blot.',
        fx: { gold: 70, curse: 'ink-blot' }, result: 'Shards and coins. Something dark sticks to you.' },
    ],
  },
  {
    id: 'feast', title: 'A Feast in the Stacks',
    text: 'Someone has laid a banquet between the shelves. The candles are still lit.',
    choices: [
      { label: 'Eat well', detail: 'Heal 18 HP', fx: { heal: 18 },
        result: 'Roast something. Best not to ask.' },
      { label: 'Pack leftovers', detail: 'Raise max HP by 6',
        fx: { maxHp: 6 }, result: 'A heartier archivist climbs on.' },
    ],
  },
  {
    id: 'whisper', title: 'Whispering Shelves',
    text: 'The shelves whisper a secret technique, if you dare to listen.',
    choices: [
      { label: 'Listen', detail: 'Gain an uncommon card. Lose 4 HP.',
        fx: { card: 'uncommon', hp: -4 }, result: 'The whisper costs you, and teaches you.' },
      { label: 'Cover your ears', detail: 'Gain 35 gold', fx: { gold: 35 },
        result: 'Silence, and a forgotten purse.' },
    ],
  },
  {
    id: 'forge', title: 'The Binder’s Forge',
    text: 'A binder works a small forge, reforging spines and covers.',
    choices: [
      { label: 'Reforge a page', detail: 'Pay 45 gold. Upgrade a random card and heal 8.',
        fx: { gold: -45, upgradeRandom: true, heal: 8 },
        result: 'Sparks, steam, and a stronger page.' },
      { label: 'Buy supplies', detail: 'Pay 30 gold. Gain a potion and 1 card choice.',
        fx: { gold: -30, potion: true, card: 'common' },
        result: 'The binder wraps your purchases in vellum.' },
      { label: 'Leave', detail: 'Nothing happens', fx: {}, result: 'The forge glows behind you.' },
    ],
  },
];

function rollEvent(run) {
  const def = run.rng.pick(EVENTS);
  return { ...def, done: false, result: null };
}

function applyEventFx(run, fx) {
  if (!fx) return;
  if (fx.gold) { if (fx.gold > 0) gainGold(run, fx.gold); else run.gold = Math.max(0, run.gold + fx.gold); }
  if (fx.hp) { run.hp += fx.hp; if (run.hp <= 0) { run.hp = 1; } }
  if (fx.heal) heal(run, fx.heal);
  if (fx.healPct) heal(run, Math.round(run.maxHp * fx.healPct));
  if (fx.maxHp) { run.maxHp += fx.maxHp; heal(run, fx.maxHp); }
  if (fx.card) {
    const pool = DRAFT_POOL.filter((c) => c.rarity === fx.card);
    run.deck.push(makeCard(run.rng.pick(pool).id));
  }
  if (fx.curse) run.deck.push(makeCard(fx.curse));
  if (fx.relic) { const id = randomRelic(run); if (id) addRelic(run, id); }
  if (fx.potion && run.potions.length < 3) run.potions.push(run.rng.pick(POTIONS).id);
  if (fx.upgradeRandom) {
    const n = fx.upgradeRandom === true ? 1 : fx.upgradeRandom;
    for (let i = 0; i < n; i++) {
      const plain = run.deck.filter((c) => !c.up && CARD_BY_ID[c.id].rarity !== 'curse');
      if (plain.length) run.rng.pick(plain).up = true;
    }
  }
  if (fx.purgeDeck) {
    const idx = run.deck.findIndex((c) => CARD_BY_ID[c.id].rarity === 'curse');
    const idx2 = idx >= 0 ? idx : run.deck.findIndex((c) => CARD_BY_ID[c.id].rarity === 'starter');
    if (idx2 >= 0 && run.deck.length > 5) run.deck.splice(idx2, 1);
  }
}

export function chooseEvent(run, choiceIdx) {
  const ev = run.event;
  const choice = ev.choices[choiceIdx];
  if (!choice || ev.done) return false;
  if (choice.gamble) {
    if (run.gold < choice.gamble.cost) return false;
    run.gold -= choice.gamble.cost;
    const won = run.rng.chance(choice.gamble.p);
    applyEventFx(run, won ? choice.gamble.win : choice.gamble.lose);
    ev.result = won ? 'A golden page! The rat pays up, grumbling.'
      : 'A blank page. The rat pockets your gold.';
  } else {
    applyEventFx(run, choice.fx);
    ev.result = choice.result;
  }
  ev.done = true;
  return true;
}

export function runScore(run) {
  return run.stats.floors * 100 + run.stats.kills * 25 +
    run.stats.elites * 150 + run.deck.length * 10 +
    run.relics.length * 120 + (run.won ? 2000 : 0) + run.hp * 2;
}

export { RELIC_BY_ID };
