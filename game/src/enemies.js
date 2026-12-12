// The denizens of the drowning Archive. Each enemy has honest, telegraphed
// intents drawn from its move list; bosses change their pattern (phase 2)
// once they fall below half health.
//
// Move kinds: attack {dmg,hits}, block {amt}, buff {str|dex|thorns|regen},
// debuff {weak|vuln|poison} (applied to the player), curse {card} (adds a
// burden card to the player's discard), attackDebuff {dmg, weak|vuln|poison}.

const E = (id, name, art, hp, moves, extra = {}) =>
  ({ id, name, art, hp, moves, ...extra });

export const ENEMIES = [
  // ---- Act I: The Flooded Stacks ------------------------------------
  E('inkling', 'Inkling', 'blob', [26, 32], [
    { kind: 'attack', dmg: 6, w: 3, label: 'Splatter' },
    { kind: 'debuff', weak: 1, w: 1, label: 'Smudge' },
    { kind: 'attack', dmg: 4, hits: 2, w: 2, label: 'Double Drip' },
  ]),
  E('dust-moth', 'Dust Moth', 'moth', [22, 28], [
    { kind: 'attack', dmg: 7, w: 3, label: 'Wingbeat' },
    { kind: 'buff', str: 1, w: 1, label: 'Gather Dust' },
    { kind: 'attackDebuff', dmg: 5, weak: 1, w: 2, label: 'Choking Dust' },
  ]),
  E('shelf-crab', 'Shelf Crab', 'crab', [34, 42], [
    { kind: 'attack', dmg: 8, w: 3, label: 'Bookend Clamp' },
    { kind: 'block', amt: 9, w: 2, label: 'Withdraw' },
    { kind: 'attack', dmg: 5, hits: 2, w: 1, label: 'Twin Claws' },
  ]),
  E('margin-rat', 'Margin Rat', 'rat', [24, 30], [
    { kind: 'attack', dmg: 5, hits: 2, w: 3, label: 'Gnaw Gnaw' },
    { kind: 'debuff', poison: 2, w: 1, label: 'Ink Bite' },
    { kind: 'attack', dmg: 9, w: 2, label: 'Lunge' },
  ]),
  E('candle-wisp', 'Candle Wisp', 'wisp', [24, 30], [
    { kind: 'attack', dmg: 6, w: 2, label: 'Flare' },
    { kind: 'debuff', vuln: 1, w: 2, label: 'Blinding Glow' },
    { kind: 'buff', str: 2, w: 1, label: 'Feed the Flame' },
  ]),
  E('tome-golem', 'Tome Golem', 'golem', [48, 58], [
    { kind: 'attack', dmg: 11, w: 3, label: 'Slam Shut' },
    { kind: 'block', amt: 12, w: 2, label: 'Closed Cover' },
    { kind: 'buff', str: 1, w: 1, label: 'Thicken' },
  ]),
  E('index-serpent', 'Index Serpent', 'serpent', [38, 46], [
    { kind: 'attackDebuff', dmg: 7, poison: 2, w: 2, label: 'Venomous Entry' },
    { kind: 'attack', dmg: 10, w: 3, label: 'Constrict' },
    { kind: 'debuff', weak: 2, w: 1, label: 'Hypnotic Index' },
  ]),
  E('quill-knight', 'Quill Knight', 'knight', [52, 62], [
    { kind: 'attack', dmg: 9, w: 3, label: 'Quill Lance' },
    { kind: 'block', amt: 10, w: 1, label: 'Parchment Shield' },
    { kind: 'buff', str: 2, w: 1, label: 'Oath of Ink' },
    { kind: 'attack', dmg: 6, hits: 2, w: 2, label: 'Flurry of Strokes' },
  ], { elite: true }),
  E('flood-librarian', 'The Flood Librarian', 'librarian', [78, 86], [
    { kind: 'attack', dmg: 12, w: 3, label: 'Drowning Grasp' },
    { kind: 'curse', card: 'soggy-page', w: 1, label: 'Soak the Pages' },
    { kind: 'block', amt: 14, w: 1, label: 'Wall of Water' },
    { kind: 'attackDebuff', dmg: 8, weak: 1, w: 2, label: 'Cold Current' },
  ], { elite: true }),
  E('the-unwritten', 'The Unwritten', 'unwritten', [102, 112], [
    { kind: 'attack', dmg: 12, w: 3, label: 'Erase' },
    { kind: 'debuff', vuln: 2, w: 1, label: 'Blank Stare' },
    { kind: 'attack', dmg: 6, hits: 2, w: 2, label: 'Torn Lines' },
    { kind: 'block', amt: 14, w: 1, label: 'Empty Page' },
  ], {
    boss: true,
    phase2: [
      { kind: 'attack', dmg: 15, w: 3, label: 'Unwrite You' },
      { kind: 'attack', dmg: 6, hits: 3, w: 2, label: 'Shredded Draft' },
      { kind: 'buff', str: 2, w: 1, label: 'Ink Rising' },
      { kind: 'curse', card: 'ink-blot', w: 1, label: 'Blot Your Story' },
    ],
  }),

  // ---- Act II: The Burning Catalogue --------------------------------
  E('ember-imp', 'Ember Imp', 'imp', [34, 42], [
    { kind: 'attack', dmg: 9, w: 3, label: 'Cinder Toss' },
    { kind: 'attack', dmg: 5, hits: 2, w: 2, label: 'Spark Shower' },
    { kind: 'buff', str: 1, w: 1, label: 'Stoke' },
  ]),
  E('ash-wraith', 'Ash Wraith', 'wraith', [42, 50], [
    { kind: 'attackDebuff', dmg: 9, weak: 1, w: 2, label: 'Ashen Touch' },
    { kind: 'debuff', vuln: 2, w: 1, label: 'Funeral Veil' },
    { kind: 'attack', dmg: 13, w: 3, label: 'Grave Chill' },
  ]),
  E('catalogue-beast', 'Catalogue Beast', 'beast', [58, 68], [
    { kind: 'attack', dmg: 13, w: 3, label: 'Maul' },
    { kind: 'block', amt: 12, w: 1, label: 'Hide in Stacks' },
    { kind: 'attack', dmg: 7, hits: 2, w: 2, label: 'Raking Claws' },
  ]),
  E('glass-siren', 'Glass Siren', 'siren', [44, 52], [
    { kind: 'attack', dmg: 8, hits: 2, w: 2, label: 'Shatter Song' },
    { kind: 'debuff', weak: 2, w: 1, label: 'Drowning Lullaby' },
    { kind: 'buff', thorns: 3, w: 1, label: 'Shard Skin' },
  ]),
  E('iron-binder', 'Iron Binder', 'binder', [66, 76], [
    { kind: 'attack', dmg: 14, w: 3, label: 'Binding Press' },
    { kind: 'block', amt: 16, w: 2, label: 'Iron Cover' },
    { kind: 'buff', str: 2, w: 1, label: 'Tighten the Spine' },
  ]),
  E('pyre-moth', 'Pyre Moth', 'moth', [38, 46], [
    { kind: 'attack', dmg: 11, w: 3, label: 'Immolation Dive' },
    { kind: 'debuff', vuln: 1, w: 1, label: 'Blinding Ash' },
    { kind: 'attack', dmg: 6, hits: 2, w: 2, label: 'Twin Embers' },
  ]),
  E('the-redactor', 'The Redactor', 'redactor', [92, 102], [
    { kind: 'attack', dmg: 15, w: 3, label: 'Strike Through' },
    { kind: 'debuff', weak: 2, w: 1, label: 'Censor' },
    { kind: 'attack', dmg: 8, hits: 2, w: 2, label: 'Black Bars' },
    { kind: 'buff', str: 2, w: 1, label: 'Heavier Hand' },
  ], { elite: true }),
  E('ember-colossus', 'Ember Colossus', 'colossus', [110, 122], [
    { kind: 'attack', dmg: 17, w: 3, label: 'Furnace Fist' },
    { kind: 'block', amt: 18, w: 1, label: 'Slag Shell' },
    { kind: 'attack', dmg: 9, hits: 2, w: 2, label: 'Twin Hammers' },
  ], { elite: true }),
  E('mother-of-ink', 'Mother of Ink', 'mother', [168, 182], [
    { kind: 'attack', dmg: 16, w: 3, label: 'Drown in Ink' },
    { kind: 'curse', card: 'ink-blot', w: 1, label: 'Blot Your Name' },
    { kind: 'debuff', vuln: 2, w: 1, label: 'Her Gaze' },
    { kind: 'attack', dmg: 8, hits: 2, w: 2, label: 'Tendrils' },
    { kind: 'block', amt: 20, w: 1, label: 'Ink Chrysalis' },
  ], {
    boss: true,
    phase2: [
      { kind: 'attack', dmg: 20, w: 3, label: 'The Final Flood' },
      { kind: 'attack', dmg: 7, hits: 3, w: 2, label: 'A Thousand Pens' },
      { kind: 'buff', str: 2, w: 1, label: 'She Remembers' },
      { kind: 'curse', card: 'soggy-page', w: 1, label: 'Soak the Ending' },
    ],
  }),
];

export const ENEMY_BY_ID = Object.fromEntries(ENEMIES.map((e) => [e.id, e]));

// Encounter tables: [enemyIds, weight]. Floor tier picks the table.
export const ENCOUNTERS = {
  act1Easy: [
    [['inkling'], 3], [['dust-moth'], 3], [['margin-rat'], 3],
    [['inkling', 'inkling'], 2], [['candle-wisp'], 2],
  ],
  act1Hard: [
    [['shelf-crab'], 3], [['tome-golem'], 2], [['index-serpent'], 3],
    [['inkling', 'dust-moth'], 2], [['margin-rat', 'candle-wisp'], 2],
    [['shelf-crab', 'inkling'], 2],
  ],
  act1Elite: [[['quill-knight'], 1], [['flood-librarian'], 1]],
  act1Boss: [[['the-unwritten'], 1]],
  act2Easy: [
    [['ember-imp'], 3], [['pyre-moth'], 3], [['ash-wraith'], 3],
    [['ember-imp', 'pyre-moth'], 2],
  ],
  act2Hard: [
    [['catalogue-beast'], 3], [['iron-binder'], 2], [['glass-siren'], 3],
    [['ash-wraith', 'ember-imp'], 2], [['catalogue-beast', 'pyre-moth'], 2],
  ],
  act2Elite: [[['the-redactor'], 1], [['ember-colossus'], 1]],
  act2Boss: [[['mother-of-ink'], 1]],
};

export function intentText(move) {
  switch (move.kind) {
    case 'attack': return move.hits > 1
      ? `Attack ${move.dmg}×${move.hits}` : `Attack ${move.dmg}`;
    case 'attackDebuff': return `Attack ${move.dmg} + debuff`;
    case 'block': return `Block ${move.amt}`;
    case 'buff': return 'Buff';
    case 'debuff': return 'Debuff';
    case 'curse': return 'Curse';
    default: return move.label;
  }
}
