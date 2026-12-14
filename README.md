# LevelUp — Real-Life RPG

> **A goal-tracking app where your real tasks drive an RPG combat system.** Complete real-world quests, land real sword swings against the bosses standing between you and who you want to be.

**Live demo:** https://venerable-crisp-3b2f2f.netlify.app

---

## The Idea

Goal apps are boring. They give you checkboxes, streaks, maybe a dopamine hit. Nothing you'd actually *want* to open.

Games aren't boring. They're designed to pull you back, make progress visible, make quitting feel like loss.

**LevelUp borrows game mechanics for the thing that actually matters — your real life.**

A finished workout isn't just a tick in a box; it's a crit on The Procrastinator. A completed study session isn't just XP; it's a hit on The Doubt Dragon. The version of you that gave up is The Final Form, and every real task you finish gets you one step closer to beating it.

---

## How It Works

### Onboarding
- Pick a name, age, what you do, and your real goal
- The app pattern-matches your goal against 25 built-in archetypes (fitness, study, money, build, creative, social, habits — each with sub-flavors)
- Each archetype has a tiered task pool (tier 1 easiest → tier 4 hardest) that unlocks as you level up
- Your starting XP is 0, your starting level is 1

### The Loop
1. Dashboard shows your character, level, XP bar, streak, and today's quests
2. Complete a real-world task → click **Clear**
3. You get your XP, and **the combat modal opens automatically**
4. Pick one of four actions: Fight / Block / Potion / Run
5. Your action resolves → boss responds with its own action → combat log updates
6. Click **Continue** to close the modal and return to the dashboard
7. Next task completion reopens combat — **partial boss damage carries over**

### Combat System

**Four player actions:**

| Action | Effect |
|--------|--------|
| ⚔️ Fight | Deal damage (ATK ± RNG). Small chance to crit for 2× damage. |
| 🛡️ Block | Take zero damage; charge a +50% counter for your next Fight. Stacks — 2 blocks = +100%, 3 = +150%. |
| 🧪 Potion | Heal 40% of your max HP. Infinite uses. |
| 🏃 Run | 25% chance to escape (ends combat, no penalty). 75% chance to stumble — you lose the turn and boss attacks. |

**Three bosses, scaling difficulty:**

| Boss | Theme | HP | ATK |
|------|-------|----|----|
| The Procrastinator | Later / tomorrow / scrolling | 100 | 8 |
| The Doubt Dragon | What if you can't? | 200 | 12 |
| The Final Form | The version of you that gave up | 400 | 20 |

**Boss AI (new):** bosses use the same moves you do — except Run. They Fight by default, Block ~25% of the time (nullifies your next Fight + builds their own counter), and Potion themselves if their HP drops below ~35%. Real fights, not stat sacks.

### Stats

Base stats scale with character level. Then your **goal category** modifies them — the character you are reflects the goal you set:

| Goal Category | +HP | +ATK | +DEF | +Crit % |
|---------------|-----|------|------|---------|
| Fitness | +15 | +2 | +1 | — |
| Academic | — | +3 | +1 | +2% |
| Creative | +5 | +2 | — | +5% |
| Career | +10 | +3 | +2 | +1% |
| Habit | +10 | +1 | +3 | +1% |
| Skill | +5 | +3 | +1 | +3% |

A fitness player is tanky with heavy hits. An academic player gets more crits. A creative player is a glass cannon. **The character literally reflects your goal.**

---

## AI Layer

### Gemini-Powered Task Generation

- Enter a **Google Gemini API key** in Settings (free from https://aistudio.google.com/apikey)
- Key stays on your device — stored in localStorage only, never sent anywhere else
- The app calls **Gemini 2.0 Flash** to generate personalized daily quests based on your specific goal, current level, and recently-completed tasks

### Offline Fallback

- No key? No internet? No problem.
- The app falls back to a hand-written library of **~300 archetype tasks across 25 goal categories** — pre-written by humans, categorized by tier, randomized per day
- The core loop works forever even if Gemini goes down

---

## Visual Design

- **All pixel art hand-coded as SVG** — no stock assets, no third-party sprite packs
- **Player sprite retints with chosen theme** — 5 color palettes map to 5 fantasy classes:
  - Arcane (indigo)
  - Frost (cyan)
  - Ranger (emerald)
  - Berserker (rose)
  - Paladin (amber)
- **Boss sprites** — hooded cultist (Procrastinator), dark figure with cyan doubt-flames (Doubt Dragon), red horned samurai (Final Form)
- **Jungle backdrop** — mystical teal forest with a central tree, sword-in-stone pedestal, yellow-green canopy clusters, god-rays, side ruins, fireflies
- **Typography** — VT323 body + Silkscreen headers + Press Start 2P arcade accents (all Google Fonts, free)
- **Bestiary** — 📖 button opens a modal showing all three bosses with sprite previews, stats, and lore text

---

## Technical Snapshot

| Thing | How |
|-------|-----|
| Language | Vanilla JavaScript (no framework, no build step) |
| Rendering | Direct DOM with Tailwind CDN for utilities |
| State | localStorage only — no backend, no login, no server |
| AI | Google Gemini 2.0 Flash via `generativelanguage.googleapis.com` |
| Sprites | SVG with `shape-rendering: crispEdges` + CSS `image-rendering: pixelated` |
| Fonts | Google Fonts (VT323, Silkscreen, Press Start 2P) |
| Deploy | Netlify static hosting (free tier) |
| Total size | < 150 KB total payload |

### File Structure
```
LevelUp/
├── index.html         # ~1,600 lines — UI, state, rendering, handlers, combat glue
├── combat.js          # ~230 lines — combat engine, boss AI, player sprite template
├── archetypes.js      # ~1,040 lines — 25 archetypes × 10-15 tasks each
├── sprites/
│   ├── player.svg     # Hooded adventurer (fallback — real player sprite is templated in combat.js)
│   ├── boss1.svg      # The Procrastinator
│   ├── boss2.svg      # The Doubt Dragon
│   ├── boss3.svg      # The Final Form
│   └── jungle-bg.svg  # Scene backdrop
├── PRESENTATION.md    # 3-min pitch notes (bullet points)
├── ISA.md             # Internal design spec
└── vercel.json        # Platform config
```

---

## Why It Matters

- **Habit apps measure your intention.** They let you check a box.
- **LevelUp measures your follow-through.** The boss doesn't die until you do the work.
- **Narrative beats checkboxes.** "You struck The Doubt Dragon for 14" beats "+30 XP."
- **Choice beats passive progress.** Four combat actions = agency. Agency = retention.
- **The goal picks your class.** Your character isn't a generic avatar — fitness builds Warriors, study builds Scholars, hustle builds Hustlers. The quest is yours.

---

## Running Locally

```bash
git clone https://github.com/abeeredutech-spec/LevelUp.git
cd LevelUp
open index.html   # macOS; Linux: xdg-open index.html; Windows: start index.html
```

No install, no build, no dependencies. Just open the HTML file.

---

## Roadmap

- Daily boss raids with friends
- AI-generated boss dialogue (Gemini-generated, reacts to your action history)
- Stat trees (Warrior / Mage / Rogue branches with unique active abilities)
- Mobile PWA with daily push notifications
- Daily / weekly recap screens

---

## Credits

- **Design, code, pixel art:** Abeer Edutech
- **Fonts:** VT323, Silkscreen, Press Start 2P (Google Fonts)
- **CSS utilities:** Tailwind CDN
- **AI backbone:** Google Gemini 2.0 Flash

---

*"Every task you finish is a sword swing against the version of you that gave up."*
