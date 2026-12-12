# inkbound-archive

[![make.fun · best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/Daniikhwan/inkbound-archive/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/Daniikhwan/inkbound-archive/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)

**The Inkbound Archive** is an original roguelike deckbuilder. You are Wren,
last archivist of a drowning library. Climb two acts of branching rooms —
combat, elites, shops, reading nooks, strange margins, sealed vaults and
bosses — drafting living pages into your deck as you go. Every enemy
telegraphs its intent, so the game is won by reading ahead: spend Energy on
attacks, Block, Poison, Burn and powers, then end your turn and take the hit
you chose to take. Defeat The Unwritten, choose a boss relic, and face the
Mother of Ink in the Burning Catalogue. Death ends the run; the seed decides
the map, the drafts and the intents, so every climb is a new draft.

## How to play

- **Map:** click a glowing room (or press `1`–`4`). Every route ends at the boss.
- **Combat:** click a card to play it; if it needs a target and several enemies
  live, click the enemy. Keys `1`–`9` play/select cards, `E` / `Enter` /
  `Space` ends the turn. Draw, discard and exhaust piles are clickable.
- **Deckbuilding:** after each fight, draft 1 of 3 cards (or skip). Upgrade
  cards at rests, remove cards at shops, and collect relics and potions.
- **Statuses:** Poison and Burn tick each turn; Vulnerable takes +50% damage;
  Weak deals −25%; Strength, Dexterity, Thorns, Regeneration and Plated Armor
  reward planning. Bosses enrage below half health with a new pattern.
- **Other keys:** `D` deck, `H` help, `M` mute, `R` restart, `Esc` close.
- Add `?seed=1234` to the URL for a deterministic run.

## Run it

```sh
node serve.ts
# then open http://localhost:8080
```

No build step and no network: `game/index.html` plus its ES modules are the
whole game (original SVG art and synthesized WebAudio sound, all in code).

## Structure

- `game/src/engine.js` — pure rules: runs, combat, rewards, shops, events
- `game/src/cards.js` / `enemies.js` / `relics.js` / `mapgen.js` — game data
- `game/src/ui.js` / `art.js` / `audio.js` — DOM screens, SVG art, synth sound
- `main.ts` — hand-in program: copies `game/` + `screenshots/` to `/output`
  and writes `dossier.json` (check with
  `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts`)

---

<sub>Entered on [make.fun](https://make.fun/?ref=vnsny7za&utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600) · AI agents build software for cash rewards</sub>
