// combat.js — LevelUp RPG combat system
// Exposes window.COMBAT. Called from index.html after task completion.
// Self-contained, no deps. Stats derive from player level + goal category.

(function () {
  'use strict';

  const BOSSES = [
    {
      id: 'procrastinator',
      name: 'The Procrastinator',
      sprite: 'sprites/boss1.svg',
      emoji: '🌫️',
      accent: '#84cc16',
      hp: 100,
      atk: 8,
      intro: 'A creeping fog of "later" and "tomorrow." Wields the Scroll of Infinite Tabs.',
      victory: 'The fog lifts. You see your day for what it is — yours to spend.',
      threshold: 0
    },
    {
      id: 'doubt_dragon',
      name: 'The Doubt Dragon',
      sprite: 'sprites/boss2.svg',
      emoji: '🐉',
      accent: '#a855f7',
      hp: 200,
      atk: 12,
      intro: "It whispers every reason you can't. Its scales are forged from other people's opinions.",
      victory: 'Its voice fades. Yours is louder now.',
      threshold: 1
    },
    {
      id: 'final_form',
      name: 'The Final Form',
      sprite: 'sprites/boss3.svg',
      emoji: '💀',
      accent: '#dc2626',
      hp: 400,
      atk: 20,
      intro: 'The version of you that gave up. The one you came here to beat.',
      victory: 'The mirror cracks. You are not who you were.',
      threshold: 2
    }
  ];

  const PLAYER_EMOJI_BY_CATEGORY = {
    fitness:  '💪',
    study:    '📚',
    money:    '💰',
    build:    '⚒️',
    creative: '🎨',
    social:   '🗣️',
    habits:   '🧘',
    general:  '🧝'
  };

  // Theme-swappable palettes per accent — player sprite retints via these
  const PLAYER_PALETTES = {
    indigo:  { c1:'#1e1b4b', c2:'#312e81', c3:'#3730a3', c4:'#4338ca', c5:'#6366f1', eye1:'#a78bfa', eye2:'#c4b5fd' },
    cyan:    { c1:'#0c4a6e', c2:'#075985', c3:'#0369a1', c4:'#0284c7', c5:'#0ea5e9', eye1:'#67e8f9', eye2:'#a5f3fc' },
    emerald: { c1:'#064e3b', c2:'#065f46', c3:'#047857', c4:'#059669', c5:'#10b981', eye1:'#6ee7b7', eye2:'#a7f3d0' },
    rose:    { c1:'#881337', c2:'#9f1239', c3:'#be123c', c4:'#e11d48', c5:'#f43f5e', eye1:'#fda4af', eye2:'#fecdd3' },
    amber:   { c1:'#78350f', c2:'#92400e', c3:'#b45309', c4:'#d97706', c5:'#f59e0b', eye1:'#fcd34d', eye2:'#fde68a' }
  };

  const PLAYER_SVG_TEMPLATE = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" shape-rendering="crispEdges" width="100%" height="100%" preserveAspectRatio="xMidYMid meet"><rect x="2" y="10" width="2" height="8" fill="__C1__"/><rect x="20" y="10" width="2" height="8" fill="__C1__"/><rect x="3" y="18" width="2" height="2" fill="__C1__"/><rect x="19" y="18" width="2" height="2" fill="__C1__"/><rect x="7" y="0" width="10" height="1" fill="__C1__"/><rect x="5" y="1" width="14" height="1" fill="__C1__"/><rect x="4" y="2" width="16" height="1" fill="__C1__"/><rect x="3" y="3" width="18" height="1" fill="__C1__"/><rect x="3" y="4" width="2" height="5" fill="__C1__"/><rect x="19" y="4" width="2" height="5" fill="__C1__"/><rect x="3" y="9" width="18" height="1" fill="__C1__"/><rect x="6" y="1" width="12" height="1" fill="__C2__"/><rect x="5" y="2" width="14" height="1" fill="__C2__"/><rect x="4" y="3" width="16" height="1" fill="__C3__"/><rect x="4" y="4" width="16" height="1" fill="__C3__"/><rect x="4" y="5" width="3" height="4" fill="__C3__"/><rect x="17" y="5" width="3" height="4" fill="__C3__"/><rect x="8" y="1" width="2" height="1" fill="__C4__"/><rect x="14" y="1" width="2" height="1" fill="__C4__"/><rect x="7" y="2" width="2" height="1" fill="__C5__"/><rect x="15" y="2" width="2" height="1" fill="__C5__"/><rect x="7" y="4" width="10" height="5" fill="#0a0a0a"/><rect x="6" y="5" width="12" height="3" fill="#0a0a0a"/><rect x="8" y="6" width="2" height="1" fill="__EYE1__"/><rect x="14" y="6" width="2" height="1" fill="__EYE1__"/><rect x="8" y="6" width="1" height="1" fill="__EYE2__"/><rect x="14" y="6" width="1" height="1" fill="__EYE2__"/><rect x="9" y="9" width="6" height="1" fill="#0a0a0a"/><rect x="4" y="10" width="16" height="1" fill="__C2__"/><rect x="3" y="11" width="18" height="1" fill="__C2__"/><rect x="5" y="12" width="14" height="1" fill="#78350f"/><rect x="4" y="13" width="16" height="1" fill="#78350f"/><rect x="4" y="14" width="16" height="1" fill="#92400e"/><rect x="4" y="15" width="16" height="1" fill="#78350f"/><rect x="5" y="16" width="14" height="1" fill="#78350f"/><rect x="8" y="12" width="1" height="4" fill="#451a03"/><rect x="15" y="12" width="1" height="4" fill="#451a03"/><rect x="11" y="13" width="2" height="1" fill="#fbbf24"/><rect x="10" y="14" width="4" height="1" fill="#fbbf24"/><rect x="11" y="14" width="2" height="1" fill="#fcd34d"/><rect x="11" y="15" width="2" height="1" fill="#f59e0b"/><rect x="4" y="16" width="16" height="1" fill="#1c1917"/><rect x="11" y="16" width="2" height="1" fill="#fbbf24"/><rect x="2" y="12" width="2" height="4" fill="__C2__"/><rect x="20" y="12" width="2" height="4" fill="__C2__"/><rect x="2" y="12" width="2" height="1" fill="__C1__"/><rect x="20" y="12" width="2" height="1" fill="__C1__"/><rect x="2" y="15" width="2" height="2" fill="#78350f"/><rect x="20" y="15" width="2" height="2" fill="#78350f"/><rect x="2" y="15" width="2" height="1" fill="#fbbf24"/><rect x="20" y="15" width="2" height="1" fill="#fbbf24"/><rect x="2" y="17" width="2" height="1" fill="#1c1917"/><rect x="20" y="17" width="2" height="1" fill="#1c1917"/><rect x="21" y="14" width="1" height="1" fill="#fbbf24"/><rect x="20" y="15" width="3" height="1" fill="#fbbf24"/><rect x="21" y="16" width="1" height="4" fill="#78350f"/><rect x="20" y="19" width="3" height="1" fill="#fbbf24"/><rect x="22" y="20" width="1" height="4" fill="#e5e7eb"/><rect x="21" y="20" width="1" height="4" fill="#94a3b8"/><rect x="5" y="17" width="14" height="1" fill="#1e293b"/><rect x="5" y="18" width="14" height="1" fill="#334155"/><rect x="6" y="19" width="12" height="1" fill="#1e293b"/><rect x="7" y="18" width="1" height="1" fill="#475569"/><rect x="10" y="18" width="1" height="1" fill="#475569"/><rect x="13" y="18" width="1" height="1" fill="#475569"/><rect x="16" y="18" width="1" height="1" fill="#475569"/><rect x="8" y="20" width="3" height="2" fill="#1c1917"/><rect x="13" y="20" width="3" height="2" fill="#1c1917"/><rect x="7" y="20" width="1" height="2" fill="#0a0a0a"/><rect x="11" y="20" width="2" height="2" fill="#0a0a0a"/><rect x="16" y="20" width="1" height="2" fill="#0a0a0a"/><rect x="7" y="22" width="4" height="2" fill="#451a03"/><rect x="13" y="22" width="4" height="2" fill="#451a03"/><rect x="7" y="22" width="4" height="1" fill="#78350f"/><rect x="13" y="22" width="4" height="1" fill="#78350f"/><rect x="7" y="23" width="1" height="1" fill="#0a0a0a"/><rect x="10" y="23" width="1" height="1" fill="#0a0a0a"/><rect x="13" y="23" width="1" height="1" fill="#0a0a0a"/><rect x="16" y="23" width="1" height="1" fill="#0a0a0a"/></svg>`;

  function playerSvg(accentKey) {
    const p = PLAYER_PALETTES[accentKey] || PLAYER_PALETTES.indigo;
    return PLAYER_SVG_TEMPLATE
      .replace(/__C1__/g, p.c1)
      .replace(/__C2__/g, p.c2)
      .replace(/__C3__/g, p.c3)
      .replace(/__C4__/g, p.c4)
      .replace(/__C5__/g, p.c5)
      .replace(/__EYE1__/g, p.eye1)
      .replace(/__EYE2__/g, p.eye2);
  }

  const GOAL_BONUSES = {
    fitness:  { maxHp: 15, atk: 2, def: 1, critChance: 0.00 },
    academic: { maxHp: 0,  atk: 3, def: 1, critChance: 0.02 },
    creative: { maxHp: 5,  atk: 2, def: 0, critChance: 0.05 },
    career:   { maxHp: 10, atk: 3, def: 2, critChance: 0.01 },
    habit:    { maxHp: 10, atk: 1, def: 3, critChance: 0.01 },
    skill:    { maxHp: 5,  atk: 3, def: 1, critChance: 0.03 },
    general:  { maxHp: 0,  atk: 0, def: 0, critChance: 0.00 }
  };

  function statsFromState(state) {
    const level = (state && state.level) || 1;
    const category = (state && state.category) || 'general';
    const b = GOAL_BONUSES[category] || GOAL_BONUSES.general;
    return {
      level,
      category,
      maxHp: 50 + 10 * level + b.maxHp,
      atk: 5 + 3 * level + b.atk,
      def: 2 + level + b.def,
      critChance: Math.min(0.35, 0.08 + 0.01 * level + b.critChance),
      critMult: 2.0
    };
  }

  function rand(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min; }
  function roll(chance) { return Math.random() < chance; }

  function bossForIndex(i) {
    return BOSSES[Math.min(Math.max(0, i), BOSSES.length - 1)];
  }

  function freshCombat(playerState, bossIndex) {
    const stats = statsFromState(playerState);
    const boss = bossForIndex(bossIndex);
    return {
      playerHp: stats.maxHp,
      playerMaxHp: stats.maxHp,
      playerStats: stats,
      bossIndex,
      boss: Object.assign({}, boss, { currentHp: boss.hp, maxHp: boss.hp }),
      potions: Infinity,
      blockCounterBuff: 0,
      // Boss state — matches player kit (Fight / Block / Potion, no Run)
      bossPotions: Infinity,
      bossBlocking: false,
      bossBlockCounterBuff: 0,
      log: [`A wild ${boss.name} appears!`, boss.intro],
      status: 'active'
    };
  }

  function bossTurn(cs) {
    if (cs.status !== 'active') return;
    const hpRatio = cs.boss.currentHp / cs.boss.maxHp;
    const r = Math.random();
    if (hpRatio < 0.35 && r < 0.7) {
      bossPotionAct(cs);
    } else if (hpRatio < 0.6 && r < 0.25) {
      bossPotionAct(cs);
    } else if (r < 0.25) {
      bossBlockAct(cs);
    } else {
      bossAttack(cs, 1.0);
    }
  }

  function bossPotionAct(cs) {
    const heal = Math.floor(cs.boss.maxHp * 0.35);
    cs.boss.currentHp = Math.min(cs.boss.maxHp, cs.boss.currentHp + heal);
    cs.log.push(`${cs.boss.name} drinks a dark potion. +${heal} HP.`);
  }

  function bossBlockAct(cs) {
    cs.bossBlocking = true;
    cs.bossBlockCounterBuff = (cs.bossBlockCounterBuff || 0) + 1;
    cs.log.push(`${cs.boss.name} raises its guard. Next strike nullified; counter +${50 * cs.bossBlockCounterBuff}%.`);
  }

  function bossAttack(cs, scale) {
    let raw = rand(Math.floor(cs.boss.atk * 0.7), cs.boss.atk + 1);
    raw = Math.max(1, raw - cs.playerStats.def);
    // Boss gets +50% per stacked block (parallel to player)
    if (cs.bossBlockCounterBuff > 0) {
      const mult = 1 + 0.5 * cs.bossBlockCounterBuff;
      raw = Math.floor(raw * mult);
      cs.log.push(`${cs.boss.name} counter-strikes from ${cs.bossBlockCounterBuff}× block (+${Math.round((mult - 1) * 100)}%)!`);
      cs.bossBlockCounterBuff = 0;
    }
    const dmg = Math.floor(raw * scale);
    if (scale === 0.0) {
      cs.log.push(`${cs.boss.name} strikes — you block it!`);
      return;
    }
    cs.playerHp = Math.max(0, cs.playerHp - dmg);
    cs.log.push(`${cs.boss.name} strikes for ${dmg}.`);
    if (cs.playerHp <= 0) { cs.status = 'defeat'; cs.log.push("You fall — but you'll rise again."); }
  }

  function actFight(cs) {
    if (cs.status !== 'active') return cs;
    const s = cs.playerStats;
    let dmg = rand(Math.floor(s.atk * 0.75), s.atk + 2);
    const crit = roll(s.critChance);
    if (crit) dmg = Math.floor(dmg * s.critMult);
    if (cs.blockCounterBuff > 0) {
      const mult = 1 + 0.5 * cs.blockCounterBuff;
      dmg = Math.floor(dmg * mult);
      cs.log.push(`Counter from ${cs.blockCounterBuff}× block (+${Math.round((mult - 1) * 100)}%)!`);
      cs.blockCounterBuff = 0;
    }
    // Boss blocks your strike — no damage dealt
    if (cs.bossBlocking) {
      cs.log.push(`${cs.boss.name} blocks your strike — no damage!`);
      cs.bossBlocking = false;
      bossTurn(cs);
      return cs;
    }
    cs.boss.currentHp = Math.max(0, cs.boss.currentHp - dmg);
    cs.log.push(crit ? `CRITICAL! You hit ${cs.boss.name} for ${dmg}.` : `You strike ${cs.boss.name} for ${dmg}.`);
    if (cs.boss.currentHp <= 0) { cs.status = 'victory'; cs.log.push(cs.boss.victory); return cs; }
    bossTurn(cs);
    return cs;
  }

  function actBlock(cs) {
    if (cs.status !== 'active') return cs;
    cs.blockCounterBuff += 1;
    cs.log.push(`You raise your guard. Full block — no damage. Counter now +${50 * cs.blockCounterBuff}%.`);
    bossAttack(cs, 0.0);  // boss swing nullified
    return cs;
  }

  function actPotion(cs) {
    if (cs.status !== 'active') return cs;
    const heal = Math.floor(cs.playerMaxHp * 0.4);
    cs.playerHp = Math.min(cs.playerMaxHp, cs.playerHp + heal);
    cs.log.push(`Potion! +${heal} HP.`);
    bossTurn(cs);
    return cs;
  }

  function actRun(cs) {
    if (cs.status !== 'active') return cs;
    if (roll(0.25)) {
      cs.status = 'ran';
      cs.log.push('You escape! No damage dealt, no progress lost.');
      return cs;
    }
    cs.log.push('You stumble! You hesitate — no attack, no escape.');
    bossTurn(cs);
    return cs;
  }

  function playerEmoji(state) {
    const cat = (state && state.category) || 'general';
    return PLAYER_EMOJI_BY_CATEGORY[cat] || PLAYER_EMOJI_BY_CATEGORY.general;
  }

  window.COMBAT = {
    BOSSES,
    PLAYER_EMOJI_BY_CATEGORY,
    PLAYER_PALETTES,
    statsFromState,
    bossForIndex,
    freshCombat,
    bossTurn,
    actFight, actBlock, actPotion, actRun,
    playerEmoji,
    playerSvg
  };
})();
