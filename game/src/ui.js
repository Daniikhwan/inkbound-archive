// DOM rendering and input for The Inkbound Archive. The engine owns the
// rules; this file owns screens (title, map, combat, reward, shop, rest,
// event, treasure, endings), card/enemy presentation, floaters and keys.

import {
  newRun, enterNode, leaveNode, playCard, endTurn, usePotion, canPlay,
  claimRewardCard, claimBossRelic, buyShopItem, removeCardAtShop,
  restHeal, restUpgrade, chooseEvent, incomingDamage, reachableNodes,
  addRelic, makeCard, runScore, hasRelic,
} from './engine.js';
import { CARD_BY_ID, cardText, cardName, needsTarget } from './cards.js';
import { ENEMY_BY_ID, intentText } from './enemies.js';
import { RELIC_BY_ID, POTION_BY_ID } from './relics.js';
import { NODE_META, generateMap } from './mapgen.js';
import { iconSvg, creatureSvg, wrenSvg } from './art.js';
import { sfx, setMuted, isMuted } from './audio.js';

const esc = (s) => String(s).replace(/[&<>"]/g, (c) =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const ic = (name, size = 20) => `<span class="ic">${iconSvg(name, size)}</span>`;

export function cardHtml(inst, opts = {}) {
  const def = CARD_BY_ID[inst.id];
  const cls = ['card', def.type, `r-${def.rarity}`];
  if (opts.playable) cls.push('playable');
  if (opts.dim) cls.push('unplayable-now');
  if (opts.selected) cls.push('selected');
  const style = opts.style ? ` style="${opts.style}"` : '';
  const data = opts.data ? ` ${opts.data}` : '';
  const key = opts.key ? `<span class="key-hint">${opts.key}</span>` : '';
  return `<div class="${cls.join(' ')}"${style}${data} role="button"
      aria-label="${esc(cardName(inst))}, cost ${def.cost}. ${esc(cardText(inst))}">
    <span class="cost">${def.cost}</span>${key}
    <div class="cname">${esc(cardName(inst))}</div>
    <div class="cart">${iconSvg(def.icon, 44)}</div>
    <div class="ctype">${def.type}</div>
    <div class="ctext">${esc(cardText(inst))}</div>
    <div class="rarity">${def.rarity}</div>
  </div>`;
}

const STATUS_META = {
  poison: ['Poison', 'bad'], burn: ['Burn', 'bad'], vuln: ['Vulnerable', 'bad'],
  weak: ['Weak', 'bad'], str: ['Strength', 'good'], dex: ['Dexterity', 'good'],
  thorns: ['Thorns', 'good'], regen: ['Regen', 'good'], plated: ['Plated', 'good'],
};

function statusChips(status) {
  return Object.entries(status)
    .filter(([, v]) => v !== 0)
    .map(([k, v]) => {
      const [label, cls] = STATUS_META[k] || [k, ''];
      return `<span class="status-chip ${cls}">${label} ${v}</span>`;
    }).join('');
}

function hpBar(hp, maxHp) {
  const pct = Math.max(0, Math.min(100, (hp / maxHp) * 100));
  return `<div class="hpbar"><i style="width:${pct}%"></i><span>${hp} / ${maxHp}</span></div>`;
}

export class GameUI {
  constructor(els, seed) {
    this.els = els;
    this.baseSeed = seed;
    this.runCount = 0;
    this.run = newRun(seed);
    this.screen = 'title'; // title | game (engine screens take over)
    this.selected = null;
    this.overlay = null; // help | deck | pile:draw... | pause
    this.shopRemoving = false;
    this.restUpgrading = false;
    this.bindKeys();
  }

  startRun() {
    this.run = newRun(this.baseSeed + this.runCount * 1013904223);
    this.screen = 'game';
    this.selected = null;
    this.overlay = null;
    sfx.ambient(); sfx.turn();
    this.render();
  }

  restart() {
    this.runCount++;
    this.startRun();
    this.announce('A new run begins. Choose your first room.');
  }

  announce(text) { this.els.status.textContent = text; }

  // ------------------------------------------------------------- rendering
  render() {
    this.renderTopbar();
    const stage = this.els.stage;
    if (this.screen === 'title') stage.innerHTML = this.titleHtml();
    else {
      const s = this.run.screen;
      stage.innerHTML =
        s === 'map' ? this.mapHtml() :
        s === 'combat' ? this.combatHtml() :
        s === 'reward' ? this.rewardHtml() :
        s === 'shop' ? this.shopHtml() :
        s === 'rest' ? this.restHtml() :
        s === 'event' ? this.eventHtml() :
        s === 'treasure' ? this.treasureHtml() :
        this.endingHtml();
    }
    this.bindStage();
    this.renderOverlay();
    this.processEvents();
  }

  renderTopbar() {
    const r = this.run;
    const node = r.nodeId ? r.map.byId[r.nodeId] : null;
    const floor = node ? node.floor + 1 : 0;
    const relics = r.relics.map((id) => {
      const rel = RELIC_BY_ID[id];
      return `<span class="relic-chip" title="${esc(rel.name)} — ${esc(rel.text)}">${iconSvg(rel.icon, 19)}</span>`;
    }).join('');
    const potions = r.potions.map((id, i) => {
      const p = POTION_BY_ID[id];
      const usable = this.screen === 'game' && r.screen === 'combat';
      return `<button class="potion-chip" data-potion="${i}" ${usable ? '' : 'disabled'}
        title="${esc(p.name)} — ${esc(p.text)}${usable ? ' (click to use)' : ''}">${iconSvg(p.icon, 19)}</button>`;
    }).join('');
    this.els.topbar.innerHTML = `
      <span class="brand">THE <b>INKBOUND</b> ARCHIVE</span>
      <span class="tb-stat" title="Health">${ic('heart', 18)}${hpBar(r.hp, r.maxHp)}</span>
      <span class="tb-stat" title="Gold">${ic('coin', 18)}<b data-gold>${r.gold}</b></span>
      <span class="tb-stat" title="Act and floor">${ic('shelf', 18)}Act ${r.act}${floor ? ` · Floor ${floor}/11` : ''}</span>
      <span class="tb-relics">${relics}</span>
      <span class="tb-relics">${potions}</span>
      <span class="tb-spacer"></span>
      <button class="tb-btn" data-action="deck" title="View your deck (D)">${ic('index', 16)} Deck ${r.deck.length}</button>
      <button class="tb-btn" data-action="help" title="Help (H)">? Help</button>
      <button class="tb-btn" data-action="mute" title="Mute (M)">${isMuted() ? '♪̸ Muted' : '♪ Sound'}</button>
      <button class="tb-btn" data-action="restart" title="Restart run (R)">↻ Restart</button>`;
    this.els.topbar.querySelectorAll('[data-action]').forEach((b) =>
      b.addEventListener('click', () => this.topAction(b.dataset.action)));
    this.els.topbar.querySelectorAll('[data-potion]').forEach((b) =>
      b.addEventListener('click', () => this.drinkPotion(Number(b.dataset.potion))));
  }

  topAction(action) {
    if (action === 'deck') { this.overlay = 'deck'; sfx.select(); }
    if (action === 'help') { this.overlay = 'help'; sfx.select(); }
    if (action === 'mute') { setMuted(!isMuted()); }
    if (action === 'restart') { this.restart(); return; }
    this.render();
  }

  titleHtml() {
    const fan = ['storm-of-pages', 'acid-ink', 'wren-resolve', 'thorn-binding', 'final-chapter']
      .map((id, i) => cardHtml(makeCard(id), {
        style: `transform: rotate(${(i - 2) * 7}deg) translateY(${Math.abs(i - 2) * 9}px); z-index:${i}`,
      })).join('');
    return `<section class="screen">
      <div class="shelves"></div><div class="floor-glow"></div>
      <div class="title-layout">
        <div class="title-left">
          <h1 class="title">THE<br><em>INKBOUND</em><br>ARCHIVE</h1>
          <p class="subtitle">You are <b>Wren</b>, last archivist of a drowning library.
          Climb two acts of branching rooms, draft living pages into your deck,
          read every enemy's intent — and out-write the Ink before it unwrites you.</p>
          <div class="howto">
            <div>${ic('nib', 19)}<span>Play cards with <b>Energy</b>; attacks, Block, Poison, Burn &amp; powers combine.</span></div>
            <div>${ic('eye', 19)}<span>Enemies <b>telegraph intents</b> — plan around the hit you can see.</span></div>
            <div>${ic('shelf', 19)}<span>Choose your route: elites, shops, rests, events, treasure, bosses.</span></div>
            <div>${ic('crown', 19)}<span>Draft 1 of 3 after fights. Upgrade, remove, collect relics &amp; potions.</span></div>
          </div>
          <div class="title-actions">
            <button class="big-btn" data-action="begin">Begin the climb ▸</button>
            <button class="ghost-btn" data-action="help">How to play</button>
            <span class="seed-note">Seed ${this.baseSeed} · keys <kbd>1–9</kbd> cards · <kbd>E</kbd> end turn · <kbd>M</kbd> mute</span>
          </div>
        </div>
        <div class="title-right">
          ${this.miniMapHtml()}
          <div class="title-wren">${wrenSvg(168)}</div>
        </div>
      </div>
      <div class="title-fan">${fan}</div>
    </section>`;
  }

  miniMapHtml() {
    const map = this.run.map;
    const pos = (n) => [8 + n.x * 84, 94 - n.floor * 8.6];
    let edges = '';
    for (const n of map.floors.flat()) {
      for (const nextId of n.next) {
        const m = map.byId[nextId];
        const [x1, y1] = pos(n); const [x2, y2] = pos(m);
        edges += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#55649f" stroke-width=".7" stroke-dasharray="1.6 1.4"/>`;
      }
    }
    const nodes = map.floors.flat().map((n) => {
      const [x, y] = pos(n);
      const fill = n.type === 'boss' ? '#e2603c' : n.floor === 0 ? '#e8b34b' : '#3a4880';
      const r = n.type === 'boss' ? 4.6 : 2.7;
      return `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="#141a30" stroke-width=".8"/>`;
    }).join('');
    return `<div style="width:330px;background:rgba(19,26,56,.82);border:2px solid #4a5a9e;border-radius:16px;padding:10px 12px 4px;z-index:2">
      <div style="text-align:center;font-size:13px;letter-spacing:.2em;color:#aeb9dd">ACT I · THE FLOODED STACKS — CHOOSE YOUR ROUTE</div>
      <svg viewBox="0 0 100 100" style="width:100%;height:252px">${edges}${nodes}</svg>
    </div>`;
  }

  mapHtml() {
    const r = this.run;
    const reach = reachableNodes(r.map, r.nodeId);
    const reachIds = new Set(reach.map((n) => n.id));
    const pos = (n) => [n.x * 100, 93 - n.floor * 8.7];
    let edges = '';
    for (const n of r.map.floors.flat()) {
      for (const nextId of n.next) {
        const m = r.map.byId[nextId];
        const [x1, y1] = pos(n); const [x2, y2] = pos(m);
        const hot = reachIds.has(nextId) && (r.nodeId === n.id || !r.nodeId);
        edges += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"
          stroke="${hot ? '#e8b34b' : '#46538c'}" stroke-width="${hot ? 0.55 : 0.32}"
          stroke-dasharray="1.7 1.3" opacity="${hot ? 1 : 0.75}"/>`;
      }
    }
    const nodes = r.map.floors.flat().map((n) => {
      const [x, y] = pos(n);
      const meta = NODE_META[n.type];
      const cls = ['map-node', n.type];
      if (reachIds.has(n.id)) cls.push('reachable');
      if (n.visited) cls.push('visited');
      if (r.nodeId === n.id) cls.push('current');
      const keyIdx = reach.indexOf(n);
      return `<button class="${cls.join(' ')}" style="left:${x}%;top:${y}%"
          data-node="${n.id}" ${reachIds.has(n.id) ? '' : 'disabled'}
          title="${meta.label} — ${meta.blurb}" aria-label="${meta.label}, floor ${n.floor + 1}">
        ${iconSvg(meta.icon, n.type === 'boss' ? 40 : 30)}
        <span class="nlabel">${meta.label}${keyIdx >= 0 ? ` [${keyIdx + 1}]` : ''}</span>
      </button>`;
    }).join('');
    const actName = r.act === 1 ? 'Act I · The Flooded Stacks' : 'Act II · The Burning Catalogue';
    const legend = Object.entries(NODE_META).map(([, m]) =>
      `<div>${ic(m.icon, 17)}<span>${m.label}</span></div>`).join('');
    return `<section class="screen">
      <div class="shelves"></div><div class="floor-glow"></div>
      <div class="map-head"><h2>${actName}</h2>
        <p>${r.nodeId ? 'The Ink stirs above you. Choose the next room.' : 'Choose your first room — every route ends at the boss.'}
        Deck ${r.deck.length} cards · ${r.relics.length} relics · HP ${r.hp}/${r.maxHp}</p></div>
      <div class="map-wrap">
        <svg class="edges" viewBox="0 0 100 100" preserveAspectRatio="none">${edges}</svg>
        ${nodes}
      </div>
      <div class="map-legend">${legend}</div>
    </section>`;
  }

  combatHtml() {
    const r = this.run;
    const c = r.combat;
    const alive = c.enemies.filter((e) => !e.dead);
    const targeting = this.selected != null;
    const enemyPos = alive.length >= 3 ? [52, 71, 89] : alive.length === 2 ? [60, 84] : [72];
    let ai = 0;
    const enemies = c.enemies.map((e, i) => {
      if (e.dead) return '';
      const left = enemyPos[ai++] ?? 72;
      const def = ENEMY_BY_ID[e.defId];
      const size = def.boss ? 224 : def.elite ? 198 : alive.length > 1 ? 162 : 184;
      const intent = e.intent;
      const intentIcon = intent.kind === 'attack' || intent.kind === 'attackDebuff' ? 'sword'
        : intent.kind === 'block' ? 'shield' : intent.kind === 'buff' ? 'buff'
        : intent.kind === 'curse' ? 'curse' : 'debuff';
      return `<div class="fighter enemy ${targeting ? 'targetable' : ''}" data-fighter="${i}"
          style="left:${left}%;transform:translateX(-50%)" role="button"
          aria-label="${esc(e.name)}, ${e.hp} HP, intent ${esc(intentText(intent))}">
        <div class="intent">${ic(intentIcon, 21)}<span>${esc(intentText(intent))}</span><small>${esc(intent.label)}</small></div>
        <div class="art">${creatureSvg(e.art, size)}</div>
        <div class="fname">${esc(e.name)}${e.phase === 2 ? ' · ENRAGED' : ''}</div>
        <div class="fhp">${hpBar(e.hp, e.maxHp)}</div>
        ${e.block ? `<span class="block-chip">${iconSvg('shield', 15)} ${e.block}</span>` : ''}
        <div class="status-row">${statusChips(e.status)}</div>
      </div>`;
    }).join('');
    const incoming = incomingDamage(r);
    const hand = c.hand.map((inst, i) => {
      const n = c.hand.length;
      const rot = (i - (n - 1) / 2) * 3.6;
      const lift = Math.abs(i - (n - 1) / 2) * 4;
      return cardHtml(inst, {
        playable: canPlay(r, inst), dim: !canPlay(r, inst),
        selected: this.selected === i, key: i + 1 <= 9 ? i + 1 : null,
        style: `transform: rotate(${rot}deg) translateY(${lift}px); z-index:${10 + i}`,
        data: `data-hand="${i}"`,
      });
    }).join('');
    return `<section class="screen">
      <div class="shelves"></div><div class="floor-glow"></div>
      ${targeting ? '<div class="target-hint">Choose a target — click an enemy (Esc to cancel)</div>' : ''}
      <div class="combat-arena">
        <div class="fighter" data-fighter="player" style="left:6%">
          <div class="art">${wrenSvg(184)}</div>
          <div class="fname">Wren, Archivist</div>
          <div class="fhp">${hpBar(r.hp, r.maxHp)}</div>
          ${c.pBlock ? `<span class="block-chip">${iconSvg('shield', 15)} ${c.pBlock} Block</span>` : ''}
          <div class="status-row">${statusChips(c.pStatus)}</div>
        </div>
        ${enemies}
        <div class="incoming-note">Incoming <b>${incoming}</b> damage · Turn ${c.turn}</div>
        <button class="end-turn" data-action="end-turn">End Turn ▸ <small>(E)</small></button>
      </div>
      <div class="combat-hud">
        <div class="energy-orb"><div><b data-energy>${c.energy}/${c.maxEnergy}</b><span>Energy</span></div></div>
        <button class="pile draw-pile" data-pile="draw">${ic('index', 24)}<b>${c.drawPile.length}</b><span>Draw</span></button>
        <div class="hand">${hand}</div>
        <button class="pile discard-pile" data-pile="discard">${ic('page', 24)}<b>${c.discard.length}</b><span>Discard</span></button>
        <button class="pile exhaust-pile" data-pile="exhaust">${ic('flame', 20)}<b>${c.exhaustPile.length}</b><span>Exhaust</span></button>
      </div>
    </section>`;
  }

  rewardHtml() {
    const r = this.run;
    const rw = r.reward;
    if (rw.bossRelics) {
      const choices = rw.bossRelics.map((id) => {
        const rel = RELIC_BY_ID[id];
        return `<button class="choice-box" data-boss-relic="${id}">
          ${ic(rel.icon, 46)}<h3>${esc(rel.name)}</h3><p>${esc(rel.text)}</p>
          <span class="price">Boss relic</span></button>`;
      }).join('');
      return `<section class="screen"><div class="shelves"></div><div class="floor-glow"></div>
        <div class="panel-screen"><div class="panel">
          <h2>The Unwritten is unwritten!</h2>
          <p class="lede">Act I complete. You found <b>${rw.gold} gold</b> and heal 25% climbing to
          <b>Act II · The Burning Catalogue</b>. Choose a boss relic:</p>
          <div class="choice-row">${choices}</div>
        </div></div></section>`;
    }
    const cards = rw.cards.map((id) =>
      `<button class="choice-card" data-reward-card="${id}">${cardHtml(makeCard(id))}</button>`).join('');
    const extras = [
      rw.relicId ? `Relic: <b>${esc(RELIC_BY_ID[rw.relicId].name)}</b> — ${esc(RELIC_BY_ID[rw.relicId].text)}` : '',
      rw.potion ? `Potion: <b>${esc(POTION_BY_ID[rw.potion].name)}</b>` : '',
    ].filter(Boolean).join('<br>');
    return `<section class="screen"><div class="shelves"></div><div class="floor-glow"></div>
      <div class="panel-screen"><div class="panel">
        <h2>${rw.kind === 'elite' ? 'Elite defeated!' : 'Victory!'}</h2>
        <p class="lede">You found <b>${rw.gold} gold</b>.${extras ? `<br>${extras}` : ''}
        <br>Add a page to your deck (${r.deck.length} cards), or skip to keep it lean:</p>
        <div class="choice-row">${cards}</div>
        <div style="margin-top:20px"><button class="ghost-btn" data-action="skip-reward">Skip — take only the gold</button></div>
      </div></div></section>`;
  }

  shopHtml() {
    const r = this.run;
    const s = r.shop;
    if (this.shopRemoving) {
      const grid = r.deck.map((inst, i) =>
        `<button class="choice-card" data-remove-card="${i}">${cardHtml(inst)}</button>`).join('');
      return `<section class="screen"><div class="shelves"></div>
        <div class="panel-screen"><div class="panel">
          <h2>Remove a card — ${s.removePrice} gold</h2>
          <p class="lede">The merchant feeds it to a candle. Choose wisely; thinner decks draw their best pages more often.</p>
          <div class="deck-grid">${grid}</div>
          <button class="ghost-btn" data-action="cancel-remove">Cancel</button>
        </div></div></section>`;
    }
    const cards = s.cards.map((item, i) => `
      <button class="shop-item" data-buy="cards:${i}" ${item.sold || r.gold < item.price ? 'disabled' : ''}>
        ${cardHtml(makeCard(item.id))}
        <span class="price">${item.sold ? 'SOLD' : `${item.price} gold`}</span></button>`).join('');
    const relics = s.relics.map((item, i) => {
      const rel = RELIC_BY_ID[item.id];
      return `<button class="shop-item" data-buy="relics:${i}" ${item.sold || r.gold < item.price ? 'disabled' : ''}>
        <span class="shop-mini">${ic(rel.icon, 40)}<h4>${esc(rel.name)}</h4><p>${esc(rel.text)}</p></span>
        <span class="price">${item.sold ? 'SOLD' : `${item.price} gold`}</span></button>`;
    }).join('');
    const potions = s.potions.map((item, i) => {
      const p = POTION_BY_ID[item.id];
      return `<button class="shop-item" data-buy="potions:${i}" ${item.sold || r.gold < item.price || r.potions.length >= 3 ? 'disabled' : ''}>
        <span class="shop-mini">${ic(p.icon, 40)}<h4>${esc(p.name)}</h4><p>${esc(p.text)}</p></span>
        <span class="price">${item.sold ? 'SOLD' : `${item.price} gold`}</span></button>`;
    }).join('');
    return `<section class="screen"><div class="shelves"></div><div class="floor-glow"></div>
      <div class="panel-screen" style="justify-content:flex-start;padding-top:16px"><div class="panel">
        <h2>The Ink Merchant</h2>
        <p class="lede">“Pages for the climb, archivist. You carry <b>${r.gold} gold</b>.”</p>
        <div class="shop-grid">
          <div class="shop-section-label">Cards</div>${cards}
          <div class="shop-section-label">Relics &amp; potions</div>${relics}${potions}
        </div>
        <div style="margin-top:18px;display:flex;gap:14px;justify-content:center">
          <button class="ghost-btn" data-action="remove-card" ${s.removed || r.gold < s.removePrice ? 'disabled' : ''}>
            Remove a card — ${s.removed ? 'done' : `${s.removePrice} gold`}</button>
          <button class="big-btn" data-action="leave">Leave the shop ▸</button>
        </div>
      </div></div></section>`;
  }

  restHtml() {
    const r = this.run;
    if (this.restUpgrading) {
      const grid = r.deck.map((inst, i) => inst.up
        ? `<div style="opacity:.45">${cardHtml(inst)}</div>`
        : `<button class="choice-card" data-upgrade-card="${i}">${cardHtml(inst)}</button>`).join('');
      return `<section class="screen"><div class="shelves"></div>
        <div class="panel-screen"><div class="panel">
          <h2>Upgrade a card</h2>
          <p class="lede">By lantern-light, you rewrite one page stronger (it gains a +).</p>
          <div class="deck-grid">${grid}</div>
          <button class="ghost-btn" data-action="cancel-upgrade">Cancel</button>
        </div></div></section>`;
    }
    const healAmt = Math.round(r.maxHp * 0.3);
    return `<section class="screen"><div class="shelves"></div><div class="floor-glow"></div>
      <div class="panel-screen"><div class="panel">
        <h2>A Reading Nook</h2>
        <p class="lede">A dry corner, a lit candle, a chair that remembers readers.
        HP ${r.hp}/${r.maxHp}. Rest, or improve your deck?</p>
        <div class="choice-row">
          <button class="choice-box" data-action="rest-heal">${ic('candle', 46)}
            <h3>Rest</h3><p>Heal ${healAmt} HP (30% of max).</p></button>
          <button class="choice-box" data-action="rest-upgrade">${ic('quill', 46)}
            <h3>Rewrite</h3><p>Upgrade a card in your deck permanently.</p></button>
        </div>
      </div></div></section>`;
  }

  eventHtml() {
    const ev = this.run.event;
    if (ev.done) {
      return `<section class="screen"><div class="shelves"></div><div class="floor-glow"></div>
        <div class="panel-screen"><div class="panel">
          <h2>${esc(ev.title)}</h2>
          <p class="lede">${esc(ev.result)}</p>
          <div style="margin-top:22px"><button class="big-btn" data-action="leave">Climb on ▸</button></div>
        </div></div></section>`;
    }
    const choices = ev.choices.map((ch, i) => `
      <button class="choice-box" data-event-choice="${i}">
        ${ic('spiral', 38)}<h3>${esc(ch.label)}</h3><p>${esc(ch.detail)}</p></button>`).join('');
    return `<section class="screen"><div class="shelves"></div><div class="floor-glow"></div>
      <div class="panel-screen"><div class="panel">
        <h2>${esc(ev.title)}</h2>
        <p class="lede">${esc(ev.text)}</p>
        <div class="choice-row">${choices}</div>
      </div></div></section>`;
  }

  treasureHtml() {
    const t = this.run.treasure;
    const rel = t.relicId ? RELIC_BY_ID[t.relicId] : null;
    return `<section class="screen"><div class="shelves"></div><div class="floor-glow"></div>
      <div class="panel-screen"><div class="panel">
        <h2>A Sealed Vault</h2>
        <p class="lede">The lock sighs open. Inside: <b>${t.gold} gold</b>${rel ? ' and a relic.' : '.'}</p>
        ${rel ? `<div class="choice-row"><div class="choice-box">${ic(rel.icon, 52)}
          <h3>${esc(rel.name)}</h3><p>${esc(rel.text)}</p></div></div>` : ''}
        <div style="margin-top:22px"><button class="big-btn" data-action="leave">Take it and climb ▸</button></div>
      </div></div></section>`;
  }

  endingHtml() {
    const r = this.run;
    const won = r.won;
    const stats = [
      [r.stats.floors, 'Floors climbed'], [r.stats.kills, 'Enemies defeated'],
      [r.stats.elites, 'Elites slain'], [r.deck.length, 'Cards in deck'],
      [r.relics.length, 'Relics'], [runScore(r), 'Score'],
    ].map(([v, label]) => `<div class="stat-box"><b>${v}</b><span>${label}</span></div>`).join('');
    return `<section class="screen"><div class="shelves"></div><div class="floor-glow"></div>
      <div class="panel-screen"><div class="panel">
        <div style="display:flex;justify-content:center">${won ? wrenSvg(150) : creatureSvg('mother', 150)}</div>
        <h2>${won ? 'The Archive is saved!' : 'The Ink takes you…'}</h2>
        <p class="lede">${won
          ? 'The Mother of Ink dissolves into a thousand harmless footnotes. Dawn light reaches the stacks. Wren closes the catalogue — and writes her own name on the last page.'
          : `On floor ${r.stats.floors} of 22, your story ends mid-sentence. But every run teaches the Archive a new draft. Seed ${r.seed}.`}</p>
        <div class="stats-row">${stats}</div>
        <div style="margin-top:24px;display:flex;gap:14px;justify-content:center">
          <button class="big-btn" data-action="again">New run ▸</button>
          <button class="ghost-btn" data-action="title">Title screen</button>
        </div>
      </div></div></section>`;
  }

  renderOverlay() {
    const el = this.els.overlay;
    if (!this.overlay) { el.hidden = true; el.innerHTML = ''; return; }
    el.hidden = false;
    let body = '';
    if (this.overlay === 'help') {
      body = `<h2>How to play</h2>
        <div class="help-grid">
          <div><b>Goal.</b> Climb 2 acts × 11 floors and defeat the Mother of Ink. Death ends the run; the seed decides the map, drafts and intents.</div>
          <div><b>Combat.</b> Each turn: draw 5, gain 3 Energy. Cards cost Energy. Block absorbs damage and fades next turn.</div>
          <div><b>Intents.</b> The bubble over each enemy is honest: Attack (damage), Block, Buff, Debuff, Curse. Plan around it.</div>
          <div><b>Statuses.</b> Poison/Burn tick each turn. Vulnerable +50% damage taken. Weak −25% dealt. Strength/Dexterity empower attacks/Block. Thorns reflect, Regen heals, Plated gives Block every turn.</div>
          <div><b>Deckbuilding.</b> Draft 1 of 3 after fights (or skip). Upgrade at rests, remove at shops, chase relics from elites and vaults. Thin, focused decks win.</div>
          <div><b>Keys.</b> <kbd>1–9</kbd> play/select card · <kbd>E</kbd>/<kbd>Enter</kbd>/<kbd>Space</kbd> end turn · <kbd>D</kbd> deck · <kbd>H</kbd> help · <kbd>M</kbd> mute · <kbd>R</kbd> restart · <kbd>Esc</kbd> close.</div>
        </div>`;
    } else if (this.overlay === 'deck') {
      const sorted = this.run.deck.slice().sort((a, b) =>
        CARD_BY_ID[a.id].cost - CARD_BY_ID[b.id].cost || a.id.localeCompare(b.id));
      body = `<h2>Your deck — ${sorted.length} cards</h2>
        <div class="pile-list">${sorted.map((inst) => cardHtml(inst)).join('')}</div>`;
    } else if (this.overlay.startsWith('pile:')) {
      const which = this.overlay.slice(5);
      const c = this.run.combat;
      const pile = which === 'draw' ? c.drawPile : which === 'discard' ? c.discard : c.exhaustPile;
      const label = which === 'draw' ? 'Draw pile (order hidden)' : which === 'discard' ? 'Discard pile' : 'Exhausted cards';
      const shown = which === 'draw'
        ? pile.slice().sort((a, b) => a.id.localeCompare(b.id)) : pile;
      body = `<h2>${label} — ${pile.length}</h2>
        <div class="pile-list">${shown.map((inst) => cardHtml(inst)).join('') || '<p class="lede">Empty.</p>'}</div>`;
    }
    el.innerHTML = `<div class="overlay-panel">${body}
      <button class="big-btn" data-action="close-overlay">Close (Esc)</button></div>`;
    el.querySelector('[data-action="close-overlay"]').addEventListener('click', () => {
      this.overlay = null; this.render();
    });
    el.addEventListener('click', (e) => {
      if (e.target === el) { this.overlay = null; this.render(); }
    });
  }

  // ---------------------------------------------------------------- events
  processEvents() {
    const events = this.run.events.splice(0);
    for (const ev of events) {
      if (ev.kind === 'banner') this.showBanner(ev.text);
      if (ev.kind === 'card') sfx.card();
      if (ev.kind === 'potion') sfx.potion();
      if (ev.kind === 'death') sfx.death();
      if (ev.kind === 'damage') {
        if (ev.target === 'player') { if (ev.hpLoss > 0) sfx.hurt(); else sfx.block(); }
        else if (ev.amount >= 14) sfx.bigHit(); else sfx.hit();
        this.floater(ev.target, ev.hpLoss > 0 ? `-${ev.hpLoss}` : 'Blocked',
          ev.hpLoss > 0 ? '' : 'block');
        this.shake(ev.target);
      }
      if (ev.kind === 'heal' && ev.amount > 0) { sfx.heal(); this.floater(ev.target, `+${ev.amount}`, 'heal'); }
      if (ev.kind === 'block') { sfx.block(); this.floater(ev.target, `+${ev.amount} Block`, 'block'); }
      if (ev.kind === 'status') {
        if (ev.status === 'poison') sfx.poison();
        if (ev.status === 'burn') sfx.burn();
        this.floater(ev.target, `${STATUS_META[ev.status]?.[0] || ev.status} ${ev.amount}`, 'status');
      }
    }
    if (this.run.screen === 'victory') sfx.fanfare();
    if (this.run.screen === 'gameover') sfx.defeat();
  }

  fighterEl(target) {
    return this.els.stage.querySelector(`[data-fighter="${target}"]`);
  }

  floater(target, text, cls) {
    const el = this.fighterEl(target);
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const div = document.createElement('div');
    div.className = `floater ${cls}`;
    div.textContent = text;
    div.style.left = `${rect.left + rect.width / 2 + (Math.random() * 44 - 22)}px`;
    div.style.top = `${rect.top + 46}px`;
    this.els.floaters.appendChild(div);
    setTimeout(() => div.remove(), 1100);
  }

  shake(target) {
    const el = this.fighterEl(target);
    if (!el) return;
    el.classList.remove('shake');
    void el.offsetWidth;
    el.classList.add('shake');
  }

  showBanner(text) {
    const b = this.els.banner;
    b.textContent = text;
    b.classList.remove('show');
    void b.offsetWidth;
    b.classList.add('show');
  }

  // ---------------------------------------------------------------- actions
  bindStage() {
    const stage = this.els.stage;
    stage.querySelectorAll('[data-action]').forEach((b) =>
      b.addEventListener('click', () => this.stageAction(b.dataset.action)));
    stage.querySelectorAll('[data-node]').forEach((b) =>
      b.addEventListener('click', () => this.chooseNode(b.dataset.node)));
    stage.querySelectorAll('[data-hand]').forEach((el) =>
      el.addEventListener('click', () => this.clickHand(Number(el.dataset.hand))));
    stage.querySelectorAll('.enemy').forEach((el) =>
      el.addEventListener('click', () => this.clickEnemy(Number(el.dataset.fighter))));
    stage.querySelectorAll('[data-pile]').forEach((b) =>
      b.addEventListener('click', () => { this.overlay = `pile:${b.dataset.pile}`; sfx.select(); this.render(); }));
    stage.querySelectorAll('[data-reward-card]').forEach((b) =>
      b.addEventListener('click', () => {
        claimRewardCard(this.run, b.dataset.rewardCard);
        sfx.coin(); this.announce('Card added to your deck.'); this.render();
      }));
    stage.querySelectorAll('[data-boss-relic]').forEach((b) =>
      b.addEventListener('click', () => {
        claimBossRelic(this.run, b.dataset.bossRelic);
        sfx.fanfare(); this.announce('Act II begins.'); this.render();
      }));
    stage.querySelectorAll('[data-buy]').forEach((b) =>
      b.addEventListener('click', () => {
        const [section, idx] = b.dataset.buy.split(':');
        if (buyShopItem(this.run, section, Number(idx))) sfx.coin();
        this.render();
      }));
    stage.querySelectorAll('[data-remove-card]').forEach((b) =>
      b.addEventListener('click', () => {
        if (removeCardAtShop(this.run, Number(b.dataset.removeCard))) sfx.burn();
        this.shopRemoving = false; this.render();
      }));
    stage.querySelectorAll('[data-upgrade-card]').forEach((b) =>
      b.addEventListener('click', () => {
        if (restUpgrade(this.run, Number(b.dataset.upgradeCard))) sfx.heal();
        this.restUpgrading = false; this.render();
      }));
    stage.querySelectorAll('[data-event-choice]').forEach((b) =>
      b.addEventListener('click', () => {
        if (chooseEvent(this.run, Number(b.dataset.eventChoice))) sfx.select();
        this.render();
      }));
  }

  stageAction(action) {
    const r = this.run;
    if (action === 'begin') { this.startRun(); this.announce('Choose your first room.'); return; }
    if (action === 'help') { this.overlay = 'help'; }
    if (action === 'end-turn') { this.doEndTurn(); return; }
    if (action === 'skip-reward') { claimRewardCard(r, null); sfx.coin(); }
    if (action === 'leave') { leaveNode(r); sfx.select(); }
    if (action === 'remove-card') { this.shopRemoving = true; }
    if (action === 'cancel-remove') { this.shopRemoving = false; }
    if (action === 'rest-heal') { const h = restHeal(r); sfx.heal(); this.announce(`Healed ${h} HP.`); }
    if (action === 'rest-upgrade') { this.restUpgrading = true; }
    if (action === 'cancel-upgrade') { this.restUpgrading = false; }
    if (action === 'again') { this.restart(); return; }
    if (action === 'title') {
      this.runCount++;
      this.run = newRun(this.baseSeed + this.runCount * 1013904223);
      this.screen = 'title';
    }
    this.render();
  }

  chooseNode(nodeId) {
    const node = this.run.map.byId[nodeId];
    if (!node) return;
    const reach = reachableNodes(this.run.map, this.run.nodeId);
    if (!reach.some((n) => n.id === nodeId)) return;
    this.selected = null;
    enterNode(this.run, node);
    sfx.select();
    const meta = NODE_META[node.type];
    this.announce(`${meta.label}. ${meta.blurb}`);
    this.render();
  }

  clickHand(idx) {
    const r = this.run;
    const inst = r.combat.hand[idx];
    if (!inst || !canPlay(r, inst)) { sfx.select(); return; }
    const alive = r.combat.enemies.filter((e) => !e.dead);
    if (needsTarget(inst) && alive.length > 1) {
      this.selected = this.selected === idx ? null : idx;
      sfx.select();
      this.render();
      return;
    }
    this.selected = null;
    if (playCard(r, idx)) this.afterCombatAction();
  }

  clickEnemy(idx) {
    if (this.selected == null) return;
    const handIdx = this.selected;
    this.selected = null;
    if (playCard(this.run, handIdx, idx)) this.afterCombatAction();
    else this.render();
  }

  drinkPotion(idx) {
    if (usePotion(this.run, idx)) this.afterCombatAction();
  }

  doEndTurn() {
    this.selected = null;
    endTurn(this.run);
    sfx.turn();
    this.afterCombatAction();
  }

  afterCombatAction() {
    const r = this.run;
    if (r.screen === 'reward') sfx.coin();
    this.render();
  }

  bindKeys() {
    window.addEventListener('keydown', (e) => {
      const key = e.key.toLowerCase();
      if (key === 'm') { setMuted(!isMuted()); this.render(); return; }
      if (key === 'r') { this.restart(); return; }
      if (key === 'escape') {
        if (this.overlay) this.overlay = null;
        else if (this.selected != null) this.selected = null;
        else if (this.shopRemoving) this.shopRemoving = false;
        else if (this.restUpgrading) this.restUpgrading = false;
        else this.overlay = 'help';
        this.render();
        return;
      }
      if (this.overlay) return;
      if (key === 'h') { this.overlay = 'help'; this.render(); return; }
      if (key === 'd') { this.overlay = 'deck'; this.render(); return; }
      if (this.screen === 'title') {
        if (key === 'enter' || key === ' ') { e.preventDefault(); this.startRun(); }
        return;
      }
      const r = this.run;
      if (r.screen === 'combat') {
        if (key >= '1' && key <= '9') {
          const idx = Number(key) - 1;
          if (idx < r.combat.hand.length) this.clickHand(idx);
        } else if (key === 'e' || key === 'enter' || key === ' ') {
          e.preventDefault();
          this.doEndTurn();
        }
      } else if (r.screen === 'map' && key >= '1' && key <= '4') {
        const reach = reachableNodes(r.map, r.nodeId);
        const node = reach[Number(key) - 1];
        if (node) this.chooseNode(node.id);
      } else if ((r.screen === 'gameover' || r.screen === 'victory') &&
          (key === 'enter' || key === ' ')) {
        e.preventDefault();
        this.restart();
      }
    });
  }

  // ------------------------------------------------- deterministic shots
  // Screenshot states are real engine states, arranged: a mid-run deck,
  // relics, statuses and intents exactly as play produces them.
  setupShot(name) {
    const r = this.run;
    const stockDeck = (ids) => { for (const id of ids) r.deck.push(makeCard(id)); };
    if (name === 'start') {
      this.screen = 'title';
    } else if (name === 'play') {
      this.screen = 'game';
      stockDeck(['acid-ink', 'storm-of-pages', 'thorn-binding', 'quick-sketch', 'blotting-sand', 'splinter-quill']);
      addRelic(r, 'wax-seal'); addRelic(r, 'echo-bell');
      r.gold = 164; r.hp = 57;
      const elite = r.map.floors.flat().find((n) => n.type === 'elite') || r.map.floors[3][0];
      r.nodeId = null;
      enterNode(r, elite.type === 'elite' ? elite : { ...elite, type: 'elite' });
      const c = r.combat;
      c.hand = ['storm-of-pages', 'acid-ink', 'margin-guard', 'splinter-quill', 'thorn-binding']
        .map((id) => makeCard(id));
      c.energy = 2; c.pBlock = 9; c.turn = 3;
      c.pStatus = { str: 1, thorns: 3 };
      const e = c.enemies[0];
      e.hp = Math.round(e.maxHp * 0.68);
      e.status = { poison: 6, vuln: 2 };
      const atk = ENEMY_BY_ID[e.defId].moves.find((m) => m.kind === 'attack');
      e.intent = { ...atk, dmg: atk.dmg + (e.dmgBonus || 0) };
      r.events.length = 0;
    } else if (name === 'deep') {
      this.screen = 'game';
      stockDeck(['wildfire-script', 'riposte', 'iron-posture', 'gilded-verse', 'second-draft', 'binding-chains', 'heavy-tome']);
      addRelic(r, 'lucky-quill'); addRelic(r, 'coin-purse'); addRelic(r, 'brass-bookmark');
      r.gold = 286; r.hp = 61;
      r.potions = ['fire-flask'];
      const shop = r.map.floors.flat().find((n) => n.type === 'shop') || r.map.floors[4][0];
      enterNode(r, shop.type === 'shop' ? shop : { ...shop, type: 'shop' });
      r.events.length = 0;
    } else if (name === 'end') {
      this.screen = 'game';
      r.act = 2;
      stockDeck(['final-chapter', 'storm-of-pages', 'aegis-of-stacks', 'living-footnote',
        'thousand-cuts', 'grand-index', 'verdict-of-ink', 'ember-rain', 'riposte', 'acid-ink']);
      addRelic(r, 'storm-lantern'); addRelic(r, 'wax-seal');
      addRelic(r, 'echo-bell'); addRelic(r, 'phoenix-page');
      r.gold = 142; r.hp = 66; r.maxHp = 86;
      r.potions = ['healing-draught', 'fire-flask'];
      // Jump to the Act II boss room on a fresh Act II map.
      r.map = generateMap(r.rng, 2);
      enterNode(r, r.map.floors[10][0]);
      const c = r.combat;
      c.hand = ['final-chapter', 'aegis-of-stacks', 'thousand-cuts', 'grand-index', 'storm-of-pages']
        .map((id) => makeCard(id));
      c.energy = 3; c.maxEnergy = 4; c.pBlock = 12; c.turn = 6;
      c.pStatus = { str: 2, dex: 1, plated: 2 };
      const e = c.enemies[0];
      e.hp = Math.round(e.maxHp * 0.44);
      e.phase = 2;
      e.status = { poison: 9, burn: 4, vuln: 1 };
      e.intent = { kind: 'attack', dmg: 24, label: 'The Final Flood' };
      r.events.length = 0;
    }
    this.render();
  }
}

export { hasRelic };
