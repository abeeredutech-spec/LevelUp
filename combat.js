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

  const PLAYER_SVG_TEMPLATE = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40" shape-rendering="crispEdges" width="100%" height="100%" preserveAspectRatio="xMidYMid meet"><rect x="17" y="1" width="6" height="1" fill="#08131f"/><rect x="15" y="2" width="2" height="1" fill="#08131f"/><rect x="17" y="2" width="1" height="1" fill="__C5__"/><rect x="18" y="2" width="5" height="1" fill="__C4__"/><rect x="23" y="2" width="2" height="1" fill="#08131f"/><rect x="13" y="3" width="2" height="1" fill="#08131f"/><rect x="15" y="3" width="1" height="1" fill="__C5__"/><rect x="16" y="3" width="1" height="1" fill="__C4__"/><rect x="17" y="3" width="1" height="5" fill="__C3__"/><rect x="18" y="3" width="4" height="1" fill="__C5__"/><rect x="22" y="3" width="2" height="5" fill="__C3__"/><rect x="24" y="3" width="1" height="1" fill="__C4__"/><rect x="25" y="3" width="2" height="1" fill="#08131f"/><rect x="12" y="4" width="1" height="1" fill="#08131f"/><rect x="13" y="4" width="1" height="1" fill="__C5__"/><rect x="14" y="4" width="1" height="1" fill="__C4__"/><rect x="15" y="4" width="2" height="5" fill="__C3__"/><rect x="18" y="4" width="4" height="4" fill="__C3__"/><rect x="24" y="4" width="2" height="5" fill="__C3__"/><rect x="26" y="4" width="1" height="1" fill="__C4__"/><rect x="27" y="4" width="1" height="1" fill="#08131f"/><rect x="11" y="5" width="1" height="2" fill="#08131f"/><rect x="12" y="5" width="1" height="1" fill="__C5__"/><rect x="13" y="5" width="2" height="6" fill="__C3__"/><rect x="26" y="5" width="1" height="13" fill="__C3__"/><rect x="27" y="5" width="1" height="11" fill="__C2__"/><rect x="28" y="5" width="1" height="2" fill="#08131f"/><rect x="32" y="5" width="1" height="1" fill="#08131f"/><rect x="12" y="6" width="1" height="1" fill="__C4__"/><rect x="31" y="6" width="1" height="13" fill="#08131f"/><rect x="32" y="6" width="1" height="3" fill="#f1f5f9"/><rect x="33" y="6" width="1" height="1" fill="#08131f"/><rect x="10" y="7" width="1" height="10" fill="#08131f"/><rect x="11" y="7" width="1" height="1" fill="__C5__"/><rect x="12" y="7" width="1" height="11" fill="__C3__"/><rect x="28" y="7" width="1" height="11" fill="__C2__"/><rect x="29" y="7" width="1" height="11" fill="#08131f"/><rect x="33" y="7" width="1" height="2" fill="#f1f5f9"/><rect x="34" y="7" width="1" height="19" fill="#08131f"/><rect x="11" y="8" width="1" height="9" fill="__C4__"/><rect x="17" y="8" width="6" height="1" fill="#171433"/><rect x="23" y="8" width="1" height="1" fill="__C3__"/><rect x="15" y="9" width="2" height="1" fill="#171433"/><rect x="17" y="9" width="6" height="3" fill="#0b0a1a"/><rect x="23" y="9" width="2" height="1" fill="#171433"/><rect x="25" y="9" width="1" height="2" fill="__C3__"/><rect x="32" y="9" width="1" height="1" fill="#e2e8f0"/><rect x="33" y="9" width="1" height="17" fill="#94a3b8"/><rect x="15" y="10" width="2" height="2" fill="#0b0a1a"/><rect x="23" y="10" width="2" height="2" fill="#0b0a1a"/><rect x="32" y="10" width="1" height="16" fill="#ffffff"/><rect x="13" y="11" width="1" height="7" fill="__C3__"/><rect x="14" y="11" width="1" height="1" fill="#171433"/><rect x="25" y="11" width="1" height="1" fill="#171433"/><rect x="14" y="12" width="1" height="3" fill="#0b0a1a"/><rect x="15" y="12" width="1" height="1" fill="__EYE2__"/><rect x="16" y="12" width="2" height="2" fill="__EYE1__"/><rect x="18" y="12" width="4" height="4" fill="#0b0a1a"/><rect x="22" y="12" width="1" height="1" fill="__EYE2__"/><rect x="23" y="12" width="2" height="2" fill="__EYE1__"/><rect x="25" y="12" width="1" height="3" fill="#0b0a1a"/><rect x="15" y="13" width="1" height="1" fill="__EYE1__"/><rect x="22" y="13" width="1" height="1" fill="__EYE1__"/><rect x="15" y="14" width="3" height="3" fill="#0b0a1a"/><rect x="22" y="14" width="3" height="3" fill="#0b0a1a"/><rect x="14" y="15" width="1" height="4" fill="__C3__"/><rect x="25" y="15" width="1" height="4" fill="__C3__"/><rect x="18" y="16" width="4" height="1" fill="#171433"/><rect x="27" y="16" width="1" height="2" fill="__C3__"/><rect x="9" y="17" width="1" height="2" fill="#08131f"/><rect x="10" y="17" width="1" height="1" fill="__C5__"/><rect x="11" y="17" width="1" height="1" fill="__C3__"/><rect x="15" y="17" width="2" height="2" fill="__C3__"/><rect x="17" y="17" width="6" height="1" fill="#0b0a1a"/><rect x="23" y="17" width="2" height="2" fill="__C3__"/><rect x="8" y="18" width="1" height="1" fill="#08131f"/><rect x="10" y="18" width="4" height="1" fill="#cbd5e1"/><rect x="17" y="18" width="6" height="1" fill="__C3__"/><rect x="26" y="18" width="4" height="1" fill="#cbd5e1"/><rect x="30" y="18" width="1" height="1" fill="#08131f"/><rect x="7" y="19" width="1" height="3" fill="#08131f"/><rect x="8" y="19" width="2" height="1" fill="#cbd5e1"/><rect x="10" y="19" width="4" height="1" fill="#94a3b8"/><rect x="14" y="19" width="1" height="4" fill="#475569"/><rect x="15" y="19" width="1" height="1" fill="#cbd5e1"/><rect x="16" y="19" width="8" height="1" fill="__C2__"/><rect x="24" y="19" width="2" height="1" fill="#cbd5e1"/><rect x="26" y="19" width="4" height="1" fill="#94a3b8"/><rect x="30" y="19" width="1" height="4" fill="#475569"/><rect x="31" y="19" width="1" height="1" fill="#cbd5e1"/><rect x="8" y="20" width="1" height="3" fill="#cbd5e1"/><rect x="9" y="20" width="2" height="2" fill="#94a3b8"/><rect x="11" y="20" width="1" height="1" fill="#fbbf24"/><rect x="12" y="20" width="2" height="1" fill="#94a3b8"/><rect x="15" y="20" width="1" height="3" fill="#475569"/><rect x="16" y="20" width="8" height="1" fill="__C1__"/><rect x="24" y="20" width="1" height="3" fill="#cbd5e1"/><rect x="25" y="20" width="2" height="2" fill="#94a3b8"/><rect x="27" y="20" width="1" height="1" fill="#fbbf24"/><rect x="28" y="20" width="2" height="1" fill="#94a3b8"/><rect x="31" y="20" width="1" height="3" fill="#475569"/><rect x="11" y="21" width="1" height="1" fill="#94a3b8"/><rect x="12" y="21" width="2" height="3" fill="#475569"/><rect x="16" y="21" width="8" height="1" fill="#92400e"/><rect x="27" y="21" width="1" height="1" fill="#94a3b8"/><rect x="28" y="21" width="2" height="3" fill="#475569"/><rect x="4" y="22" width="3" height="1" fill="#08131f"/><rect x="7" y="22" width="1" height="1" fill="#94a3b8"/><rect x="9" y="22" width="3" height="1" fill="#475569"/><rect x="16" y="22" width="1" height="6" fill="#92400e"/><rect x="17" y="22" width="6" height="1" fill="#78350f"/><rect x="23" y="22" width="1" height="6" fill="#92400e"/><rect x="25" y="22" width="3" height="1" fill="#475569"/><rect x="3" y="23" width="1" height="1" fill="#08131f"/><rect x="4" y="23" width="1" height="1" fill="#94a3b8"/><rect x="5" y="23" width="1" height="1" fill="#cbd5e1"/><rect x="6" y="23" width="1" height="1" fill="#94a3b8"/><rect x="7" y="23" width="1" height="1" fill="#cbd5e1"/><rect x="8" y="23" width="1" height="1" fill="#94a3b8"/><rect x="9" y="23" width="1" height="1" fill="#cbd5e1"/><rect x="10" y="23" width="1" height="1" fill="#94a3b8"/><rect x="11" y="23" width="1" height="1" fill="#475569"/><rect x="14" y="23" width="1" height="2" fill="__C2__"/><rect x="15" y="23" width="1" height="6" fill="#b4571a"/><rect x="17" y="23" width="2" height="5" fill="#92400e"/><rect x="19" y="23" width="2" height="1" fill="#b4571a"/><rect x="21" y="23" width="2" height="5" fill="#92400e"/><rect x="24" y="23" width="1" height="6" fill="#78350f"/><rect x="25" y="23" width="1" height="2" fill="__C2__"/><rect x="26" y="23" width="2" height="1" fill="#475569"/><rect x="30" y="23" width="2" height="1" fill="#08131f"/><rect x="2" y="24" width="1" height="2" fill="#08131f"/><rect x="3" y="24" width="1" height="1" fill="#94a3b8"/><rect x="4" y="24" width="1" height="1" fill="#cbd5e1"/><rect x="5" y="24" width="5" height="1" fill="__C5__"/><rect x="10" y="24" width="1" height="1" fill="#475569"/><rect x="11" y="24" width="1" height="1" fill="#94a3b8"/><rect x="12" y="24" width="2" height="2" fill="__C3__"/><rect x="19" y="24" width="2" height="4" fill="#92400e"/><rect x="26" y="24" width="2" height="9" fill="__C3__"/><rect x="28" y="24" width="1" height="3" fill="__C2__"/><rect x="29" y="24" width="1" height="1" fill="#08131f"/><rect x="31" y="24" width="1" height="2" fill="#08131f"/><rect x="3" y="25" width="1" height="1" fill="#cbd5e1"/><rect x="4" y="25" width="1" height="1" fill="__C5__"/><rect x="5" y="25" width="5" height="2" fill="__C4__"/><rect x="10" y="25" width="1" height="4" fill="__C3__"/><rect x="11" y="25" width="1" height="1" fill="#475569"/><rect x="14" y="25" width="1" height="8" fill="__C3__"/><rect x="25" y="25" width="1" height="8" fill="__C3__"/><rect x="29" y="25" width="1" height="3" fill="__C2__"/><rect x="30" y="25" width="1" height="1" fill="#08131f"/><rect x="1" y="26" width="1" height="4" fill="#08131f"/><rect x="2" y="26" width="1" height="1" fill="#cbd5e1"/><rect x="3" y="26" width="1" height="1" fill="#94a3b8"/><rect x="4" y="26" width="1" height="4" fill="__C4__"/><rect x="11" y="26" width="1" height="4" fill="__C2__"/><rect x="12" y="26" width="1" height="1" fill="#cbd5e1"/><rect x="13" y="26" width="1" height="7" fill="__C3__"/><rect x="30" y="26" width="5" height="1" fill="#cbd5e1"/><rect x="35" y="26" width="1" height="2" fill="#08131f"/><rect x="2" y="27" width="1" height="1" fill="#94a3b8"/><rect x="3" y="27" width="1" height="3" fill="__C5__"/><rect x="5" y="27" width="1" height="3" fill="__C4__"/><rect x="6" y="27" width="1" height="1" fill="#fde68a"/><rect x="7" y="27" width="2" height="2" fill="#fbbf24"/><rect x="9" y="27" width="1" height="1" fill="__C4__"/><rect x="12" y="27" width="1" height="3" fill="#475569"/><rect x="28" y="27" width="1" height="6" fill="__C3__"/><rect x="30" y="27" width="5" height="1" fill="#94a3b8"/><rect x="36" y="27" width="1" height="1" fill="#08131f"/><rect x="2" y="28" width="1" height="1" fill="#cbd5e1"/><rect x="6" y="28" width="1" height="2" fill="#fbbf24"/><rect x="9" y="28" width="1" height="2" fill="__C3__"/><rect x="16" y="28" width="2" height="2" fill="#451a03"/><rect x="18" y="28" width="1" height="1" fill="#fbbf24"/><rect x="19" y="28" width="2" height="1" fill="#fde68a"/><rect x="21" y="28" width="1" height="1" fill="#fbbf24"/><rect x="22" y="28" width="2" height="2" fill="#451a03"/><rect x="29" y="28" width="1" height="1" fill="#fde68a"/><rect x="30" y="28" width="5" height="1" fill="#475569"/><rect x="35" y="28" width="2" height="1" fill="#fde68a"/><rect x="37" y="28" width="1" height="2" fill="#08131f"/><rect x="2" y="29" width="1" height="1" fill="#94a3b8"/><rect x="7" y="29" width="1" height="1" fill="#fbbf24"/><rect x="8" y="29" width="1" height="1" fill="#b45309"/><rect x="10" y="29" width="1" height="2" fill="__C2__"/><rect x="15" y="29" width="1" height="1" fill="#451a03"/><rect x="18" y="29" width="4" height="1" fill="#451a03"/><rect x="24" y="29" width="1" height="1" fill="#451a03"/><rect x="29" y="29" width="1" height="1" fill="#b45309"/><rect x="30" y="29" width="6" height="1" fill="#fbbf24"/><rect x="36" y="29" width="1" height="1" fill="#b45309"/><rect x="2" y="30" width="1" height="2" fill="#08131f"/><rect x="3" y="30" width="1" height="1" fill="#475569"/><rect x="4" y="30" width="5" height="1" fill="__C3__"/><rect x="9" y="30" width="1" height="2" fill="__C2__"/><rect x="11" y="30" width="1" height="2" fill="#475569"/><rect x="12" y="30" width="1" height="3" fill="__C3__"/><rect x="15" y="30" width="1" height="3" fill="__C3__"/><rect x="16" y="30" width="1" height="4" fill="__C2__"/><rect x="17" y="30" width="6" height="3" fill="__C3__"/><rect x="23" y="30" width="1" height="4" fill="__C2__"/><rect x="24" y="30" width="1" height="3" fill="__C3__"/><rect x="29" y="30" width="2" height="1" fill="__C2__"/><rect x="31" y="30" width="1" height="3" fill="#08131f"/><rect x="32" y="30" width="2" height="1" fill="#78350f"/><rect x="34" y="30" width="3" height="1" fill="#08131f"/><rect x="3" y="31" width="1" height="1" fill="#cbd5e1"/><rect x="4" y="31" width="1" height="2" fill="#475569"/><rect x="5" y="31" width="4" height="1" fill="__C2__"/><rect x="10" y="31" width="1" height="2" fill="#475569"/><rect x="29" y="31" width="1" height="2" fill="__C3__"/><rect x="30" y="31" width="1" height="3" fill="__C2__"/><rect x="32" y="31" width="1" height="1" fill="#92400e"/><rect x="33" y="31" width="1" height="3" fill="#78350f"/><rect x="34" y="31" width="1" height="3" fill="#08131f"/><rect x="3" y="32" width="1" height="1" fill="#08131f"/><rect x="5" y="32" width="5" height="1" fill="#475569"/><rect x="11" y="32" width="1" height="1" fill="__C3__"/><rect x="32" y="32" width="1" height="1" fill="#78350f"/><rect x="4" y="33" width="3" height="1" fill="#08131f"/><rect x="7" y="33" width="1" height="1" fill="#475569"/><rect x="8" y="33" width="1" height="2" fill="__C4__"/><rect x="9" y="33" width="7" height="1" fill="__C2__"/><rect x="17" y="33" width="6" height="1" fill="__C2__"/><rect x="24" y="33" width="6" height="1" fill="__C2__"/><rect x="31" y="33" width="1" height="1" fill="__C2__"/><rect x="32" y="33" width="1" height="1" fill="#92400e"/><rect x="7" y="34" width="1" height="1" fill="#08131f"/><rect x="9" y="34" width="1" height="1" fill="__C1__"/><rect x="10" y="34" width="2" height="1" fill="__C2__"/><rect x="12" y="34" width="1" height="1" fill="__C1__"/><rect x="13" y="34" width="1" height="1" fill="__C2__"/><rect x="14" y="34" width="5" height="1" fill="#5b3a29"/><rect x="19" y="34" width="2" height="1" fill="__C2__"/><rect x="21" y="34" width="1" height="1" fill="__C1__"/><rect x="22" y="34" width="5" height="1" fill="#5b3a29"/><rect x="27" y="34" width="1" height="1" fill="__C1__"/><rect x="28" y="34" width="2" height="1" fill="__C2__"/><rect x="30" y="34" width="1" height="1" fill="__C1__"/><rect x="31" y="34" width="1" height="1" fill="#fde68a"/><rect x="32" y="34" width="3" height="2" fill="#fbbf24"/><rect x="35" y="34" width="1" height="2" fill="#08131f"/><rect x="8" y="35" width="6" height="1" fill="#08131f"/><rect x="14" y="35" width="1" height="1" fill="#5b3a29"/><rect x="15" y="35" width="4" height="1" fill="#3b2314"/><rect x="19" y="35" width="3" height="1" fill="#08131f"/><rect x="22" y="35" width="1" height="1" fill="#5b3a29"/><rect x="23" y="35" width="4" height="1" fill="#3b2314"/><rect x="27" y="35" width="4" height="1" fill="#08131f"/><rect x="31" y="35" width="1" height="1" fill="#fbbf24"/><rect x="12" y="36" width="1" height="1" fill="#08131f"/><rect x="13" y="36" width="6" height="1" fill="#2a180d"/><rect x="19" y="36" width="2" height="1" fill="#08131f"/><rect x="21" y="36" width="6" height="1" fill="#2a180d"/><rect x="27" y="36" width="1" height="1" fill="#08131f"/><rect x="31" y="36" width="4" height="1" fill="#08131f"/><rect x="13" y="37" width="6" height="1" fill="#08131f"/><rect x="21" y="37" width="6" height="1" fill="#08131f"/></svg>`;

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

  // Keys must match the app's goal categories (index.html GOAL_CATEGORIES):
  // fitness, study, money, build, creative, social, habits. The old keys
  // (academic, career, habit, skill) never matched, so most players got no bonus.
  const GOAL_BONUSES = {
    fitness:  { maxHp: 15, atk: 2, def: 1, critChance: 0.00 },
    study:    { maxHp: 0,  atk: 3, def: 1, critChance: 0.02 },
    money:    { maxHp: 10, atk: 3, def: 2, critChance: 0.01 },
    build:    { maxHp: 5,  atk: 3, def: 1, critChance: 0.03 },
    creative: { maxHp: 5,  atk: 2, def: 0, critChance: 0.05 },
    social:   { maxHp: 5,  atk: 2, def: 1, critChance: 0.02 },
    habits:   { maxHp: 10, atk: 1, def: 3, critChance: 0.01 },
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

  const BOSS_POTIONS = 2;  // heals each boss can use per encounter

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
      // Boss state — matches player kit (Fight / Block / Potion, no Run).
      // Boss potions are limited: with unlimited heals a boss out-heals a
      // level-appropriate player and the fight stalls forever.
      bossPotions: BOSS_POTIONS,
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
    // A saved fight from before potions were limited stores Infinity as null
    if (!Number.isFinite(cs.bossPotions)) cs.bossPotions = BOSS_POTIONS;
    const canHeal = cs.bossPotions > 0;
    if (canHeal && hpRatio < 0.35 && r < 0.7) {
      bossPotionAct(cs);
    } else if (canHeal && hpRatio < 0.6 && r < 0.25) {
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
    cs.bossPotions -= 1;
    cs.log.push(`${cs.boss.name} drinks a dark potion. +${heal} HP.`);
  }

  function bossBlockAct(cs) {
    cs.bossBlocking = true;
    cs.bossBlockCounterBuff = (cs.bossBlockCounterBuff || 0) + 1;
    cs.log.push(`${cs.boss.name} raises its guard. Next strike nullified; counter +${50 * cs.bossBlockCounterBuff}%.`);
  }

  function bossAttack(cs, scale) {
    // Swing nullified by the player's block: don't spend the boss's stored
    // counter-buff or log a counter-strike that never lands.
    if (scale === 0) {
      cs.log.push(`${cs.boss.name} strikes — you block it!`);
      return;
    }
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
