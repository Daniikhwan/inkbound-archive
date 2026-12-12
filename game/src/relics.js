// Relics and potions. Every relic has a real hook in the engine; `hook`
// names where it fires so the outline reads like a design document.

const R = (id, name, icon, text, hook, boss = false) =>
  ({ id, name, icon, text, hook, boss });

export const RELICS = [
  R('brass-bookmark', 'Brass Bookmark', 'bookmark',
    'Draw 2 extra cards on the first turn of each combat.', 'combatStart'),
  R('wax-seal', 'Wax Seal of Warding', 'candle',
    'Start each combat with 10 Block.', 'combatStart'),
  R('iron-nib', 'Iron Nib', 'nib',
    'Start each combat with 1 Strength.', 'combatStart'),
  R('thorn-binding-relic', 'Thornbound Cover', 'thorn',
    'Start each combat with 3 Thorns.', 'combatStart'),
  R('ember-vial', 'Ember Vial', 'flame',
    'All enemies start combat with 3 Burn.', 'combatStart'),
  R('vellum-boots', 'Vellum Boots', 'boot',
    'Heal 3 HP after each combat.', 'combatEnd'),
  R('coin-purse', 'Archivist’s Purse', 'coin',
    'Gain 30% more gold from combat.', 'gold'),
  R('card-catalogue', 'Card Catalogue', 'index',
    'Card rewards offer 4 choices instead of 3.', 'reward'),
  R('heavy-tome-relic', 'The Heavy Tome', 'tome',
    'Raise max HP by 12 and heal 12, right now.', 'pickup'),
  R('lucky-quill', 'Lucky Quill', 'quill',
    'Shop prices are 25% lower.', 'shop'),
  R('echo-bell', 'Echo Bell', 'bell',
    'Every 3rd card you play each turn, draw 1 card.', 'cardPlayed'),
  R('glass-lens', 'Glass Lens', 'eye',
    'Your first Attack each combat deals 8 extra damage.', 'cardPlayed'),
  R('antidote-ribbon', 'Antidote Ribbon', 'ribbon',
    'Poison on you is halved (rounded down) when applied.', 'status'),
  R('phoenix-page', 'Phoenix Page', 'flame',
    'Once, when you would die, revive at 40% HP instead.', 'death'),
  R('storm-lantern', 'Storm Lantern', 'lantern',
    'Gain 1 extra Energy every turn.', 'turnStart', true),
  R('endless-inkwell', 'Endless Inkwell', 'flask',
    'Draw 1 extra card every turn.', 'turnStart', true),
  R('heart-of-stacks', 'Heart of the Stacks', 'heart',
    'Start each combat with 2 Plated Armor and 1 Dexterity.', 'combatStart', true),
];

export const RELIC_BY_ID = Object.fromEntries(RELICS.map((r) => [r.id, r]));

const P = (id, name, icon, text, fx) => ({ id, name, icon, text, fx });

export const POTIONS = [
  P('healing-draught', 'Healing Draught', 'flask', 'Heal 16 HP.', { heal: 16 }),
  P('energy-tonic', 'Energy Tonic', 'lantern', 'Gain 2 Energy.', { energy: 2 }),
  P('fire-flask', 'Fire Flask', 'flame',
    'Deal 16 damage to ALL enemies.', { dmg: 16, aoe: true }),
  P('venom-vial', 'Venom Vial', 'drop',
    'Apply 10 Poison to ALL enemies.', { poison: 10, aoe: true }),
  P('iron-skin', 'Iron Skin Salve', 'shield',
    'Gain 14 Block and 2 Plated Armor.', { block: 14, plated: 2 }),
  P('swift-ink', 'Swift Ink', 'quill',
    'Draw 3 cards and gain 1 Strength.', { draw: 3, str: 1 }),
];

export const POTION_BY_ID = Object.fromEntries(POTIONS.map((p) => [p.id, p]));
