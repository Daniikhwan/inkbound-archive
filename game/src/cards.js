// The card pool of The Inkbound Archive. Cards are plain data: the engine
// interprets `fx`, the UI renders `text`. `up` overrides fx fields (and the
// printed text) when a card is upgraded at a rest site or by an event.
//
// fx keys: dmg, hits, aoe, block, draw, energy, poison, burn, vuln, weak,
// str, dex, thorns, regen, plated, heal, self (lose HP), gold, dmgBlock
// (deal damage equal to your Block), copySelf, sap (enemy loses Strength),
// purge (clear your debuffs), exhaust, retain, ethereal, unplayable.

const C = (id, name, cost, type, rarity, icon, text, fx, upText, up) =>
  ({ id, name, cost, type, rarity, icon, text, fx, upText, up });

export const CARDS = [
  // ---- starter pages -------------------------------------------------
  C('nib-strike', 'Nib Strike', 1, 'attack', 'starter', 'nib',
    'Deal 6 damage.', { dmg: 6 }, 'Deal 9 damage.', { dmg: 9 }),
  C('margin-guard', 'Margin Guard', 1, 'skill', 'starter', 'shield',
    'Gain 5 Block.', { block: 5 }, 'Gain 8 Block.', { block: 8 }),
  C('wren-resolve', "Wren's Resolve", 1, 'skill', 'starter', 'lantern',
    'Gain 4 Block. Draw 1 card.', { block: 4, draw: 1 },
    'Gain 6 Block. Draw 2 cards.', { block: 6, draw: 2 }),

  // ---- commons -------------------------------------------------------
  C('paper-cut', 'Paper Cut', 0, 'attack', 'common', 'page',
    'Deal 4 damage.', { dmg: 4 }, 'Deal 6 damage.', { dmg: 6 }),
  C('splinter-quill', 'Splinter Quill', 1, 'attack', 'common', 'quill',
    'Deal 3 damage 2 times.', { dmg: 3, hits: 2 },
    'Deal 4 damage 2 times.', { dmg: 4, hits: 2 }),
  C('heavy-tome', 'Heavy Tome', 2, 'attack', 'common', 'tome',
    'Deal 14 damage.', { dmg: 14 }, 'Deal 19 damage.', { dmg: 19 }),
  C('quick-sketch', 'Quick Sketch', 1, 'attack', 'common', 'eye',
    'Deal 5 damage. Draw 1 card.', { dmg: 5, draw: 1 },
    'Deal 8 damage. Draw 1 card.', { dmg: 8, draw: 1 }),
  C('damp-page', 'Damp Page', 1, 'attack', 'common', 'drop',
    'Deal 4 damage. Apply 2 Weak.', { dmg: 4, weak: 2 },
    'Deal 6 damage. Apply 3 Weak.', { dmg: 6, weak: 3 }),
  C('ink-splash', 'Ink Splash', 1, 'attack', 'common', 'splash',
    'Deal 5 damage to ALL enemies. Apply 1 Poison to ALL.',
    { dmg: 5, aoe: true, poison: 1 },
    'Deal 7 damage to ALL enemies. Apply 2 Poison to ALL.',
    { dmg: 7, aoe: true, poison: 2 }),
  C('blotting-sand', 'Blotting Sand', 1, 'skill', 'common', 'sand',
    'Gain 7 Block.', { block: 7 }, 'Gain 10 Block.', { block: 10 }),
  C('shelve', 'Shelve', 1, 'skill', 'common', 'shelf',
    'Gain 5 Block. Draw 1 card.', { block: 5, draw: 1 },
    'Gain 8 Block. Draw 1 card.', { block: 8, draw: 1 }),
  C('cross-reference', 'Cross-Reference', 1, 'skill', 'common', 'index',
    'Draw 2 cards.', { draw: 2 }, 'Draw 3 cards.', { draw: 3 }),
  C('margin-note', 'Margin Note', 0, 'skill', 'common', 'note',
    'Retain. Gain 3 Block.', { block: 3, retain: true },
    'Retain. Gain 5 Block.', { block: 5, retain: true }),
  C('candle-wax', 'Candle Wax Seal', 1, 'skill', 'common', 'candle',
    'Ethereal. Gain 11 Block.', { block: 11, ethereal: true },
    'Gain 11 Block.', { block: 11, ethereal: false }),
  C('sharpen-nib', 'Sharpen the Nib', 1, 'power', 'common', 'nib',
    'Gain 1 Strength.', { str: 1 }, 'Gain 2 Strength.', { str: 2 }),
  C('kindle', 'Kindle', 0, 'skill', 'common', 'flame',
    'Gain 1 Energy. Exhaust.', { energy: 1, exhaust: true },
    'Gain 2 Energy. Exhaust.', { energy: 2, exhaust: true }),
  C('stagger', 'Staggering Prose', 1, 'attack', 'common', 'spiral',
    'Deal 7 damage. Apply 1 Vulnerable.', { dmg: 7, vuln: 1 },
    'Deal 9 damage. Apply 2 Vulnerable.', { dmg: 9, vuln: 2 }),

  // ---- uncommons -----------------------------------------------------
  C('acid-ink', 'Acid Ink', 1, 'skill', 'uncommon', 'flask',
    'Apply 6 Poison.', { poison: 6 }, 'Apply 9 Poison.', { poison: 9 }),
  C('wildfire-script', 'Wildfire Script', 2, 'attack', 'uncommon', 'flame',
    'Deal 8 damage to ALL enemies. Apply 3 Burn to ALL.',
    { dmg: 8, aoe: true, burn: 3 },
    'Deal 11 damage to ALL enemies. Apply 4 Burn to ALL.',
    { dmg: 11, aoe: true, burn: 4 }),
  C('ember-rain', 'Ember Rain', 2, 'attack', 'uncommon', 'rain',
    'Deal 3 damage to ALL enemies 2 times.', { dmg: 3, hits: 2, aoe: true },
    'Deal 4 damage to ALL enemies 2 times.', { dmg: 4, hits: 2, aoe: true }),
  C('riposte', 'Margin Riposte', 1, 'attack', 'uncommon', 'shield',
    'Gain 6 Block. Deal damage equal to your Block.',
    { block: 6, dmgBlock: true },
    'Gain 9 Block. Deal damage equal to your Block.',
    { block: 9, dmgBlock: true }),
  C('siphon-script', 'Siphon Script', 1, 'attack', 'uncommon', 'drop',
    'Deal 8 damage. Heal 3 HP.', { dmg: 8, heal: 3 },
    'Deal 11 damage. Heal 4 HP.', { dmg: 11, heal: 4 }),
  C('second-draft', 'Second Draft', 1, 'skill', 'uncommon', 'page',
    'Draw 3 cards. Exhaust.', { draw: 3, exhaust: true },
    'Draw 4 cards. Exhaust.', { draw: 4, exhaust: true }),
  C('over-ink', 'Over-Ink', 0, 'skill', 'uncommon', 'splash',
    'Lose 3 HP. Gain 2 Energy. Draw 1 card. Exhaust.',
    { self: 3, energy: 2, draw: 1, exhaust: true },
    'Lose 3 HP. Gain 2 Energy. Draw 2 cards. Exhaust.',
    { self: 3, energy: 2, draw: 2, exhaust: true }),
  C('binding-chains', 'Binding Chains', 2, 'skill', 'uncommon', 'chain',
    'Apply 2 Weak and 2 Vulnerable to ALL enemies.',
    { weak: 2, vuln: 2, aoe: true },
    'Apply 3 Weak and 3 Vulnerable to ALL enemies.',
    { weak: 3, vuln: 3, aoe: true }),
  C('double-exposure', 'Double Exposure', 1, 'attack', 'uncommon', 'eye',
    'Deal 6 damage. Add a copy of this card to your hand.',
    { dmg: 6, copySelf: true },
    'Deal 9 damage. Add a copy of this card to your hand.',
    { dmg: 9, copySelf: true }),
  C('iron-posture', 'Iron Posture', 1, 'power', 'uncommon', 'shield',
    'Gain 2 Dexterity.', { dex: 2 }, 'Gain 3 Dexterity.', { dex: 3 }),
  C('thorn-binding', 'Thorn Binding', 1, 'power', 'uncommon', 'thorn',
    'Gain 3 Thorns.', { thorns: 3 }, 'Gain 5 Thorns.', { thorns: 5 }),
  C('slow-ember', 'Slow Ember', 1, 'power', 'uncommon', 'candle',
    'Gain 2 Regeneration.', { regen: 2 }, 'Gain 3 Regeneration.', { regen: 3 }),
  C('plated-vellum', 'Plated Vellum', 2, 'power', 'uncommon', 'tome',
    'Gain 4 Plated Armor (Block every turn).', { plated: 4 },
    'Gain 6 Plated Armor (Block every turn).', { plated: 6 }),
  C('redact', 'Redact', 1, 'skill', 'uncommon', 'spiral',
    'Enemy loses 2 Strength. Gain 6 Block.', { sap: 2, block: 6 },
    'Enemy loses 3 Strength. Gain 9 Block.', { sap: 3, block: 9 }),
  C('clean-copy', 'Clean Copy', 1, 'skill', 'uncommon', 'page',
    'Remove your debuffs. Gain 7 Block. Draw 1 card.',
    { purge: true, block: 7, draw: 1 },
    'Remove your debuffs. Gain 10 Block. Draw 2 cards.',
    { purge: true, block: 10, draw: 2 }),
  C('gilded-verse', 'Gilded Verse', 1, 'attack', 'uncommon', 'coin',
    'Deal 9 damage. Gain 12 gold.', { dmg: 9, gold: 12 },
    'Deal 12 damage. Gain 18 gold.', { dmg: 12, gold: 18 }),

  // ---- rares ---------------------------------------------------------
  C('final-chapter', 'The Final Chapter', 3, 'attack', 'rare', 'tome',
    'Deal 28 damage. Exhaust.', { dmg: 28, exhaust: true },
    'Deal 38 damage. Exhaust.', { dmg: 38, exhaust: true }),
  C('grand-index', 'Grand Index', 1, 'skill', 'rare', 'index',
    'Draw 5 cards. Gain 1 Energy. Exhaust.',
    { draw: 5, energy: 1, exhaust: true },
    'Draw 6 cards. Gain 2 Energy. Exhaust.',
    { draw: 6, energy: 2, exhaust: true }),
  C('storm-of-pages', 'Storm of Pages', 2, 'attack', 'rare', 'rain',
    'Deal 10 damage to ALL enemies. Draw 2 cards.',
    { dmg: 10, aoe: true, draw: 2 },
    'Deal 14 damage to ALL enemies. Draw 2 cards.',
    { dmg: 14, aoe: true, draw: 2 }),
  C('verdict-of-ink', 'Verdict of Ink', 2, 'skill', 'rare', 'flask',
    'Apply 12 Poison and 2 Vulnerable.', { poison: 12, vuln: 2 },
    'Apply 16 Poison and 3 Vulnerable.', { poison: 16, vuln: 3 }),
  C('aegis-of-stacks', 'Aegis of Stacks', 2, 'skill', 'rare', 'shelf',
    'Gain 18 Block and 2 Plated Armor.', { block: 18, plated: 2 },
    'Gain 24 Block and 3 Plated Armor.', { block: 24, plated: 3 }),
  C('living-footnote', 'Living Footnote', 2, 'power', 'rare', 'note',
    'Gain 3 Strength and 1 Dexterity.', { str: 3, dex: 1 },
    'Gain 4 Strength and 2 Dexterity.', { str: 4, dex: 2 }),
  C('phoenix-script', 'Phoenix Script', 2, 'skill', 'rare', 'flame',
    'Heal 14 HP. Gain 8 Block. Exhaust.',
    { heal: 14, block: 8, exhaust: true },
    'Heal 20 HP. Gain 12 Block. Exhaust.',
    { heal: 20, block: 12, exhaust: true }),
  C('master-key', 'Master Key', 0, 'skill', 'rare', 'key',
    'Gain 2 Energy. Draw 2 cards. Exhaust.',
    { energy: 2, draw: 2, exhaust: true },
    'Gain 2 Energy. Draw 3 cards. Exhaust.',
    { energy: 2, draw: 3, exhaust: true }),
  C('thousand-cuts', 'A Thousand Cuts', 2, 'attack', 'rare', 'quill',
    'Deal 4 damage 4 times.', { dmg: 4, hits: 4 },
    'Deal 5 damage 5 times.', { dmg: 5, hits: 5 }),

  // ---- burdens (added by events, never drafted) ----------------------
  C('soggy-page', 'Soggy Page', 1, 'skill', 'curse', 'drop',
    'Unplayable. Ethereal.', { unplayable: true, ethereal: true },
    'Unplayable. Ethereal.', { unplayable: true, ethereal: true }),
  C('ink-blot', 'Ink Blot', 0, 'skill', 'curse', 'splash',
    'Unplayable. At end of turn, lose 2 HP if this is in hand.',
    { unplayable: true, blot: true },
    'Unplayable.', { unplayable: true }),
];

export const CARD_BY_ID = Object.fromEntries(CARDS.map((c) => [c.id, c]));
export const DRAFT_POOL = CARDS.filter((c) =>
  ['common', 'uncommon', 'rare'].includes(c.rarity));

export function cardFx(inst) {
  const def = CARD_BY_ID[inst.id];
  return inst.up ? { ...def.fx, ...def.up } : def.fx;
}
export function cardText(inst) {
  const def = CARD_BY_ID[inst.id];
  return inst.up ? def.upText : def.text;
}
export function cardName(inst) {
  const def = CARD_BY_ID[inst.id];
  return def.name + (inst.up ? '+' : '');
}
export function needsTarget(inst) {
  const fx = cardFx(inst);
  if (fx.aoe || fx.unplayable) return false;
  return Boolean(fx.dmg || fx.dmgBlock || fx.poison || fx.burn ||
    fx.vuln || fx.weak || fx.sap);
}
