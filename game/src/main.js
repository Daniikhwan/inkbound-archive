// Boot: read ?seed= / ?shot=, build the UI, expose a tiny handle for
// playtests. Everything runs offline from these files.

import { GameUI } from './ui.js';
import { seedFromString } from './rng.js';

const params = new URLSearchParams(location.search);
const seedParam = params.get('seed');
const seed = seedParam == null
  ? Math.floor(Math.random() * 1e9)
  : (/^\d+$/.test(seedParam) ? Number(seedParam) : seedFromString(seedParam));

const ui = new GameUI({
  topbar: document.getElementById('topbar'),
  stage: document.getElementById('stage'),
  overlay: document.getElementById('overlay'),
  banner: document.getElementById('banner'),
  floaters: document.getElementById('floaters'),
  status: document.getElementById('status'),
}, seed);

const shot = params.get('shot');
if (shot) ui.setupShot(shot);
else ui.render();

// Playtest/debug handle (read-only convenience, not used by the game).
window.__inkbound = ui;
