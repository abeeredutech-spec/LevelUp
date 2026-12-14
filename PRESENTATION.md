# LevelUp — Presentation Notes

> **Format:** bullet points to cover, not a script. Speak naturally, hit each point in order. Target 2:30–3:00.

---

## 1. Open (≈15s)

- One-line hook: a goal-tracking app where real tasks drive an RPG combat system
- Why it exists: goal apps are boring; games pull you back
- The bet: wrap the boring thing in the engaging thing

## 2. Problem (≈20s)

- Habit/goal apps give you XP + streaks — flat dopamine
- People quit because nothing's at stake and nothing's story
- Games solve retention better than productivity apps do
- We stole the game mechanics

## 3. Core loop — demo it live (≈60s)

- Onboarding: name, age, what you do, your real goal
- Game picks an archetype from 25 built-in categories
- Dashboard: your character, level, XP bar, today's quests
- Click Clear on any quest → **combat modal opens**
- Four actions: Fight / Block / Potion / Run
- Your move + boss response → continue → back to dashboard
- Three bosses to beat: Procrastinator → Doubt Dragon → Final Form

## 4. What makes it work mechanically (≈25s)

- **Stats scale with level AND goal category** — fitness player is tanky, academic player gets crit chance
- **Block stacks** — chain blocks → next Fight does +50%, +100%, +150%
- **Boss has the same moves you do** (except Run) — real combat, not a dummy
- **Combat persists across tasks** — partial damage carries over, so every real task you finish chips the boss
- **Infinite potions** — the real risk is boss damage, not resource management

## 5. The visual layer (≈15s)

- Hand-coded pixel sprites in SVG — not stock assets
- Character retints with your chosen theme (Arcane / Frost / Ranger / Berserker / Paladin)
- Jungle backdrop with sword-in-stone centerpiece
- Bestiary (📖) opens a boss preview — show it live

## 6. AI layer (≈20s)

- Gemini 2.0 Flash API — generates personalized daily quests per goal
- Graceful fallback: no API key or offline → ~300 hand-written archetype tasks run
- Settings panel lets user paste their own key — stored locally, never leaves the device
- (Key arrives tomorrow — for now archetype tasks carry the demo)

## 7. Tech snapshot (≈15s)

- Vanilla JS, no build step, loads instantly
- ~1,500 lines of HTML + 300 lines of combat engine
- localStorage for all state — no server, no login
- Netlify-deployed, free tier
- Full source < 150KB

## 8. Why it matters / vision (≈20s)

- Habit apps measure your intention; this measures your *follow-through*
- A quest finished is literally a hit on the thing holding you back
- Scales to any real goal: exams, fitness, business, creative
- Next: daily boss raids with friends, AI-generated boss dialogue, stat trees

## 9. Close (≈10s)

- "Every task you finish is a sword swing against the version of you that gave up."
- Invite questions

---

## Q&A prep — quick answers

- **Isn't this Habitica?** Habitica has combat as a side mechanic. Here combat IS the progress loop — every task = one combat round.
- **What if Gemini fails?** Full offline fallback — 25 archetypes, ~300 hand-written tasks. Game always works.
- **How are stats balanced?** Base from level + bonus from goal category. Character reflects goal.
- **Can you lose?** HP to zero = fresh start next task. No permadeath. Real loss = skipping the task.
- **Why pixel art?** Fast to build, nostalgic, reads instantly. The gap between the pixels and the feeling is where the magic lives.
- **Who's it for?** Anyone with a hard goal and trouble staying consistent. Students, creators, anyone training.

## Delivery notes

- **Lead with the demo, not the pitch.** People believe what they see.
- **Click through once silently before talking — muscle memory first.**
- **Pause after each boss name lands.**
- **If stuck, click something** — the app reads better than words.
- **Have the Bestiary ready** — it's the single most "wow" screen.
