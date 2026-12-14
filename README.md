# baphomet-utils

Campaign utilities and Gaslamp Gothic theme for **Echoes of Baphomet's Fall** — a PF1.5 homebrew Adventure Path.

**Foundry Version:** V13  
**Current Version:** 2.50.0 — *Hold the Line*

<!-- VERSION BLURB — rewrite at every promotion, together with **Current Version:** above.
     Two or three sentences, table-facing: what changed for someone using the module,
     not what changed in the code. Details belong in the changelog. -->

**Hold the line.** When an ally drops below 0 HP in a fight, the party's nerve is tested. Turn on **PC Morale Checks**
and the GM gets a private window listing who went down, the enemy CR and the DC, and which PCs must check; the GM unticks a
summon or anyone who could not see it and requests the checks. Each player rolls their own Will save in pf1's own dialog —
without the DC on their screen, and with no Take 10 or Take 20 — and a natural 1 always fails while a natural 20 always
passes. One failure leaves the PC **Wavering** (lead the next turn with a defensive or withdrawing action); a second in a row
sets them **Fleeing** with no countdown, and a public **Rally** card lets an ally on their own turn spend an action to try
again. A dread boss can force a check from a macro. **No macro to re-paste.** See the [changelog](#changelog).

---

## Installation

Manifest URL:
```
https://github.com/Dade512/baphomet-utils/releases/latest/download/module.json
```

### Macros — manual deployment (fresh install)

The PF1.5 combat-automation macros (Vital Strike, Charge, Cleave, Two-Weapon Fighting,
Haste bonus-action) are **declare-intent macros**: a Foundry world macro sets an intent
flag that the module's shipped `scripts/action-tracker.js` reads to apply the correct
action cost / dice-doubling / attack-roll modifiers. Starting with **v2.32.0**, the
canonical source for these macros ships inside the release ZIP under `/macros`, so a
fresh install has the source available — but Foundry does not auto-create world Macro
documents from a module's files. You must place each one manually:

1. In Foundry, open the **Macro Directory** and click **Create Macro**.
2. Set **Type: Script**.
3. Name it per the table below.
4. Open the shipped file from your installed module folder (or the release ZIP) under
   `macros/<file>.js`, copy its **complete** contents, and paste into the macro's command box.
5. Save, and set the macro's **Owner/Observer** permissions so the players who need it can execute it.

| Repo file (`/macros/`) | Suggested in-world macro name |
| --- | --- |
| `vital-strike.js` | Vital Strike |
| `charge.js` | Charge |
| `cleave.js` | Cleave |
| `twf-tier-aware.js` | Two-Weapon Fighting |
| `haste-bonus-action.js` | Haste: Bonus Action |
| `ready.js` | Ready |
| `total-defense.js` | Total Defense |
| `withdraw.js` | Withdraw |
| `delay.js` | Delay |
| `boss-action.js` | Boss Action (GM-only) |
| `administer-potion.js` | Administer Potion |

**Two-Weapon Fighting is per-character**: `twf-tier-aware.js` hardcodes an actor name and two
weapon item IDs near the top of the file. Copy the file's contents per dual-wielding character,
edit those three values to match that character's actor/weapon IDs, and create one in-world
macro per dual-wielder.

`/macros/*.js` in this repository is the **one canonical source** for these macros. This
milestone packages that source into the release ZIP so it is *available* on a fresh install —
it does **not** add any automatic world↔repo sync. A world Macro you paste in today can still
drift from a later repo update; re-paste it manually after checking `macros/README.md`'s
version-history / SYNC_STAMP notes if you suspect drift.

---

## Features

- **Croaker's Ledger Theme** (`noir-theme.css`) — Full Gaslamp Gothic theme for Foundry V13 and PF1e character sheets
- **Condition Overlay** — Visual condition tracking on tokens; panel styled as a brass-and-leather index card. When one of the nine pf1 statuses (Shaken, Frightened, Panicked, Sickened, Stunned, Blind, Staggered, Disabled, Nauseated) appears on an actor, the GM is asked on a whispered card to apply its Ledger condition, or, with **Auto-Translate PF1 Conditions** on, the module applies it. **Off-Guard** is derived from Blinded, Stunned, Paralyzed, pf1's Flat-Footed, Cowering, Pinned and Dex-0 conditions, and from not yet having acted in a combat (Uncanny Dodge excepted); **Fleeing** is a new tiered condition that a translated Panicked brings with its Frightened 3. **Clumsy, Enfeebled, Stupefied, Fatigued and Fascinated** now follow canon, and every AC penalty reaches CMD. **Stunned** has no cap (the panel offers 1–12), a PF1 stun becomes Stunned 3 per round of its duration, and a stunned creature cannot take reactions
- **Action Tracker** — PF1.5 three-action economy UI with pips calibrated for the parchment aesthetic. Players click their own pips to spend them; **returning a spent pip is a GM action**, so a mis-click is undone by the GM rather than by the player who made it
- **Combat Action Automation** — layers PF1.5 combat onto the action economy: attack & spell auto-spend (opt-in), a Haste bonus-action pip (auto-granted from an active Haste buff), cost-aware Vital Strike / Charge / Cleave declare-macros, a Two-Weapon Fighting per-turn off-hand budget, and automatic **Multiple Attack Penalty** on repeated Strikes (default on, applied silently to the attack roll). In PF1.5 Mode, a multi-projectile spell (or consumable) or an NPC's natural attack keeps its Full Attack button, because canon prices that bundle at a single action; every weapon, every PC's own natural attack, and any spell whose extra attacks are really BAB iteratives does not, and stays a single Strike per action.
- **Task Tracker** — Multi-round task tracking with combat widget: Continue Task, Resolve Task (Disable Device), automatic success/failure/catastrophic classification
- **Roll Card Styler** — Dark leather result bar on all roll cards; nat 20 gold bar and nat 1 blood bar with flavor labels
- **Custom XP Progression** — Campaign-specific modified slow track overriding PF1e's "Fast" track; integrates organically with character sheet level-up, skill points, feats, and class features
- **Weather Engine** — Seeded RNG weather generation with 8 Golarion climate zones, integrated with Simple Calendar Reborn; posts daily weather to chat in Croaker's Ledger style
- **Weather Config UI** — GM-facing weather panel accessible from Scene Controls; change climate zones, toggle auto-posting, reroll weather — no console commands needed
- **Perception Class-Skill Toggle** — Optional GM world setting (default off) that makes Perception a class skill for every creature (characters, NPCs and monsters) regardless of class; the standard +3 applies once it has at least 1 rank, and since v2.49.0 the +3 reaches the roll (pf1's own `+3[Class Skill]`), not just the sheet. Derived-only override — never writes actor data
- **PC Morale Checks** — Optional GM world setting (default off): when an ally falls below 0 HP in combat the GM sees a private window with the DC and who must check, each player rolls Will in pf1's own dialog without seeing the DC, and a failure makes the PC Wavering, then Fleeing with a public Rally card. See [PC morale checks](#pc-morale-checks).

---

## Weather Engine

The weather engine generates deterministic daily weather based on the current date and active climate zone. Same date always produces the same weather unless the climate zone changes.

### Weather Config UI (New in v2.9.0)

Open from **Scene Controls → Token Tools → ☁ Weather Config** (cloud icon, GM only).

The config panel provides:
- **Current weather display** — temperature, precipitation, wind, cloud cover for today's date
- **Climate zone selector** — dropdown with all 8 Golarion zones and descriptions
- **Apply Zone** — changes zone, regenerates weather, and posts to chat
- **Post Today** — sends current weather to GM chat
- **Reroll Today** — regenerates today's weather with a fresh seed
- **Auto-post toggle** — enable/disable automatic chat posting on day advance

### Climate Zones

| Zone | Regions | Character |
|------|---------|-----------|
| `arctic` | Crown of the World, Irrisen | Perpetual cold, long winters, brief cool summers |
| `subarctic` | Northern Brevoy, Mammoth Lords | Harsh winters, cool summers |
| `temperate` | Central Brevoy, Mendev, Ustalav, Druma | Four distinct seasons, moderate rainfall |
| `warm` | Absalom, Taldor, Andoran, Cheliax | Mild winters, warm summers, Mediterranean feel |
| `tropical` | Mwangi Expanse, Sargava | Hot year-round, heavy monsoon rains |
| `arid` | Osirion, Thuvia, Katapesh, Qadira | Scorching days, cold nights, rare rain |
| `mountain` | Mindspin Mountains, Five Kings | Cold, thin air, rapid weather shifts |
| `coastal` | Varisian coast, Hermea, Mediogalti | Moderate temps, frequent fog, steady rain |

### GM API

The console API is still available for macro use:

```js
game.baphometWeather.post()                // Show today's weather in chat
game.baphometWeather.setClimate('arid')    // Party enters Osirion
game.baphometWeather.listClimates()        // Show all available zones
game.baphometWeather.reroll()              // Regenerate today's weather (rare)
game.baphometWeather.toggleChat()          // Toggle auto-posting on day advance
game.baphometWeather.getWeatherFor(4712, 7, 15, 'temperate')  // Query specific date
```

Default zone: **Temperate** (Canorate, Molthune — campaign starting region).

**Note (v2.9.0):** `getWeatherFor()` is now async. If you omit the climate key, it correctly reads the stored zone instead of defaulting to temperate.

---

## Task Tracker

An interactive multi-round skill-task subsystem driven from the combat tracker. The GM initiates a task on the active combatant with a hidden DC and a hidden number of rounds required; on the combatant's turns the controlling player asks to commit actions ("Continue Task") and the GM's client does it — spending the action, recording the round and writing the progress — allies may "Aid" a ready task for a bonus, and the task resolves with a real skill roll once the hidden duration is met. Resolution is classified (success / minor failure / catastrophic failure) and posted to chat by the GM client. Tasks can also be paused, resumed, or abandoned, and the combat HUD lets players *request* initiation for GM modal approval (v2.20.0).

The HUD wires these operations to buttons; the same operations are exposed on `game.baphometTasks` for macros and testing. **Signatures shown match the live API** (`scripts/task-tracker.js`):

```js
// GM-only: initiate a task on the ACTIVE combatant — spends 1 action and
// commits the first round. DC and roundsRequired are hidden from players.
const taskId = await game.baphometTasks.initiateTask(combatant, {
  taskName: 'Disable Poison Dart Trap',
  taskAction: 'disable',     // disable | arm | sabotage | jury_rig | custom
  roundsRequired: 3,         // hidden from players
  dc: 22                     // hidden from players
});

// GM-only: lower-level creation (starts at roundsCommitted=0, no action spent)
await game.baphometTasks.createTask(combatant, {
  skillKey: 'dev',
  taskType: 'disable-device',
  taskName: 'Disable Poison Dart Trap',
  roundsRequired: 3,
  metadataPublic: {},
  metadataHidden: { dc: 22, trapName: 'Vipertongue Repeater' }
});

// Continue: commit one round of work on the combatant's turn (spends 1 action)
await game.baphometTasks.commitAction(combatant, taskId);

// Aid: a different active combatant spends 1 action for a +2 on a ready task
await game.baphometTasks.aidTask(aiderCombatant, combatant, taskId);

// Resolve: once readyToResolve, spend 1 action and roll the skill check
await game.baphometTasks.resolveTask(combatant, taskId);

// Pause / resume / abandon
await game.baphometTasks.pauseTask(combatant, taskId, 'player-choice');
await game.baphometTasks.resumeTask(combatant, taskId);
await game.baphometTasks.abandonTask(combatant, taskId);

// Read task state (non-GM callers receive a sanitized object — no hidden DC)
const task = game.baphometTasks.getTask(combatant, taskId);
const all  = game.baphometTasks.getTasks(combatant);
```

Player-visible task state is stored on actor flags. Hidden duration (`roundsRequired`), the DC, GM notes and — since v2.49.1 — the **commit record** (the rounds in which the GM accepted a committed action) are stored in the active GM client's hidden task store and never exposed to players. The public `roundsCommitted` and `readyToResolve` on the actor flag are the GM's display of that record: readiness comes from the record, not the flag, and a hand-edited flag is put back and the GM told. A player's Continue needs a GM connected. The hidden store is per machine/browser profile and per world: clearing browser storage, switching browser profiles, or adjudicating from a different GM machine can make active hidden task data unavailable. In that case hidden-DC task adjudication fails closed instead of guessing.

### Trust model / known limitation

Foundry has no server-side dice: when a player rolls their skill check, the resulting **total is reported by the player's own client** over the socket. A player who tampers with their client could therefore inflate the total on a check **for a creature they control and that is not a GM-secret roll** — the same property that lets any Foundry player fudge an ordinary attack or save. This is inherent to Foundry, not specific to this module.

Everything else that is authoritative is the GM's write. Players report their own roll totals; the GM's client spends the actions, records a task's committed rounds, decides readiness from that record, and re-runs ownership, active-combatant, same-round and action-cost gates on its own authority (socketlib's verified-sender identity, never a value the requesting client's payload claims). A player cannot read the hidden DC or hidden `roundsRequired`, cannot adjudicate or commit for an actor they do not control, and cannot force an outcome onto another player's task. Foundry itself lets a player write their own creature's flags, so the module does not pretend to block that — it **repairs** it: a player's direct write of their creature's action pips or off-hand budget is adopted by no client; a hand-edited task progress can show on the clients' task widgets until the active GM puts its own record back, within a second, and task readiness is always decided from the GM's own record, so the edit buys nothing; in every case the GM is whispered who wrote what. A player who moves the turn out of order (a jump, a rewind, or ending someone else's creature's turn) is reported to the GM once; their own End Turn is silent. Nothing is repaired while no GM is connected. GM-secret rolls stay GM-side, and hidden task data is never transmitted through socket payloads. The trade-off is deliberate: players drive their own turns from their own clients while the GM stays the authority for everything hidden.

---

## PC Morale Checks

Turn on **PC Morale Checks** in the module settings (world setting, default off). On a fear-immune PC, tick **Fear** in the
actor's condition immunities — that is the only thing the module reads for fear immunity.

**The trigger.** An ally (a friendly token) in a started combat who goes from 0 HP or more to below 0 HP — a PC, an NPC ally or
a summon, from any seat. An ally dropped to exactly 0 triggers nothing; its later drop below 0 does. Falls within a third of a
second (a fireball) open one window.

**The window (GM only).** It names the fallen, the enemy CR (the highest among standing hostiles; if the stat block has none, type
it — the last value you typed is the default when the computed one is 0), the DC — 10 + half the CR + 4 for every ally below 0 HP — and the PCs who must
check. Untick a summon (it stays unticked for the rest of the combat) or a PC who could not see the fall, then press **Request
checks**; **Dismiss** records nothing. A PC who is already Fleeing, unconscious, down or fear-immune is not asked (a fear-immune
PC counts as a pass). **The DC stays on the GM's screen** — it is never in a prompt, a chat card or the player's dialog.

**The roll.** Each ticked PC's owner gets a prompt and rolls Will in pf1's own dialog, adding their best morale bonus against
fear there. There is no Take 10 or Take 20: a morale save is always rolled, and a natural 1 always fails and a natural 20
always passes. The GM's client reads the save from the chat message itself.

**The result.** A pass resets the streak. A first failure makes the PC **Wavering**: lead the next turn with a defensive or
withdrawing action (Total Defense, Withdraw, move toward safety); nothing is blocked, the PC and the GM get one reminder at the
start of that turn, and Wavering ends at the end of it (at the end of the following turn if the failure came during the PC's own
turn). A second failure in a row makes the PC **Fleeing**, held with no countdown, and posts a public **Rally** card.

**Rally.** On their own turn, any ally who is not Fleeing can press the card's button, spend one action and let the fleeing PC
roll Will again (once per round per fleeing PC; range and seen-or-heard are the table's). Set your character in User
Configuration first. The GM sees the rally's DC in a notice; a success ends Fleeing and the streak, a failure leaves it.

**The GM's X.** Removing Wavering or the morale Fleeing from the condition panel counts as the fear being removed: the streak
resets. Wavering's own expiry and the end of the combat remove what the module applied without that reset.

**A dread boss.** One line forces the same window with its own DC:

```js
game.baphometMorale.forceCheck({ dc: 18, label: 'Dread aura' });
```

`forceCheck` is GM-only; it answers `{ ok: false, reason }` when the setting is off, no combat is started or the caller is not
the active GM. Failures count toward the streak.

---

## Changelog

### v2.50.0 — Hold the Line

A3, PC morale checks (M1–M5 ruled by Michael 2026-12-13; D1–D12 and the C-calls as the GOAL states them). No canon change: this
release builds Three Action § 7 (*Morale, Fear & Tactical Retreat*) into the module. **No macro to re-paste.**

- **A new world setting, `pcMoraleChecks` (default off).** With it off nothing is watched and `forceCheck` answers `off`.
- **An ally falling below 0 HP opens a GM-only window (M1, M3, D1–D4).** The active GM's client keeps an HP cache, batches the
  falls of one moment (300 ms) and lists the downed allies, the highest standing enemy CR and the DC; the GM unticks a summon or
  a PC who could not perceive the fall, and an unticked ally stays unticked for the combat. The DC never leaves that window.
- **The prompt and the roll (M5, D6, D7).** Each ticked PC's owner rolls Will through pf1's own dialog — no DC passed, no Take 10
  or Take 20 — and the GM's client judges the save from the chat message after checking its author, save, speaker and arrival
  after the request (a claimed total is never read). A cancelled roll re-opens the prompt.
- **A natural 1 fails and a natural 20 passes (M4).**
- **Wavering, Fleeing and the streak (D5, D8).** A new catalog toggle, Wavering, is a reminder only; a first failure applies it
  and the PC and GM are whispered at the start of the PC's next turn; it ends at the end of that turn. A second failure in a row
  sets Fleeing 1 held and posts a public Rally card (M2). The record is the Combat flag `morale`, keyed by combatant id.
- **Rally (D9).** The button on the card spends one action of the ally whose turn it is; the roll is the prompt again; a success
  removes Fleeing and resets the streak.
- **`game.baphometMorale`** — `forceCheck`, `state`, `prompts`, `rally`, `dropRequest`, `rollRequest`.
- **Combat end (D11)** removes Wavering and the morale Fleeing without a chat line and closes the Rally card; a Fleeing the module
  did not apply is left alone.

Follow-ups: the Token HUD condition panel is GM-only, so the GM's X is the one in-UI "fear removed"; a rewind across a Wavering's
end does not restore it; the pending requests and the HP cache live on the active GM's page; the rally DC uses the last CR value
requested; the HP cache goes stale when an item changes max HP; morale Fleeing shares the one Fleeing buff with any other Fleeing;
turning the setting off mid-combat leaves a held Fleeing until the GM's X.

### v2.49.1 — Whose Hand Writes

TD-101 (a) to (g) with riders TD-111 (2) and (5) (and (6), (7) folded in) (QA fix series 10 of 10, trust and races). No canon
change: this release defends the module's authority model, not a PF1.5 rule. **No macro to re-paste.**

- **A forged pip or off-hand write is put back (TD-101 (a), F-A-11).** A player's direct write of their own creature's action
  pips or off-hand budget is adopted by no client; the active GM rewrites its own record and whispers who wrote what (once per
  write). With no GM connected nothing repairs it. The stun-lock flag has no hydrator and is overwritten at the next sync (noted).
- **The GM keeps its own spends (TD-101 (b), F-A-09).** The GM no longer hydrates the echo of its own write, so two quick spends
  and a third at the first echo all stay spent.
- **A spend that raced the turn start lands after it (TD-101 (c), F-A-10).** A player's spend relayed for the creature whose turn
  start is still pending waits for it on the combat's queue instead of being overwritten by the reset.
- **The GM keeps the task record (TD-101 (d), F-D-22).** A player's Continue is done by the GM's client (it spends the action,
  records the round and writes the progress); readiness comes from that record; a hand-edited `roundsCommitted` or
  `readyToResolve` is put back within a second and the GM told once; a Resolve on forged progress is refused. A task from before
  this release adopts its rounds once. A player's Continue with no GM connected is refused with a notice. The old readiness
  check (`baphTaskReadinessCheck`) is retired; `getTask` gives a GM the `commits` record.
- **`createTask` checks its public metadata (TD-101 (e), F-D-07).** `metadataPublic` naming `dc`, `roundsRequired`, `trapName` or
  `metadataHidden` is refused with a notice naming the field, and nothing is written.
- **One weather post per day (TD-101 (f), F-D-08).** Two date-change fires in one tick post once; only the active GM posts.
- **The GM hears a turn move (TD-101 (g), F-3).** A player's jump, rewind or advance of a creature they do not own whispers the
  GM once, naming both ends; their own End Turn and every GM move are silent. Nothing is blocked or reverted.
- **The sheet's Dazzled box says what a click does (TD-111 (2)).** While Blinded holds Dazzled's −1, the box reads checked, dimmed
  and titled "suppressed"; a click removes Dazzled, as the title says. The old table rule "toggle Dazzled from the HUD, not the
  sheet, while Blinded" is lifted.
- **Fatigue on fatigue (TD-111 (5), (6), (7)).** A Fatigued still carried by a buff or an item after the Exhausted escalation is
  named on the chat line and in one GM whisper (nothing is deleted); two quick applies open one dialog; a creature deleted while
  its dialog is open is refused with a notice.

### v2.49.0 — What the Roll Carries

TD-100 (a) to (d) with rider TD-110 (a) (QA fix series 9 of 10). No canon change: the rules were already written
(Perception is a class skill for everyone, fatigue on fatigue makes Exhausted, Blinded overrides Dazzled). **No macro to
re-paste.**

- **The Perception +3 reaches the roll (TD-100 (a), F-D-01).** With the setting on, a creature with at least one Perception
  rank now rolls pf1's own `+3[Class Skill]`, and its sheet, `getSkillInfo` and roll data agree with the roll. It applies to
  every creature, characters, NPCs and monsters alike; a creature with 0 ranks gains nothing, and one already class-skilled
  keeps its single +3. The setting is a hook on `pf1AddDefaultChanges` now, so turning it on needs no reload.
- **The hint and the audit (TD-100 (b), F-D-16).** The setting's hint says "every creature". `game.baphometSkills.auditPerception()`
  lists the characters whose own class, race or feat items do not grant Perception, whatever the setting says, and its card
  begins with the setting's state (it also returns `settingOn`). It stays read-only and GM-only.
- **Fatigue on fatigue asks the GM (TD-100 (c), F-C-04).** Applying a Ledger Fatigued to a creature already carrying pf1's
  Fatigued opens a dialog for the GM, **Exhausted** by default or **Leave Fatigued**. Exhausted sets pf1's own Exhausted,
  removes the Ledger Fatigued buff and posts one line; Leave changes nothing; a player is told the GM decides. Never
  automatic. The v2.45.2 refusal on an Exhausted creature stands. A new fatigue *source* arriving through a buff or effect is
  not prompted (docketed).
- **Dazzled stops costing −1 on attacks while Blinded (TD-100 (d)).** A creature with pf1's Blind or the Ledger's Blinded
  does not take Dazzled's −1 on attack rolls for as long as the blindness lasts; the Dazzled status, its icon and its source
  stay, and the penalty returns when the blindness ends. Dazzled's −1 on sight-based Perception stays the GM's.
  `game.baphometConditions.dazzledCanary()` reports whether the suppression can work; it never fixes anything.
- **A Pounce through a gate leaves the routine paid (TD-110 (a)).** A Pounce that passes the Boss Action, Nauseated or
  no-action gate no longer leaves the creature's routine unpaid, so its next member use is a free routine roll, as the
  Pounce card says.

### v2.48.2 — What the Line Lists

TD-99 (a) to (g) with rider r1 (QA fix series 8 of 10). No canon change: ruling #1 (a repeat is any roll beyond an item's
listed count, costs one action with MAP and ends the routine) has been in canon since 2026-10-11. **One world macro to
re-paste:** Charge — open the existing macro, replace its command, keep its id and owner (see the v2.48.2 sync note in
`macros/README.md`, `SYNC_STAMP` `2026-11-02`).

- **A monster's routine is what its line lists (TD-99 (a), (b)).** Each routine-member item has a listed count: pf1's own
  full-attack count (a "2 claws" `custom` item lists 2, a bite 1; the BAB iteratives are subtracted for a `standard` or
  `advanced` item), or the GM's override. The module counts rolls per item: rolls up to the listed count are the routine
  (one action for the whole routine, no MAP); every roll beyond is a repeat Strike at one action with MAP, and the first
  one ends the routine, so every member used after it is a Strike with MAP. A "repeat" is no longer "the item was used
  before": a two-claw item rolled in two uses is not a repeat, and a mis-built three-for-one item is not a free routine.
  A use that straddles the count is priced roll by roll. The GM sets a count with `game.baphometActions.setRoutineCount(itemUuid,
  n)` (pf-content familiars' "Claws" list 1 in their data; `null` removes the override) and reads one with `routineListed`.
- **Vital Strike and Charge on a natural take MAP (TD-99 (c)).** A declared Vital Strike or Charge on a routine member is a
  Strike at its position in the turn (it used to take none), counts as a swing, and uses up one roll of its item's entry;
  it still costs 2 actions and never pays the routine.
- **Pounce (TD-99 (d)).** The Charge macro now notices a feat named *Pounce*. A pouncer's Charge with a routine member rolls
  that item's whole line, +2 on every attack of that use, for 2 actions in all, and pays the routine for the turn without
  closing it: the rest of its attacks this turn are free routine rolls with no MAP. The +2 belongs to the Charge's own use
  only — when the line is split across items (claws, bite, rakes as separate items), the GM adds the +2 by hand to the
  others, and the GM card says so. A creature without the feat charges as before: one attack.
- **The swing count and the routine survive (TD-99 (e), (f)).** They ride the pip flag now: a GM reload mid-turn keeps the
  swing count, the paid routine, a closed routine and each item's rolls; a player's records reach the GM with the player's
  spend, or alone when the use cost nothing. A GM's manual pip reset keeps MAP and the routine (a GM adjusting actions
  does not reset MAP), and switching MAP tracking off and on changes nothing — the count keeps running, only the penalty
  stops. The GM sees the swing count on the action panel (a "Swings" button, GM only), clicks it to correct it, or calls
  `game.baphometActions.setSwings(combatantId, n)`; `routineState(combatantId)` reads the records.
- **A Strike before the turn start lands (TD-99 (g)).** An attack rolled right after Next Turn, before the module has started
  the turn, no longer takes the previous turn's MAP and is no longer dropped from the new turn's count.
- **The accessor tells the truth (r1).** `isQualifyingBundle` gains `keepsFullAttack`, the Full Attack dialog's real decision
  (a natural with BAB-iterative extras says `qualifies: true` but keeps no Full Attack button); `qualifies` is unchanged.

### v2.48.1 — Spell It Out

TD-108 (a), (b), (c), (h), (i) with riders r1 and r2. No canon change: every refusal the GM meets now says why. **Two world
macros to re-paste:** Withdraw (every player) and Boss Action (GM-only) — open the existing macro, replace its command, keep
its id and owner (see the v2.48.1 sync note in `macros/README.md`, `SYNC_STAMP` `2026-11-01`).

- **A creature that cannot act is told so (TD-108 (a)).** On its own turn, a Paralyzed, Dazed, unconscious or otherwise
  no-action creature's attack, spell or consumable is toasted with the condition ("cannot act"), the GM gets one card naming
  it, nothing is charged and the roll is never blocked; the GM rules. It is checked before Nauseated, so a creature both
  Paralyzed and Nauseated is carded once, as Paralyzed. The §14 card reads "Not charged (Paralyzed)", and the action panel's
  Spend buttons name the same condition. A creature merely out of actions still hears "no actions left".
- **Withdraw refuses such a creature (TD-108 (b)).** A creature that cannot act at all, even one stricken mid-turn, is
  refused with its condition named; nothing changes and its pips stay for the GM.
- **One voice (TD-108 (c)).** The module explains every Withdraw refusal once: the condition, "needs at least one normal
  action; you may Move", or "had no remaining actions to spend — nothing changed". The macro no longer adds its own line.
- **A Haste action lost at the turn start stays lost (TD-108 (h)).** A Hasted creature that starts its turn unable to act
  loses the Haste action with the rest; if the condition ends mid-turn the action is not handed back (the pip reads "lost
  (incapacitated at turn start)"). The next turn start gives it back. A condition that lands mid-turn still only suppresses.
- **The token tooltip follows the buff (TD-108 (i)).** A Ledger condition's tracking effect is renamed with the buff on
  every Stunned pay-down or adjust and every tier change, so the tooltip shows "Stunned 12" where the sheet does. A buff
  already stale keeps its old name until its next change.
- **A forgotten Boss Action expires (r1).** The declaration now carries its combat and round. An unused one is dropped,
  silently, after more than a round or in another combat, and is cleared at the boss's own turn start. A comment and the
  v2.48.0 development note were corrected, an unreferenced constant was removed, and the Fleeing hold button does nothing
  on a creature with no Fleeing (r2).

### v2.48.0 — Out of Turn

TD-98 (off-turn casting, items 1 to 5) with R-2 and rider r1. No canon change: Michael's off-turn policy of 2026-10-11
reaches the one branch of the spend hook that still said "not charged". **Two world macros to paste:** Boss Action
(GM-only) and Administer Potion (every player); nothing is re-pasted (see the v2.48.0 sync note in `macros/README.md`,
`SYNC_STAMP` `2026-10-28`).

- **One off-turn cast rule (TD-98 items 1 to 3, F-A-16, A6, A7).** Off turn, every spell that is not already an immediate
  spell, and every consumable (potion, scroll, wand, staff, poison, drug, rod, other), spends the general Reaction and no
  action — never a Combat Reflexes pip. A counterspell is an off-turn cast, so it is covered with no Ready tracking. With
  no Reaction left the use is warned and carded and never blocked; a successful spend posts nothing. A creature that is
  Delaying is off turn and pays the Reaction like any other.
- **A refusal says so to the GM (R-2, Q5).** Every refusal where the Reaction was asked for and was not there — an off-turn
  spell or consumable, an immediate spell on turn or off — toasts the caster as before (a consumable "use" instead of
  "cast") and posts one GM-whispered card naming the item and why (the gate's reason, else "none left"). No card while no GM
  is connected.
- **Boss Action (TD-98 item 4, R-3a).** The GM-only macro declares a Legendary or Lair action for the selected creature; its
  next action use, on turn or off, charges nothing (no action, no Reaction, no Combat Reflexes pip) and cards the GM. The
  declaration is spent on whatever the next use is. Legendary warns, and never refuses, when the creature cannot act fully or
  is on its own turn; Lair checks nothing.
- **The `reactionFree` item flag (TD-98 item 4, R-3b).** A GM-set boolean flag on a spell or consumable (sheet: Advanced,
  Boolean Flags): the item never spends the Reaction. Off turn its use charges nothing and cards the GM; on its own turn an
  immediate spell carrying it charges nothing and cards the GM too, while any other use still costs its actions. For a
  contingency or a Legacy ability's spell.
- **Administer Potion (TD-98 item 5, R-4, Q6).** The giver uses a potion or oil on its own turn at a cost of three actions
  (draw, kneel, administer), with three normal actions free (the Haste action does not count); the chat says so and that it
  provokes. Off turn or short of actions it refuses and nothing is used or charged.
- **Table note (Q2).** An off-turn scroll is legal only if it was already in hand; the module charges the Reaction either
  way and the GM rules.
- **Two stale lines corrected (r1).** The v2.37.7 entry's "off-turn consumable use is still not charged" and the v2.41.0
  entry's "Fleeing is not automated" each gain a closing note pointing at what changed.

### v2.47.1 — The Turn After

TD-97 (the countdown rules) with rider r1 (F-C-12). No canon change: the rules were ruled on 2026-10-11 and this release
carries them into the end-of-turn engine. No macro changes; nothing to re-paste. Council-verified on the dev server
(run `20261025-170722`, runtime 83/83) and at the table (nine checks) 2026-10-27; shipped 2026-10-28.

- **A fear gained on your own turn waits a turn (TD-97 item 1, C-21).** A Frightened or Fleeing whose tier rises during
  its own creature's turn is stamped with that turn (`appliedAt`, written inside the same buff update) and the end of that
  turn skips the −1, with no chat card. One gained on another creature's turn, or while its creature is delaying, pays at
  its creature's next end. Nothing is stamped outside combat. Previous Turn puts the old stamp back (T-1).
- **Morale Fleeing holds (TD-97 item 2).** `apply(actor, 'fleeing', tier, { hold })`, `setHold(actor, 'fleeing', bool)`
  and the panel's ∞ button keep a Fleeing at its value through every turn end, with no card. `listActive` reports `hold`.
- **Stunned shows and adjusts what is left (TD-97 item 3, F-C-05, C-47).** `getTier`, `listActive` and the panel read the
  countdown; each pay-down renames the buff and posts one card ("Stunned 12"); `adjust(actor, 'stunned', delta)` writes the
  countdown directly, never restarts the stun, and removes it at or below 0. A rewound pay-down gets its name back.
- **Haste is lost last (TD-97 item 4, B8).** A Stunned or other loss above 3 locks the Haste action after the three normal
  ones (drawn "Bonus action — lost (Stunned)"; `getState().bonusLocked`). The turn start records the actions the creature
  had, and the Stunned pay-down is that many (Stunned 4 on a Hasted creature is paid off at its end). A GM joining mid-turn
  counts 3.
- **A translated fear ends with its source (TD-97 item 5, A7).** A Frightened or Fleeing the translator made is released
  when its source status ends, at or below the translator's value; one the GM raised above it is kept (`tier-changed`).
- **pf1's Shaken goes with its Frightened (r1, F-C-12).** A Frightened or Fleeing made from pf1's condition toggle clears
  that toggle when it ends, unless another Ledger buff still carries a mark from the same status.
- **An inactive Frightened stays inactive (T-7).** The end of turn reads active buffs only; a pay-down no longer
  re-activates an inactive Frightened.
- The Frightened and Fleeing descriptions no longer say "not yet enforced".

### v2.47.0 — Can You React?

TD-96 (the reaction gate) with its riders r1 and r2, TD-103(b) and TD-106(a). One live answer to "can this creature
react?" read where a Reaction or a Combat Reflexes pip is spent, clicked or drawn, and the rules ruled on 2026-10-11 that
hang on it. No canon change. **Four world macros to re-paste:** Withdraw, Delay, Ready and Total Defense (see the
v2.47.0 sync note in `macros/README.md`, `SYNC_STAMP` `2026-10-24`).

- **The reaction gate (TD-96 items 1 to 4, F-A-07, F-A-23, F-C-15).** `_baphReactionGate` reads, live: Stunned; the
  no-action set (pf1 Paralyzed, Unconscious, Dying, Stable, Asleep, Petrified, Dazed, Cowering; Ledger Paralyzed and
  Fascinated); Ledger Nauseated; and, for the Reaction only, "your first turn has not started" in a started combat
  (Uncanny Dodge excepted, read strictly: a flag stored `false` no longer counts). A gated Reaction or jade pip draws
  locked with the reason on both seats; a player's click toasts the reason and changes nothing; a GM's click still works,
  with one override warning; a GM reset no longer lets a stunned creature's Reaction be spent. An off-turn attack or
  reaction spell that finds a gated pool is warned with the reason and not charged. While the no-action set holds, every
  action pip is refused and drawn locked, a status applied mid-turn included. `getState` gains `reactionGate` and
  `reflexGate`.
- **Nauseated (TD-96 item 3).** Its Reaction and Combat Reflexes pips lock; an on-turn attack, spell, scroll, wand or
  staff is warned, carded for the GM and not charged (the roll proceeds); a potion is still charged. Its card text no
  longer says "not yet enforced".
- **Combat start (TD-96 item 5, F-A-04).** The start refills every combatant (actions, Reaction, jade pips, swings) before
  the first creature's turn, leaving a Stunned creature's countdown, locks and gated Reaction alone. An attack, spell or
  consumable before `startCombat()` charges nothing. Reset Encounter is not a start and changes nothing.
- **Haste and Withdraw (TD-96 item 6, F-A-05).** The Haste pip is spent first, the action panel's Spend 1 included; a
  spent Haste pip is not re-granted by a buff off and on, a revoke and grant, or the setting before the creature's next
  turn start. Withdraw needs a normal action: the Haste pip alone refuses with a warning, and a paid Withdraw still zeroes
  the Haste pip.
- **The jade spent count is stored (F-A-06).** A Dex dip and regrow no longer hands back a spent Combat Reflexes pip,
  in the tracker's draw or on a reload (`reflexSpent` in the pip flag).
- **The GM follows another user's write (F-C-06, F-C-03, F-C-09).** A player's Stunned or forced Off-Guard gets its stun
  record and its Off-Guard from the active GM; a Stunned item deleted from the sheet takes its Off-Guard with it; an
  inactive Ledger buff counts in no Off-Guard or translator read (a pf1 `blind` arriving over an inactive Blinded is
  translated and re-activates it).
- **The skip-dialog card says what was charged (r1).** Posted after the charge decision: "One action was charged and all N
  swings counted toward MAP", "Not charged (reason); the N swings still counted toward MAP", or, off turn, which pool was
  spent (or that nothing was, and why) with no swing counted.
- **Not enough actions (r2).** A 2-action use with 1 action left says "1 of 2 remaining"; "no actions left" is kept for
  none.
- **No GM connected (TD-103(b)).** One quiet notice per session ("No GM is connected — actions are not tracked until one
  joins"), no module GM cards, and no pip changes: the spends answer `null` and the callers read no empty pool. Delay,
  Ready, Total Defense and Withdraw stay silent on it.
- **Reverts key on the request's combat (TD-106(a)).** A refused player spend or toggle reverts against the combat it was
  made in, whatever the view or the active combat became meanwhile.

### v2.46.2 — Loose Ends

Eleven riders on v2.46.0 and v2.46.1 (TD-105 a to d, TD-104 a, b, c, d, g, the stale comments and the README). No new
rule and no canon change. **No world macro changed** (the drift check in `macros/README.md` now ignores line endings).

- **Initiative edited while a creature acts (TD-105(b), MEDIUM).** Moving the acting creature later and pressing
  Previous Turn used to read as forward (its countdown ticked and the creature stepped back to was started); moving it
  earlier and pressing Next Turn used to read as a rewind (a tick was restored and its own end never ran). The direction
  is now read against the creature's live place in the turn order: Previous Turn is a rewind, Next Turn ends it once. The
  at-table rule "edit a creature's initiative only while it is not acting" is lifted.
- **A late turn change still ends the departing turn (TD-105(a)).** A turn change the GM learned of after joining could
  skip the departing creature's end of turn. When the departing creature is recorded as started and not ended, its end
  of turn now runs once. The join itself is unchanged.
- **A pip clicked in another encounter is saved there (TD-105(c)).** A toggle in a viewed but inactive combat was never
  written. The click now saves in the combat where it was made, for the GM and, through the relay, for a player (the relay
  request carries the combat; membership and ownership are checked against it). Every other relay request still uses the
  active combat.
- **No console error at a turn repair (TD-105(d)).** The repair now tells pf1 it is the same turn, so
  `CombatPF._isForwardTime` no longer raises a `TypeError` on each client. The repair itself, its single warning and
  its `turnEvents: false` are unchanged.
- **No deprecation warning on a spell (TD-104(a)).** The wand cost reader, the reaction-spell test and the duplicate-spend
  key no longer read `ItemAction.data`; they return what they returned.
- **A broken declare macro says so (TD-104(b)).** The `pf1CreateActionUse` hook's errors now reach the console as a
  warning, once per session per distinct message, whether or not debug logging is on. The use proceeds as before.
- **The GM card tells the truth (TD-104(d), (c)).** For a skip-dialog full attack by a PC it now reads "One action was
  charged and all N swings were counted toward MAP. Adjudicate the extra attacks by hand (void them or let them stand)."
  The "not auto-tracked" sentence is gone, and so is the stale debug text.
- **The macro drift check ignores line endings (TD-104(g)).** CRLF is normalised to LF on both sides in
  `macros/README.md`, so a Windows checkout no longer reports DRIFT on identical text.
- **Comments.** The Vital Strike doubler banner names `{ actorUuid }`; comments that named the retired render path,
  `_maybeResetForNewTurn`, `_handleAutoDecrement` or `_getBreadcrumbCombatant` as current describe the turn engine;
  `condition-overlay.js`'s header now says its entries are history. Only comment lines changed in `applyCondition` and
  `_baphEngineApplyBody`.
- **README.** The Installation table lists `delay.js | Delay`.
- **Accepted as they are (Q5).** The round-0 ledger wipe, the forfeiter whisper prefix, and `started` recorded after a
  turn start whose writers swallowed their own errors. No code change.
- **Withdrawn (R-2 (i), Fable 2026-10-22).** Seeding the join's chain from the ledger's current creature would have made
  the GM's next Next Turn end the creature whose turn ended unseen and skip the one that acted; the join stays as it was.

### v2.46.1 — Once Per Round

Six items from the v2.45.0 QA sweep plus the Delay canon (TD-95), all from one cause: turns were detected by each
client's combat-tracker render, and the end-of-turn countdowns ran from hooks that fire only on the client that pressed
the button. Now `combatTurnChange` — which fires on every client for every real turn change — is the one trigger, the
active GM does the work, and a record on the Combat says what it has done. **One new world macro to paste:** "Delay"
(`macros/delay.js`; no other macro changed). `macros/README.md` has the steps and the drift check.

- **Next Turn clicked twice moves twice (F-A-01, HIGH).** Two quick Next Turns on the GM could start a turn flip that
  never ended: every flip was a full turn start, countdowns landed on the wrong creature, and the combat could end on the
  wrong turn in the database. Turns are now handled once each, in order, on one queue per combat. A Combatant write that
  carries a stale turn — the module's own, or anyone's — is put back within a round trip, with one GM console warning
  (`turn repaired: …`), no turn start, no countdown and no ledger change.
- **A turn a player ends pays its countdowns (F-A-02 / F-C-02, HIGH).** Frightened and Fleeing go down 1 and the Stunned
  countdown pays down, on the GM, whoever pressed Next Turn. Nothing runs on any other client.
- **Previous Turn undoes the countdown and says so (F-C-08, Q3).** It restores what the departed turn's end paid —
  Frightened, Fleeing and the Stunned countdown (with its stamp exactly as it was) — where the live value is unchanged
  since, leaves any value that was edited by hand, and whispers the GM once: `Rewind — <creature>`, then
  `<Condition> restored to <n>` or `<Condition> left at <n> — changed since the turn ended`. Next Turn then pays it once. No turn starts
  on a rewind: nothing refreshes and no spent pip comes back. Across a wrap it also reverses the forfeits made there.
- **A GM who joins starts the turn that began without one (F-A-03, Q4).** With no GM connected the game is paused: a
  player's Next Turn starts and ends nothing. When a GM arrives, the current creature's turn starts once; no end of turn
  is replayed. A GM reload in the middle of a turn refreshes and refunds nothing.
- **Delay (H:40, A2, F-A-15; Q2).** The new "Delay" macro marks the creature as delaying and passes its turn: no
  countdown yet, no second refresh when it acts later in the round (the GM moves its initiative by hand), and the
  countdown runs once, when the delayed turn actually ends. A creature still delaying when the round wraps forfeited its
  turn: the countdown runs then, its initiative is untouched, and it starts the next round at its place with one refresh.
  A creature moved after the current one no longer gets a second refresh, and a rewind refreshes nobody (A-12, A-13).
- **The GM may look at another encounter (F-A-08, Q5).** The engine works on the active combat
  (`game.combats.active`), not the combat a client is viewing: while the GM views another encounter a player's spend in the
  active one is accepted and its turns start and end on the GM. The tracker's pips, the action panel and the task widgets
  still follow the combat being viewed. `task-tracker.js` is unchanged.
- **The dead `pf1PostTurnChange` listener is gone.** pf1 11.11 has no such hook (P1). The `combatTurn` and `combatRound`
  listeners and the dedupe Set went with it.
- **The turn ledger.** One Combat flag, `flags.baphomet-utils.turnLedger`, written only by the active GM and always
  awaited, records each turn start, each turn end (with the changes it applied), the Delay marks and the current
  creature, for the current round, the one before it and any round a rewind stepped back from.
  `game.baphometActions.turnLedger(combatId)` returns a deep copy on every client; `game.baphometActions.declareDelay(combatantId)`
  is the Delay macro's request. A combat begun before this release has no ledger: it is seeded, not
  started, when the GM loads.
- **Trap 4 is lifted.** The v2.37.0 constraint that kept `_advanceTurnSeq`, the `advanced` guard,
  `_turnSeqTrack` and the off-hand staleness key byte-unchanged is lifted by name: the render no longer starts turns, the
  first three are removed, and the turn-start body moved unchanged into the engine (`_resetForSeq` stays as bookkeeping;
  the off-hand `(round, activeId)` key is unchanged).
- **Documentation.** This entry, the version header and blurb above, the header comments of `action-tracker.js` and
  `condition-overlay.js`, and `macros/README.md`.

### v2.46.0 — One Swing

Seven items from the v2.45.0 QA sweep and the Cleave canon of 2026-10-11, as clarified 2026-10-15. The big one: from
base attack bonus 6, one Vital Strike used to make two doubled-dice attacks and one Two-Weapon Fighting press four
attacks for one action. **Re-paste the four world macros** (Vital Strike, Charge, Cleave, Two-Weapon Fighting) from
`macros/` after updating, in place, keeping each macro's id and owner; `macros/README.md` has the steps and the drift
check.

- **Vital Strike, Charge, Cleave and the Two-Weapon Fighting macro make one attack each (F-B-01).** The macros call
  `item.use({ skipDialog: true })`, which rolls the whole attack list, base-attack-bonus iteratives included. The module
  now forces a declared use down to a single attack at any base attack bonus; an undeclared use is untouched. A world
  macro that has not been re-pasted still gets its single attack and its cost.
- **A Cleave takes the dropping Strike's bonus (Cleave canon).** It carries that Strike's Multiple Attack Penalty, Power
  Attack and a Charge's +2, and never counts as a swing; a Cleave before any attack this turn carries nothing. Bonuses
  that depend on the target (flanking, favored enemy, bane, a prone target) are not carried: the Cleave macro skips the
  dialog, so the player and GM recheck them against the new foe.
- **A Cleave is once per round (Cleave canon).** From the start of the cleaver's turn to the start of its next, off-turn
  Cleaves included; another creature's turn does not reopen it. The Cleave macro refuses a second before it rolls unless
  the cleaver has Great Cleave. `game.baphometActions.cleaveState(actorUuid)` reads the count. The count is per client and
  forgotten on a reload. A world Cleave macro not yet re-pasted cannot refuse; the module warns once in the console.
- **A Charge reads `2[Charge]` (F-A-24).** The Charge's +2 is pf1's own Charge term and no longer rides in the
  `[Secondary Attack]` field. The −2 AC buff is unchanged.
- **Twin monsters no longer share one twin's declaration (F-A-20).** The Vital Strike, Charge, Cleave and Two-Weapon
  Fighting intents name their actor by uuid, so an unlinked twin's Strike is an ordinary Strike while the other twin
  declares. The Two-Weapon Fighting macro finds its combatant by uuid too.
- **The skip-dialog GM card also reports a per-call skip (F-B-15).** A character's multi-attack Strike made with
  `item.use({ skipDialog: true })` posts the card whether or not the client setting is on.
- **The world macros carry current headers (F-B-14).** All four are re-pasted from `macros/` with a new sync stamp and
  no stale paths.
- **pf1 deprecation warning (pf1 deprecation).** The action-cost read of a spell's action no longer reads the deprecated
  `ItemAction.data`; the cost is unchanged.
- **Documentation.** This entry, the version header and the blurb above, and `macros/README.md`.

### v2.45.2 — Errata

Eleven items from the v2.45.0 QA sweep, plus TD-71 (e): one wrong number at the table, Blinded brought to canon, and
card text. Nothing structural.

- **A crit threat that is never confirmed no longer swallows the next attack's MAP (F-B-02).** A maneuver's natural 20,
  a ×1 weapon, or any threat with the pf1 "confirm critical hits" setting off used to arm the confirmation, so the
  creature's next attack, even an attack of opportunity on another turn, was taken as the confirmation at the old MAP
  and not counted. Only a threat pf1 will actually confirm arms it now.
- **Blinded is Off-Guard only (canon, 2026-10-11).** The Ledger Blinded buff no longer writes −4 AC; with Off-Guard it
  cost −6, and now costs −2 AC and CMD. Existing Blinded buffs are rebuilt at the first GM load. The card says what the
  GM applies by hand (miss chance, terrain, Perception).
- **Clumsy, Enfeebled and Stupefied go to 6 (A6).** Asked for more than 6, the tracker applies 6 and whispers the GM to
  apply the rest by hand. Frightened and Sickened still stop at 4.
- **Fleeing takes the longest panicked source (F-C-11, TD-71 (e)).** Panicked buffs of different lengths give the
  longest, and a Panicked condition toggle with a duration sets Fleeing's length too.
- **Fatigued never downgrades Exhausted (F-C-04).** A Ledger Fatigued on an Exhausted creature is refused with a
  notice and writes nothing, so Exhausted stays on. *(Since v2.49.0, a Fatigued applied to a creature already Fatigued
  asks the GM instead, Exhausted by default; see v2.49.0.)*
- **Card and label text (F-C-13).** "1 action" and "lose 3 actions … the other 4 carry over" read correctly; the
  Confused, Deafened and Stunned texts and the Stunned registry label are corrected; a resolved Panicked card names
  Panicked once; and an unmarked Frightened's kept-removal log gives the right reason.
- **The condition cards state canon (new-ruling cards).** Blinded, Nauseated, Fatigued, Frightened and Fleeing say what
  the table rules, and tag every rule the tracker does not yet enforce "(not yet enforced — the GM applies it)" or
  "table-adjudicated, not enforced". Off-Guard's card is unchanged. Nauseated's dead −20 attack change is gone; no
  numbers move.
- **An action taken with none left tells the GM (F-A-18).** On a creature's turn at 0 actions, an attack, spell,
  consumable or auto-spent skill charges nothing, shows a warning on the acting screen, and whispers the GM a card to
  rule on, including voiding the result. The roll is never blocked.
- **Climb, Swim and Fly stop auto-charging (F-A-19).** They are no longer in the default Skill Auto-Spend Allowlist, and
  the first GM load removes them from the world's list once. Acrobatics, Stealth and Ride still charge 1.
- **Skill warnings show on screen, with Craft added (F-A-17).** Craft joins Diplomacy, Disguise, Linguistics and
  Profession as "cannot be used in combat"; the warning and the Disable Device notice now show on screen and appear
  even with skill auto-spend off.
- **Documentation.** This entry, the version header and the blurb above.

### v2.45.1 — Odd Jobs

A patch of plumbing fixes from the v2.45.0 QA sweep. Each one restores behaviour the module already claims; no rules
change.

- **The Weather Config panel works with auto-post off (F-D-02).** It used to fail to open, and its own toggle broke it.
  The toggle now reads OFF, flips to ON and back, and the panel stays open.
- **Deleting a combat no longer jams player task requests (F-D-03).** Delete a combat while the GM's approval window was
  open and every later request was held back until the GM reloaded. The window's slot is now released.
- **Expired task requests are skipped (F-D-04).** A request older than 70 seconds is no longer shown from the queue or
  approvable, and spends nothing. The GM gets a short notice; the player is not messaged a second time.
- **The HUD condition panel on a monster token stays on that token (F-C-01).** From the second click on, it used to
  write to the world actor, so every token of that monster inherited the condition.
- **A declined task request shows its skill as plain text (F-D-05).** The *Task Request Declined* whisper no longer
  lets a player-typed skill name become markup.
- **Spending zero actions is quiet (F-A-12 / F-B-06).** A player's zero-cost spend no longer shows "The GM could not
  process this action — it was undone." It does nothing and sends nothing.
- **A fractional or negative action count is refused (F-A-14).** `spendAction` with 1.5, '2' or a negative count now
  returns false on every client and spends nothing.
- **Dropped d20s no longer get crit labels (F-D-10).** A discarded 20 or 1 on a keep-high or keep-low roll is ignored.
- **A task with no DC cannot be resolved (F-D-06).** Resolving it spends no action and rolls nothing; the GM is told to
  set a DC first.

### v2.45.0 — Every Roll That Uses It

Canon says a penalty to an ability reaches every roll that uses that ability. Clumsy, Enfeebled and Stupefied skipped
the ability checks, and Enfeebled took its penalty on Fortitude, which uses Constitution. This release brings the three
to canon.

- **Clumsy X also costs −X on Dexterity ability checks and on initiative.** Initiative follows the Dexterity check, so
  it is lowered once. AC, and through AC CMD, are unchanged.
- **Enfeebled X also costs −X on Strength ability checks and on CMD, and no longer on Fortitude saves.** Fortitude
  uses Constitution. Melee attacks and combat maneuvers, melee and thrown weapon damage, Str-based skills and carrying
  capacity are unchanged.
- **Stupefied X also costs −X on Intelligence, Wisdom and Charisma ability checks.** An attack roll that uses a
  mental ability still takes −X from the GM, by hand; nothing is written for attacks.
- **The three cards say so.** Each condition's card names the new rolls (Enfeebled's no longer names Fortitude).
- **Different conditions still stack, each once.** Frightened's penalty on ability checks and initiative adds to
  Clumsy's, Enfeebled's and Stupefied's.
- **Existing conditions are rebuilt silently at the first GM load.** An Enfeebled buff written by 2.44.2 loses its
  Fortitude penalty and gains the Strength-check and CMD penalties; nothing is posted to chat.
- **Documentation.** The 2.44.2 entry below now says the shared-actor warning shows on the screen of whoever made the
  attack, not on the GM's.

### v2.44.2 — Which Goblin Swung

The action tracker found "the combatant for this actor" by the actor's id, which every token of an unlinked monster
shares. In a fight with duplicate monsters the wrong one paid. This release finds each combatant by its own identity.

- **Two tokens of the same monster are charged separately.** A goblin's attack, skill roll or Reaction now comes out of
  that goblin's own row, not the first matching goblin's. A stunned goblin's sibling is no longer charged against the
  stunned one's pips.
- **Haste lands on the right token.** A Haste buff on one goblin grants that goblin's bonus pip and not its twin's; a
  buff on a character reaches every token of that character in the combat.
- **The task widget refreshes the right token.** A task update on one goblin no longer lands on its twin, and a
  character's second token is refreshed with the first.
- **The Multiple Attack Penalty crit confirmation and the attack-of-opportunity box follow the same rule.** One twin's
  crit confirmation, an open AoO tick, and the 500 ms duplicate-use guard no longer collide with the other twin's.
- **Two tokens of one character in the same combat are told apart by which token is selected.** The selected token pays.
  Off-turn, with neither or both of that character's tokens selected, nothing is charged and one warning shows on the screen of whoever made the attack — the player's, for a
  player's attack, not the GM's
  ("two combatants share this actor and no single one of its tokens is selected"). On the character's own turn with
  no token selected, the current combatant pays, as before. No roll is ever blocked.

### v2.44.1 — Whose Turn It Was

A turn the GM's client picked up in the middle (after a page reload, or a GM joining mid-combat) was treated as
already started, so none of its turn-start state was rebuilt; and a stun's same-turn guard compared an array position
that an initiative change can move. This release fixes both and closes a silent gap in the off-turn attack warning.

- **A GM reload mid-turn no longer skips that turn's countdowns.** The turn is still recognised as current, so its
  end-of-turn pay-downs run: a stunned creature no longer loses an extra turn, and Frightened and Fleeing no longer
  freeze for a turn. A GM joining mid-combat takes the same path.
- **An action pip lost to a condition stays lost across a reload.** The turn's condition lock is now saved with the
  pip state and read back, so a reload no longer lets Slowed, Stunned or Nauseated hand the pip back.
- **An initiative change mid-turn no longer lets a fresh stun pay down at once.** The guard now names the creature and
  the round instead of its position in the turn order; a stun recorded by the previous version is still read.
- **Every off-turn attack with no Reaction left now warns.** The warning names the weapon, or says *Stunned* while the
  creature is stunned; the Combat Reflexes attack-of-opportunity warning gains the same Stunned wording. Nothing is
  charged and the roll is never blocked, so the GM decides.

### v2.44.0 — The Lost Round

A PF1 stun became Stunned 1 and the panel stopped Stunned at 4, so a stunned creature lost almost nothing and kept
every reaction. This release makes a stun cost what canon says, removes the cap, and takes the Reaction away.

- **A PF1 stun converts at Stunned 3 per round of its duration.** A 2-round stun is Stunned 6, a 1d4-round stun is
  Stunned 3 to 12 (the dice are read from the stun's own effect, never re-rolled), and a stun with no stated duration —
  the token HUD toggle — is Stunned 3. This holds for a pf1 buff and for a pf1 condition toggle that carries a
  duration. The same condition from two sources takes the highest, never the sum.
- **Stunned has no cap.** The panel offers 1–12; a larger value set by a buff or the API is kept, counts down three
  at a time, and shows on the row (*Stunned 15*).
- **A stunned creature cannot take reactions.** While its Stunned value is above 0 its Reaction and Combat Reflexes
  pips (its attacks of opportunity) are locked — at once if the stun lands off-turn, and still locked when its turn
  starts. When the stun ends they come back, minus any it had already spent. An immediate-action spell while Stunned
  warns the GM and leaves the call to them.
- **A stun from the HUD toggle clears its icon when it ends**, so the next round's stun registers. A stun from a
  buff is never cleared by the module; the buff expires on its own.
- **The Stunned card** now says the creature cannot take reactions.
- **Housekeeping.** Removing a condition by a key the panel no longer has (Drained, Persistent Dmg) deletes the buff
  quietly instead of throwing; a buff whose effect has already expired counts as having no duration; the reference
  doc now describes Uncanny Dodge's flag; stale comments and an unused helper are gone.
- **API.** `game.baphometActions` gains `syncStunLock(actor)` (active GM only), which the condition code calls after
  every change to the Stunned countdown.

### v2.43.0 — The Number on the Card

Canon says Clumsy 2 is −2 to AC; the module lowered Dexterity by 2, which moved AC by about 1. This release
brings Clumsy, Enfeebled, Stupefied, Fatigued and Fascinated to canon, makes every AC penalty reach CMD, and
corrects the cards that told players rules canon does not have.

- **Clumsy X, Enfeebled X, Stupefied X now cost −X on the rolls, not on an ability score.** Ability scores and
  modifiers are untouched, and none of the three touches ability checks or initiative.
  - **Clumsy X** — −X to AC (and so CMD), Reflex, Dex-based skills, and ranged and thrown attacks. A finesse
    melee attack and damage that uses Dexterity take −X from the GM, by hand. It stacks with Off-Guard.
  - **Enfeebled X** — −X to melee attacks, melee and thrown weapon damage, Fortitude, Str-based skills, and
    carrying capacity as if Strength were X lower; a combat maneuver, a natural attack and its damage take the
    melee penalties through pf1's own attack and damage buckets. The −X also reaches a finesse melee attack
    (the GM's call); a composite bow's Strength damage is the GM's.
  - **Stupefied X** — −X to spell DCs, Will, and Int-, Wis- and Cha-based skills. An attack roll that uses a
    mental ability takes −X from the GM. The PF2 *"DC 5 + X flat check to cast"* line is gone.
- **Fatigued is PF1's.** It writes nothing itself: applying it sets pf1's own Fatigued (−2 Str, −2 Dex), and
  removing the Ledger's clears that status only if the Ledger set it. The PF2 −1 AC and −1 to all saves are gone.
- **Fascinated is on or off**, with −4 to Perception (once, not twice). Other reactive checks, such as Sense
  Motive against a Bluff, are the GM's.
- **Frightened and Sickened now reach ability checks and initiative**, each by exactly X. **Sickened's damage
  penalty is weapon damage**, no longer spell damage.
- **Every AC penalty reaches CMD.** pf1's Cowering (−2) and Squeezing (−4) now lower CMD as well as AC; the
  Ledger's own buffs already did. Cowering is also Off-Guard; Squeezing is not.
- **The cards.** Sickened loses *"cannot eat or drink"* and *"Retch"*; Nauseated may drink a potion and loses
  the PF2 single-move line; Stupefied loses the flat check; Deafened's 20% spell failure is for every caster;
  Off-Guard is a plain −2 and a valid target for precision damage; Stunned notes it is Off-Guard; Fatigued and
  Fascinated read as PF1; Clumsy, Enfeebled and Stupefied name what the GM applies by hand.
- **Drained and Persistent Dmg leave the panel.** Neither is in canon; pf1 has its own Bleed status and ability
  drain. A buff already on an actor still applies its changes: the first GM load whispers the GMs one line
  naming each, and the GM removes them by hand. Nothing is deleted for you.
- **Existing conditions are rebuilt at the first GM load.** Every Clumsy, Enfeebled, Stupefied, Frightened,
  Sickened, Fatigued, Fascinated and other Ledger buff already on a world actor or an unlinked token is
  rewritten once to today's numbers, name and card, silently. An up-to-date buff is left alone; a Fascinated
  above 1 becomes the plain toggle; Fatigued also sets pf1's status.
- **A re-apply rewrites the card** for the new tier, and every write of a condition's changes ends with one
  more small write so pf1 carries an AC penalty into CMD at once.
- **API.** `game.baphometConditions` gains `refreshConditionChanges(actors)` and `conditionOrphanAudit(actors)`
  (GM only), and `neutralizeState()` also returns `cmdAdded`.

### v2.42.0 — Caught Off-Guard

`v2.41.0` translated pf1's statuses but left Off-Guard reading only Blinded, Stunned and Paralyzed, left
pf1's Flat-Footed, Cowering and Pinned costing a creature its whole Dex bonus, and left Panicked without its
Fleeing. This release closes all three.

- **What makes a creature Off-Guard now** — one flat −2 to AC (and CMD, as before), however many reasons
  hold: the Ledger's Blinded, a running Stunned countdown, Ledger Paralyzed; any active pf1 status that
  denies Dex to AC — Flat-Footed, Cowering, Pinned and the seven Dex-0 statuses (Dying, Helpless,
  Paralyzed, Petrified, Sleep, Stable, Unconscious); the GM's force-on toggle; and **not yet having acted in
  an encounter**. Grappled, Entangled, Fatigued and flanking are not sources. Clumsy stacks with it.
- **The first turn.** In a combat started after this update, everyone is Off-Guard until their own turn
  starts — silently, with no chat line. A combatant who joins mid-encounter is Off-Guard until its own turn;
  a creature that Delays has already started its turn, so Delay does not extend it. The mark ends with the
  combat. A combat started before the update has no marks and gives no initiative Off-Guard.
- **Uncanny Dodge.** It is pf1's item boolean flag `uncannyDodge` (item sheet → Advanced → Boolean Flags),
  and it blocks **only** the first-turn source: a Blinded or flat-footed Uncanny Dodge creature is still
  Off-Guard. Improved Uncanny Dodge never carries the flag. At load the GM is whispered a list of actors
  whose *Uncanny Dodge* item lacks the flag; the module never sets it. **An NPC whose Uncanny Dodge exists
  only in its stat-block text needs the flag added by hand** (or Off-Guard forced off).
- **Numbers that change.** Flat-Footed and Cowering now also cost 2 CMD (pf1 charged them none). Pinned is
  −4 AC, −4 CMD and Off-Guard, and keeps its Reflex and initiative (pf1's Dex cap on it is gone). A
  high-Dex creature loses a flat −2 instead of its whole Dex bonus. Every Dex-0 status keeps what pf1 does
  to it and adds Off-Guard on top. The Ledger's Blinded is unchanged.
- **Fleeing.** A new tiered condition, 1–10 (a tracker limit; a longer fear source is extended by hand from
  the panel), that counts down by 1 at the end of the creature's turn together with Frightened. A translated
  Panicked now applies Frightened 3 **and** Fleeing 3 (the card offers both: *"Apply Frightened 3 and
  Fleeing 3?"*); when the Panicked comes from an active pf1 buff with a duration, Fleeing takes that duration
  in rounds. Fleeing is not released when Panicked goes — it counts itself down. The *"Fleeing is not
  automated yet"* text is gone.
- **Pf1 registry.** The pass records which pf1 conditions carry `loseDexToAC` before it clears anything,
  clears it on Flat-Footed, Cowering and Pinned (and Pinned's Dex cap), and warns the GM — in the console and
  one whispered line — if the set pf1 ships ever differs from the ten the module expects. It warns; it
  never acts. The registry canary expects the cleared entries.
- **Stacking.** Verified, not changed: actions lost remain the largest single loss, never the sum.
- **API.** `game.baphometConditions` gains `offGuardState(actor)`, `offGuardSources()`,
  `loseDexDrift(ids)` and `uncannyDodgeAudit()`, and `neutralizeState()` also returns
  `loseDexRecorded` and `dexCleared`.

### v2.41.0 — What the Icon Means

`v2.40.0` made pf1's Shaken, Frightened, Panicked, Sickened, Stunned and Blind inert and left the GM to
apply the Ledger condition by hand. This release does that translation: when one of nine pf1 statuses
appears on an actor, the module applies the Ledger condition canon assigns it, or asks the GM first.

- **The nine rows** (canon's Translation Table). Shaken → Frightened 1; Frightened → Frightened 2;
  Panicked → Frightened 3; Sickened → Sickened 2; Stunned → Stunned 1; Blind → Blinded; Staggered →
  Slowed 1; Disabled → Slowed 1; Nauseated → Nauseated. A status appears however it arrives: the token
  HUD or sheet toggle, a plain active effect carrying the status, or a pf1 buff whose conditions list it
  (a spell's buff, switched on or created already on).
- **Auto-Translate PF1 Conditions, off (the default).** The GM is whispered one card per change naming
  the source, the pf1 condition, the actor and the Ledger condition to apply — *"<source> applied
  Shaken to <actor>. Apply Frightened 1?"* — with one **Apply** and one **Skip** for the whole card.
  Nothing is applied until the GM answers; players never see the card. Apply re-reads the actor at that
  moment: a status already gone is not applied and a Ledger condition already at or above the default is
  left alone. A card is answered once.
- **Auto-Translate PF1 Conditions, on.** The module applies the Ledger condition itself, at the same
  default.
- **The Ledger tier wins; the pf1 status is a floor.** If the actor already carries a higher Ledger
  tier, nothing is written (Frightened 3 plus Shaken stays Frightened 3, never 4, never 1, and a running
  Stunned countdown is not reset). A lower tier is raised to the default. Only the active GM's client
  acts, and only on a status that appears: a status already on an actor when the GM loads is not
  translated, and one set while no GM is online is not translated later (the player's console says so).
- **Translated once.** Frightened and Stunned count themselves down at end of turn; the translator does
  not put them back while the pf1 status stays on the actor.
- **Removal, in both settings.** When the status goes, the module removes the Ledger condition only if
  it created it, it is Blinded, Sickened, Slowed or Nauseated, its tier is unchanged since, and no other
  mapped status still holds it. From v2.47.1 a Frightened or Fleeing it made ends with its source too (at or
  below the translator's value; one the GM raised is kept); Stunned is left to count down. A condition the GM
  applied or changed is never taken away.
- **Not yet (1.7c).** *Panicked* gives Frightened 3 but **Fleeing is not automated** — the card and a GM
  whisper say so, and it is adjudicated by hand. Off-Guard is not yet derived from pf1's own statuses
  (Flat-Footed, Paralyzed, Cowering, Pinned), and Deaf, Dazzled — suppressed under Blinded since v2.49.0 — and every other status pf1 keeps are not
  translated. *(Since v2.42.0 Fleeing and Off-Guard are automated; see v2.42.0.)*
- **Ledger Paralyzed and Deafened set pf1's own status.** Their own Dex −20 and initiative −4 are retired
  as second writers; applying either from the panel or the API now also sets pf1's `paralyzed` (Dex 0,
  Str 0) or `deaf` (initiative −4) when it is not already set, and removing the Ledger condition clears
  pf1's status only if the module set it. A status a spell, a buff or the GM set on their own survives.
- **API.** `game.baphometConditions` gains `translationTable()`, `translatorLog()` (the last 50 checks,
  GM client only), `translatorIdle()` and `resolveTranslation(messageId, 'apply' | 'skip')`.

### v2.40.0 — What the Icon Says

pf1 ships its own penalties for six conditions that PF1.5 canon redefines, and they **stacked** with
the Ledger's: a token-HUD click (or a spell's active effect) that set Shaken applied pf1's −2, and the
Ledger's Frightened from the panel applied its own on top. This release makes the six inert.

- **What the six icons now do.** On every client, GM and player alike (pf1's condition registry is
  per client), `shaken`, `frightened`, `panicked`, `sickened`, `stunned` and `blind` have their
  pf1 changes emptied — and, for `stunned` and `blind`, pf1's lose-Dex-to-AC flag cleared, because
  canon replaces a lost Dex bonus with Off-Guard and the Ledger's own Blinded and Stunned already
  derive it. Each keeps its id, icon, fear-track exclusivity and context. The status is still
  set, and the icon still shows, on the actor; it just applies nothing.
- **What they do not do.** They do not apply the Ledger condition for you. Between this release and
  the condition translator (a later milestone) the GM applies the Ledger condition from the panel,
  as the relabelled icon says: *Shaken → Frightened 1 (Ledger)*, *Frightened → Frightened 2
  (Ledger)*, *Panicked → Frightened 3 + Fleeing (Ledger)*, *Sickened → Sickened 2 (Ledger)*,
  *Stunned → Stunned 1 (Ledger)*, *Blind → Blinded (Ledger)*. Nothing reads these statuses yet.
- **Every other pf1 condition is untouched** and keeps its mechanics (Dazzled — suppressed under Blinded, Paralyzed, Flat-Footed
  and the rest).
- **The pass** runs on pf1's `pf1RegisterConditions` hook, before pf1 builds the token HUD's status
  list and before Foundry prepares any world document, so a saved actor is prepared without pf1's
  penalty and the HUD shows the new names from the first load. It empties the entries in place; it
  patches no prototype and does not write to `pf1.config`.
- **A canary** checks the registry at `ready` on every client: the six must carry no changes and no
  flags, and every other entry must still carry exactly its expected changes and flags. If not, it
  warns — the GM gets a notification naming every failing condition, every client gets a console
  warning — and never changes the registry itself. `game.baphometConditions.registryCanary()` runs it
  on demand and `game.baphometConditions.neutralizeState()` reports when the pass ran.
- **Task-request decline notice (TD-66).** A declined request showed the player *"GM declined: GM
  declined."*; it now reads `GM declined.`, and a failed approval reads `Task initiation failed.`
  with one full stop, not two.

### v2.39.1 — Whose Name It Bears

`v2.36.0` moved three of the four task socket handlers (resolve/aid/readiness) onto socketlib's
verified-sender path and left the fourth — the initial request-and-approval handshake — behind,
because its emitter lived outside that goal's allowlist. **The GM now derives the task requester's
identity from socketlib's verified sender, never from a field the request payload claims.** A
role-2 client could previously edit that field to name a user who owns the target combatant, or to
name the GM outright, and the `isGM` check would wave a claimed-GM identity straight past the
ownership gate. **To be precise about what that was and was not: this is a misattribution and a
mis-scoped ownership check, NOT privilege escalation.** The handler commits nothing on its own — it
only opens a GM approval modal and waits for a human. What a forged request actually bought was a
forged name on the card the GM reads before clicking Approve, and an ownership check that validated
the wrong person; the write that follows is still the GM's own, on the GM's own authority. Now the
approval modal always names whoever really sent the request, and an ownership refusal is logged
against that same real sender — never a name the payload supplied.

Fixing the request direction also meant fixing where the GM's answer goes: approving or rejecting a
request now targets the verified requester specifically (`socketlib`'s `executeForUsers`, one
recipient), instead of broadcasting a response naming whichever user the original — possibly forged
— payload claimed. **To be equally precise here: the old broadcast was architecture, not a security
hole.** Every client received every response message regardless, but `_baphHandleRequestResponse`
already refused to act on one addressed to someone else, or that didn't match its own pending
request — so a forged response reached only its own sender's screen, and only while that sender held
a matching pending request of their own. Retiring the module's last raw, unverified socket listener
on this channel — the one the request/response pair used to travel over — means every task-socket
message baphomet-utils sends or receives is now carried on socketlib's verified path, with no
remaining exception.

Three smaller, unrelated fixes ride along:

- **Charge's −2 AC penalty now lasts through the enemies' turns, as intended.** The buff's duration
  was written with a `turn`-unit shape that pf1 silently converts to end at the end of the
  *charger's own* turn — lifting the penalty before the enemies it exists to expose him to had even
  acted. It now uses the same `round`/`turnStart` shape `total-defense.js` already used, and lifts
  at the start of the charger's *next* turn instead.
- **The §14 skip-dialog escape card no longer fires for a use the routine-tracking path already
  counted.** A GM-marked natural attack that rolls more than once while `pf1.skipActionDialogs` is
  on used to post a card telling the GM the swings were "not auto-tracked" — but since `v2.39.0` a
  marked routine member's use of that kind *is* tracked and charged correctly. The card now skips
  exactly that case and still posts for everything else (an unmarked PC natural, a weapon, an
  off-turn attack, or a declared Vital Strike/Charge).
- **A marked natural attack whose extra attacks are the BAB iterative progression no longer keeps
  the Full Attack control.** The same two refusals `_isQualifyingBundle` already applies to a
  qualifying spell or consumable — a declared extra-attack type pf1 itself marks as iterative, or a
  serialized extra-attack formula that reads `@attributes.bab` — now apply to a natural attack too,
  npc or GM-marked alike. The item is still a routine member either way; it only loses the control
  that would otherwise let it roll pf1 iteratives PF1.5 doesn't use.

### v2.39.0 — What the Routine Holds

`v2.38.1` counted and costed a monster's all-natural routine correctly, but a manufactured weapon,
a mixed (natural + weapon) routine, and a polymorphed PC's form attacks still could not join one at
all — and the first use after a routine closed was wrongly labeled a repeat. **The GM can now mark a
routine member.** `game.baphometActions.setRoutineMember(itemUuid, isMember)` marks or unmarks a
single weapon or natural-attack item (GM-only; refuses and writes nothing for anyone else, and for
anything that isn't a weapon or weapon/natural attack item on an actor); `markNaturalAttacks(actorId)`
is the one-step polymorph/wild-shape call that marks every natural attack an actor currently holds, in
one setting write; `isRoutineMember(itemUuid)` is the read-only membership check, including the case
where an unlinked token's synthetic item inherits its base actor's mark. All three are backed by a
world-scope, GM-only-writable store, and every write is serialised through one promise chain so two
marks in quick succession can't clobber each other. **A marked weapon joins the routine exactly like a
member natural**: its first use in the turn is a routine use (1 action if unpaid, 0 if paid, no MAP,
does not close the routine), and a second use is a repeat (charged per roll, with MAP). **Only a
weapon Strike that is *not* a routine member still ends the routine** — the amended reading of ruling
A. **A polymorphed PC's marked natural attacks are priced as a routine too**, the same way a monster's
are; an *unmarked* PC natural attack is still exactly the single Strike `v2.37.9` made it. **The
routine-closed record now remembers what closed it**, and any use of a member item that never made its
own routine this turn — the first use after the close, or any later one — posts its own
GM-whispered **routine-closed card** naming the closing item when it rolls more than once (a single
roll posts none, as with the repeat card), instead of the repeat card falsely saying the item "has
already used its routine." The Full Attack control now shows for a natural-attack
routine member on **any** actor type (not npc-only), and still shows for a qualifying spell/consumable
bundle; it never shows for a manufactured weapon, member or not. **Both `autoAttackSpend` and
`autoSpellSpend` now default ON** (previously off-by-default), and the GM is warned by name — at
session start and the moment either is switched off — that it should stay on. To mark a token's
current natural attacks from the hotbar: `game.baphometActions.markNaturalAttacks(canvas.tokens.controlled[0]?.actor?.id)`.

### v2.38.1 — What the Routine Costs

v2.38.0 counted a monster's routine correctly but still charged it wrong: a skeleton whose Claw and
Bite are separate items paid one action for each, when canon prices the whole routine — however many
items it spans — at one action. **A monster's full cross-item routine now costs exactly one action
per turn.** The Claw is charged 1; the Bite, used right after in the same still-open routine, is
charged 0 — both take no Multiple Attack Penalty, and every roll is still counted as a swing. **The
routine ends at the monster's first on-turn weapon Strike.** From then until the turn resets, every
routine-member item is treated as having already run its routine: its rolls are follow-up Strikes
that take MAP, and its uses are charged per roll rather than the routine's flat action. **A repeat use
of a routine item — after its own routine, or after the routine has closed — is charged one action
per attack it rolls**, all-or-nothing, and a granted Haste bonus action can now cover one of those
rolls (previously the bonus pip only ever covered a single-roll Strike). **A Cleave follow-up takes no
part in the routine at all** (TD-59): it costs nothing, adds no swing, takes no MAP, and neither
closes the routine nor uses up any member item's turn. **The repeat chat card now says only what
actually happened**: it names Multiple Attack Penalty only when `mapTracking` was on for that use, and
names the per-roll charge only when the charge was actually made — with both off, it posts only the
once-per-turn reminder, instead of always claiming MAP was tracked. **Still not tracked (TD-57b part
2):** a monster's weapon-only or mixed (natural + weapon) routine, and a GM-marked routine member
beyond a natural attack the module already recognizes.

### v2.38.0 — What the Routine Counts

v2.37.9 restored the Full Attack control for an NPC's natural attack but never counted what it
rolled: a skeleton that clawed twice and then swung its scimitar rolled the scimitar as swing 1, at
full bonus, silently wrong. **A monster's full routine — its stat-block full-attack line, natural
attacks on an `npc` only in this release — now occupies swings equal to its attack count, with no
Multiple Attack Penalty between them**, exactly as canon prices the routine at one action: a
two-claw routine takes the count from 0 to 2 with no MAP on either roll; a three-attack routine
takes it from 0 to 3, MAP-free even on the third attack, where a naive "let NPC naturals take MAP
like a weapon" fix would wrongly put −5. **The Strike that follows a routine takes MAP as the next
swing** — swing 3 at −5 after a two-claw routine, swing 4 at −10 after a three-attack routine,
canon's own worked example. **A monster's routine runs once per turn.** A second use of the same
routine-member item resolves as a run of ordinary follow-up Strikes (each taking and advancing MAP)
and posts exactly one GM-whispered chat card noting the repeat — the handler warns, it never blocks,
cancels or converts the use. **Still not tracked (TD-57b):** a creature whose claw/claw/bite are
separate items still pays one action per item instead of one action for the whole routine, and a
manufactured-weapon or mixed (natural + weapon) routine is not counted at all — only a single
natural-attack item on an `npc` qualifies this release.

### v2.37.9 — What One Action Buys

The PF1.5 Full Attack suppression was unconditional — every multi-attack creature and every
multi-projectile spell alike lost the button that rolls their bundle together, with nothing
warning anyone. **A bundle now keeps its Full Attack control when canon prices it at a single
action**: a multi-projectile spell or consumable (Magic Missile's extra missiles), or an NPC's
natural attack. **A manufactured weapon's own extra attacks never
qualify**, because a `custom` extra-attack type can quietly carry the BAB iterative formula (an Orc
Javelin's iterative count is exactly this shape) — the carve-out is decided by what the item *is*,
never by trusting its declared extra-attack type, and a spell or consumable is refused twice over:
once if `pf1.config.extraAttacks[type].iteratives` says so outright (*Ghost Whip*, the *Rod of
Lordly Might*), and once if the serialized extra-attack data names `@attributes.bab` under any label
(*Coin Shot*) — those three still lose the button. **A PC's natural attack now takes and
advances Multiple Attack Penalty exactly like a weapon does** — clawing twice in a turn now pays
the same escalating penalty a weapon Strike always has; an NPC's natural attack is deliberately
unchanged; a full cross-item routine (claw/claw/bite as one control) is not this release and
remains future work.

### v2.37.8 — Declare and Withdraw

Three PF1.5 actions that cost pips and roll nothing get their own declare-macros, and one
client-scoped escape gets a warning before it happens instead of only after. **Ready**
(`macros/ready.js`) spends 2 actions and, if the Reaction was already spent before the declare,
warns that the readied action has nothing to trigger on -- it warns, it does not block. **Total
Defense** (`macros/total-defense.js`) spends 1 action and applies a +4 dodge AC buff that lives
through the enemies' turns and lifts at this actor's own next turn start. **Withdraw**
(`macros/withdraw.js`) spends *all* remaining actions in one declare, including a live Haste bonus
pip, through a new `game.baphometActions.endTurnActions` call added specifically for this -- the
existing public spend is count-based and cannot reach the bonus pool by design. Withdraw refuses
outright, with no spend, on a creature carrying an active Fleeing marker buff (a module convention:
no pf1 condition key exists for Fleeing, and none is added by this release).

**The skip-dialog escape now warns before it happens, not only after.** `pf1.skipActionDialogs` is
a client-scoped PF1 setting a player can flip from their own Token Action HUD, bypassing the action
economy entirely. On every client where PF1.5 Mode is enabled and that setting is already on, one
warning fires at load naming both. **Table rule: Skip Action Prompts stays OFF.**

### v2.37.7 — Costs and Escapes

Two long-lived gaps get worked into the same hook the module already routes everything else
through. **Drinking a potion, reading a scroll, or triggering a wand now costs an action.** A
potion is a Draw and a Drink (2 actions), a scroll is a Draw and a Cast (3 actions), and a wand
costs whatever its own casting time costs, looked up through the same nine-type chained map every
spell already uses -- **not a hardcoded number**, so a wand of a full-round spell costs 3 without
anyone ever having to edit a second table. Before this release all three cost nothing while the
item was really consumed; a consumable subtype the module doesn't recognize warns once and charges
the standard 2 rather than staying silent, the same disposition an unrecognized spell casting time
already gets. Off-turn consumable use is still not charged, as before -- only debug text, mirroring
how an off-turn spell has always been handled. *(Changed in v2.48.0: off turn, a consumable spends the Reaction.)*

**Twelve more skills are auto-spendable in combat**: Climb, Swim, Fly, Escape Artist, Ride, Handle
Animal, Sense Motive, Spellcraft, Survival, Perform, Lore, and Artistry, each 1 action, joining the
seventeen already confirmed. A one-time migration adds them to any existing world's allowlist
unless it has already been hand-customized, in which case the customization is left alone. A
sub-skilled roll -- Perform (sing), Lore (local history), and the like -- now reaches the allowlist
by its base skill, because the automation was blind to every real sub-skilled roll under
Perform/Lore/Artistry until it was normalized. **Diplomacy, Disguise, Linguistics, and Profession
get a warning instead of silence**: canon says these cannot be used in combat, and the module now
says so once per actor per skill, charges nothing, and never blocks the roll.

**The skip-dialog full-attack escape is now visible to the GM.** Token Action HUD PF1 and similar
tools can roll a full multi-swing PF1 attack through the same client-scoped
`pf1.skipActionDialogs` setting the module cannot prevent and does not try to. When that happens,
the attack still resolves exactly as before -- never cancelled, never converted to a single Strike
-- but the GM now gets a whispered card naming the actor, the item, and the swing count, once per
occurrence, so the table finds out the action economy needs a hand adjudication instead of it
passing unnoticed. A spell with multiple resolved effects (Magic Missile's extra missiles, for
example) never triggers this card -- one Standard action correctly charged is not an escape.

**The existing "uncosted casting time" warning now says what actually happens, rather than what it
assumed would happen.** It used to claim it was "charging the standard 2 actions" even on paths
where the routing downstream decides not to charge at all; it now names the cost this function
computes without asserting that it is spent. An activation type that is simply absent (no casting
time declared) now gets its own distinct wording instead of being folded into "unenumerated" --
canon cannot cost a spell that declares no casting time, and charging 2 in silence is the same
class of defect this module already fixed once for casting times pf1 doesn't recognize at all.

### v2.37.6 — What Falls Through

Two live mischarges and one silent one, all in the same fallback the module uses when a spell's
chained casting time has no numeric cost of its own. A **full-round** cast was charged 2 actions
instead of 3 -- an action the player never paid for. A **move-action** cast was charged 2 instead
of 1 -- an action taken that should not have been, and the direction more likely to be noticed at
the table. Both are corrected: the four-branch chain that produced them is now a single named map
holding the nine casting times canon actually establishes (`nonaction`, `passive`, `swift`,
`move`, `standard`, `full`, `round`, `attack`, `immediate`). `standard` and `swift` costs, and an
`immediate` cast spending the Reaction and no action, are unchanged.

**Every other casting time pf1 does not enumerate -- `free`, `aoo`, `minute`, `hour`, `special`, or
anything a future system update adds -- still costs the standard 2, but no longer costs it in
silence.** The first time an actor casts with an unrecognized `activation.type` in a client
session, the module warns once on the caster's own console, naming the actor, the offending type,
and the spell that triggered it. The charge is unchanged and the roll is never blocked -- the GM
adjudicates, the same disposition an immediate spell already gets with the Reaction spent.

With `pf1.unchainedActionEconomy` **on**, none of this changes: pf1's own substituted-cost read
still wins and the chained map is never consulted.

**Known limit, corrected.** The previous entry claimed the module still calls the deprecated
`ItemPF.firstAction` on one path. It does not, and never did on any shipped path -- that
deprecation warning came from that release's own runtime probe, not from the module. The claim is
withdrawn here.

### v2.37.4 — What the Casting Costs

Spells now cost what the rules say they cost, and the module stops spending pips that were never its to spend. An **immediate-action spell** -- Feather Fall, a counterspell -- spends your **Reaction** and none of your three actions, on your turn or off it. Before this it took a full action on your turn, and off your turn it cost **nothing at all**, which is the half that actually mattered: an off-turn reaction spell was free. A **quickened (swift) spell** now costs **one** action rather than two. Standard and full-round spells are unchanged.

**Combat Reflexes pips are attack-of-opportunity capacity and nothing else.** The jade pool is AoO capacity by canon (`Homebrew_Master_File.md`, "Combat Reflexes & Extra Reactions"), and the shared spend path could previously reach it from a spell, because the intent flag alone cannot tell a weapon from a spell. Reaction-cost spells are now handled in their own branch and return before the attack path is entered, so the jade/blue preference block never sees a spell. Proven adversarially: the case covering it casts off-turn with the AoO flag deliberately set.

**With your Reaction already spent, an immediate spell warns and charges nothing -- it does not block the roll.** The GM adjudicates. A fix that cancelled the cast would have satisfied a careless reading of "cannot cast it" and is explicitly wrong here.

**The regression this release exists to guard.** A swift spell reads a chained casting time of `swift` with a `cost` of 1, but also carries an `unchained` annotation of 2 alongside it. The cost helper read that annotation unconditionally and returned it, short-circuiting the `swift -> 1` path below -- so a quickened spell was charged 2 with `pf1.unchainedActionEconomy` **off**, the very setting under which the chained path is supposed to win. Those two lines are **deleted, not guarded**: with the setting on, pf1 substitutes the activation for the unchained object itself and the nested key does not exist, so the read was always `undefined`; with it off, the chained fallback is correct and the read only ever pre-empted it. There is no setting state in which it fires correctly.

Verified live: twenty of twenty assertions met across ten cases, both economy settings, two seats, with the system setting captured and restored on the probe world and read back after a settle. **Production is not flipped by this release.**

**Known limit, corrected in v2.37.6:** this entry originally claimed `ItemPF.firstAction` is deprecated in favour of `ItemPF.defaultAction` and is still called on one path. The module calls it on no path. The `msgid=3360` deprecation warning seen during this release's own runtime run was emitted by that run's probe, not by the module -- see the v2.37.6 entry above.

### v2.37.3 — What the Card Claims

A condition card that promises a penalty should deliver it, and a condition that stops applying one should stop saying so. This release reconciles the two. **Blinded** applied no Off-Guard and carried a change target the module had long since stopped honouring; **Stunned** built an empty change list and delivered nothing at all; **Paralyzed** never conferred Off-Guard despite the rules saying it should. All three now do what their cards claim, and the dead change targets were **deleted rather than quietly repointed at something that happens to work** -- repointing a dead key silently changes what a condition does at the table, which is how a "cleanup" becomes a balance change nobody voted on.

**Off-Guard is now derived rather than stamped on.** One helper is the sole writer of the Off-Guard effect, and it works out whether any source currently justifies it -- Blinded, Stunned, Paralyzed, or a GM's manual override, which is now a force-on flag feeding the same helper instead of a second writer racing the first. The practical result is the one that matters at the table: **a creature that is blinded *and* stunned takes a single −2 to AC, not −2 twice.** Verified live at −6 total against a −8 stacking failure, with three turn transitions on a real player seat showing no churn: no repeated create/delete of the effect, and no permission errors on either screen.

The Perception dead key is **deleted, not repointed**, and the cards that claimed a −4 Perception penalty no longer claim one, because the module was not applying it.

**Known limit (F-10):** deleting a Blinded, Stunned, or Paralyzed buff directly from the character sheet does not immediately clear the derived Off-Guard item — the −2 AC persists until that creature's next end-of-turn sync (at most one round). Removing conditions through the token HUD panel clears it immediately. Sheet-deletion cleanup is docketed for the next milestone with a frozen assertion to cover it.

### v2.37.1 — By Whose Measure

A verified identity was not a verified request. The GM now derives the off-hand Two-Weapon-Fighting `tier` for a relayed reserve from the combatant's own actor (`bFlags`, the same shape `macros/twf-tier-aware.js` already uses) instead of trusting the payload's claimed `tier` -- a base-TWF player forging `tier: 'greater'` now still only gets the base budget, and an actor with no TWF feat at all is refused outright rather than silently landing on a zero-budget pool that reads as already spent. A relayed spend `count` outside integer `1..3` is also refused at the boundary now, with a distinct reason -- though re-examination found `count` was never itself exploitable: `_spendActionCore`'s own arithmetic already refused any count larger than the pool, and a negative or fractional count already granted nothing. This is hardening, not a closed privilege escalation.

The third disclosed parameter, `toggleType` (`F7`), was ruled on rather than patched: a player may flip a pip available -> spent freely, but only a GM may flip a pip spent -> available, on any pool -- directional, not pool-scoped. The rule is enforced twice: once inside `_togglePip` itself, on the player's own client, for immediate feedback with no round trip; and again, load-bearing, inside the GM's relay handler against the GM's own authoritative pip state, so a forged relay that skips the client entirely is still refused. The GM keeps the full bidirectional flip, by click, by console, and over the relay. This release is also the first to exercise the pip's actual click path live, rather than driving every case from the console.

One limit ships with this deliberately, disclosed rather than quietly carried. The no-feat refusal -- an actor with no Two-Weapon-Fighting feat at all being turned away with its own distinct reason, instead of falling through to a zero budget that reads as an already-spent pool -- is implemented and confirmed by reading the code, but no live test case reaches it. Every runtime case requires the character to *have* a TWF feat before the tier derivation is worth testing at all, so the branch that fires when they do not was never exercised on a running server. It is written here rather than left in a commit message because each of the last three releases disclosed something, and each disclosure is what made the next release's test plan honest.

### v2.37.0 — Whose Hand Moves

Player-driven pip spends now persist. Earlier releases could silently fail to save one: a role-2 (player) client's attempt to write a spent pip was rejected server-side while the GM's own tracker still showed it available, and neither side was warned -- `combatant.isOwner === true` did not predict server-side write permission. Pip, off-hand-budget, and manual-toggle writes originating from a player now relay through the active GM using the same verified-sender socketlib pattern already used for task adjudication: the GM re-derives the caller's identity from socketlib rather than from any client-claimed payload field, then re-runs ownership and availability checks on its own authority before writing. A forged relay naming another user as its sender is rejected and logged against the *verified* sender -- proven live on a genuine non-GM seat, alongside a player-originated task resolve measured at exactly one action, the reading the previous release could not take. On rejection, or with no active GM connected, the optimistic client render is reverted and the player is warned once. GM-driven spends are unchanged and still write directly, with no socket round-trip.

Two limits ship with this deliberately, disclosed rather than quietly carried. The manual pip-click path is exercised by no test case -- every verified case drives the API from the console -- and now that these writes persist, an owner clicking an already-spent pip can flip it back to available and have that stick. Separately, the relay took the off-hand `tier` and the spend `count` straight from the payload handed to it, so a player could request a larger off-hand budget than their feats allowed. Validating the off-hand `tier` against the GM's own actor state, rather than the client's claim, shipped as v2.37.1 ("By Whose Measure") -- see that entry above; `count` was hardened in the same patch, though re-checked against HEAD it was found not to have been exploitable on its own.

### v2.36.0 — No Word Taken

Task-socket sender identity now comes from socketlib's verified sender rather than the requesting client's payload, and the GM re-runs every eligibility gate on its own authority. A forged resolve naming another player as its sender is rejected — proven live on a non-GM seat.

### v2.35.0 — On Your Own Time

Reaction and Combat Reflexes AoO pips now refresh at the start of each creature's own turn, not at
a shared round-start moment (`GOAL_v2.35.0.md`, CONFLICT-1 ruling). An AoO spent on someone else's
turn stays spent until your own next turn -- crossing a round boundary no longer refills it.
Delaying, or a combatant being inserted above you in the initiative order, no longer hands back your
reaction, AoO pool, actions, MAP counter, or TWF off-hand budget mid-turn. Three Council rounds:
round-01's guard was disproven live and superseded (kept in history on purpose, not squashed); the
shipped guard is a module-owned turn-sequence tracker, proven live across delay, mid-round insertion,
reload, and single-combatant-round-advance cases.

**FD-06 is fixed as of v2.37.0 ("Whose Hand Moves") -- see that entry above.** Releases through
v2.36.0 could silently fail to persist a player-driven pip spend: a role-2 client's write was rejected
server-side while the GM's own tracker still showed the pip available, and neither side was told. That
divergence is closed.

### v2.34.0 — The Single Tally

Condition action-loss math repair (`GOAL_v2.34.0_CONDITION_CANON.md`) — the highest play-impact item
in the module portfolio. The prior model summed Stunned and Slowed action-loss instead of taking
the higher single value (canon is max-not-sum), hardcoded the Staggered/Nauseated floor at 2 actions
instead of the correct Nauseated value of 1, tracked Staggered as a live condition when canon
folds it into Slowed 1 with no separate condition maintained, and had no real Stunned countdown —
the applied tier was read statically each turn rather than decrementing and carrying a remainder
forward. All four are fixed: `_readConditionActionLoss` now takes a single `Math.max()` across
Slowed, this-turn Stunned, and Nauseated; Staggered no longer exists as a creatable condition;
Stunned now carries a genuine per-turn countdown that pays down correctly across multiple turns.
A co-GM race (two simultaneous GM-role clients each independently decrementing the same turn
transition) is also closed, gated on the already-correct `activeGM` pattern used elsewhere in this
repo.

**Two earlier fix attempts for the Stunned-countdown timing were built, audited, and disproven live
before this one held.** Both tried to derive "which combatant just finished their turn" reactively,
by reading Foundry live combat state at the exact moment the turn-change hook fires — first
`combat.current.turn`/an `updateData.turn` fallback, then `combat.combatant` itself. Both looked
correct under static review and both failed a live two-seat probe, for the same underlying reason:
Foundry combat-state propagation is not guaranteed settled by the time that hook fires. The shipped
design abandons reactive derivation entirely — it stamps the active combatant into a flag at an
already-safe point (the existing turn-start render detection) and simply reads that stamp back at
the next transition, rather than re-deriving anything from live combat state at hook-fire time.

**Runtime-verified two-seat, 2026-07-15**, against all nine required cases (the original eight plus
a direct Stunned-buff-Item-deletion cleanup case added after a probe caught orphaned countdown
flags surviving deletion outside the normal remove path) — evidence in
`docs/ai-council/CONDITION_CANON_LIVE_VERIFICATION_v2.34.0.md`. Nauseated action/cast/concentration
hard-enforcement remains explicitly out of scope for this release; tracked separately in the
module portfolio backlog.

### v2.33.0 — Proof Before Ink

Defense-in-depth hardening of the v2.32.0 Vital Strike `pf1PreDamageRoll` doubler
(`GOAL_v2.33.0_VS_STRUCTURAL_HARDENING.md`) — **not** a newly discovered shipping damage bug.
The v2.32.0 fix already guarantees the *persisted* `action.damage.parts` array is exactly one
unambiguous entry before auto-doubling proceeds; this pass closes two structural seams in the
separate *transient* per-roll doubling path so the same unambiguous-shape guarantee holds there
too. Auto-doubling now additionally requires **exactly one** transient damage-part candidate
matching the persisted base formula — zero or more than one is treated as ambiguous and fails
open, symmetric with the existing persisted-parts gate. The pushed Vital Strike duplicate no
longer copies the transient part's `extra` array (`extra: []`); this closes the copy seam
structurally rather than relying solely on the bounded probe evidence that `extra` was always
empty for the tested shapes. Every automation-decline path (persisted ambiguous, transient
empty, transient candidate count zero or multiple) now emits a debug-gated manual-adjudication
diagnostic. **No behavior change is expected** for the currently verified PF1 11.11 weapon
shapes (plain single-part weapon; enhancement-only single-part weapon) — these guarantees only
change outcomes for weapon/feat/ammo/condition shapes not yet observed in this campaign. This
milestone does not expand what Vital Strike automates.

### v2.32.0 — Macro Canonicalization — make the declare-intent macros first-class, version-tracked, release-packaged runtime assets

Infrastructure milestone — no combat-feature or macro-logic change. The five declare-intent
macros (`vital-strike.js`, `charge.js`, `cleave.js`, `twf-tier-aware.js`, `haste-bonus-action.js`)
previously lived only under the gitignored `docs/homebrew/macros/`, so they were **absent from
the git repo and the release ZIP** — a fresh install had the shipped hooks waiting for an intent
flag that nothing in the package could ever set. This milestone relocates the canonical source
to tracked, non-ignored top-level `/macros`, updates each file's header (`CANONICAL SOURCE OF
TRUTH` path + `SYNC_STAMP`, metadata only — no executable changes), packages `/macros` into the
release ZIP (`.github/workflows/release.yml`), and adds a "Macros — manual deployment" section
above documenting fresh-install placement. `/macros/*.js` is now the one canonical repo source;
this does not, by itself, add any world↔repo auto-sync mechanism. `docs/homebrew/macros/
author_twf_feats.js` and its README remain in place (a one-time authoring helper, out of scope
for relocation). A dormant code comment in `scripts/action-tracker.js` referencing the old path
was updated to match; no executable line changed.

**Vital Strike doubler correctness fix (folded into this release, `GOAL_v2.32.0_VS_DOUBLER_FIX.md`):**
live testing found the v2.31.0 doubler could over-double multi-part weapons (elemental riders,
flat per-action modifiers) because it matched against any `damage.parts` formula. Auto-doubling now
fires only for weapons with a single `damage.parts` entry (the unambiguous base die); multi-part
weapons fail open — nothing is auto-doubled, a debug-gated diagnostic fires, and the player applies
Vital Strike's doubling manually. **Runtime-verified on both seats (2026-07-08, GM + player)** —
evidence in `docs/ai-council/VS_DOUBLER_FIX_BOTHSEATS_VERIFICATION.md`.

### v2.31.0 — Vital Strike + Charge — declare-intent macros (dice/modifier automation) riding the MAP swing counter

Closes the "damage/modifiers are manual" gap left by v2.28.0's cost-aware Vital Strike / Charge declare-macros. With the actor's intent flag set (`globalThis.baphometVitalStrike` / `baphometCharge`), the module now automates the remaining per-swing effects: **Vital Strike** doubles the weapon's base damage dice (a new `pf1PreDamageRoll` handler in `action-tracker.js` pushes a duplicate of each matched weapon-die part onto the transient per-roll damage array — Strength, the PF1.5 ½-level flat bonus, and precision/sneak-attack damage are correctly excluded because they are separate flat-additive parts, not weapon dice); **Charge** adds **+2 to the attack roll** (additively via `rollConfig.secondaryPenalty` on `pf1PreAttackRoll`) and, only on a confirmed swing, applies a **−2 AC** PF1 buff Item that auto-deactivates at the start of the charging actor's next turn (a real pf1 buff-duration expiry, not a render-based removal). A cancelled `use()` (return value `undefined`) never strands the −2 AC buff. MAP continues to advance automatically per v2.30.0 (unchanged). Built on a live runtime probe (`docs/ai-council/RUNTIME_PROBE_RESULTS_v2.31.0.md`) that confirmed the `pf1PreDamageRoll` signature/mutability, the buff mechanism/timing, and the `use()` cancel signal; the Charge +2 to-hit injection field was **runtime-confirmed live** (2026-07-07, module 2.31.0 loaded): it uses `rollConfig.secondaryPenalty` (additive — the same field MAP/TWF use; `rollConfig.parts` has no effect on the attack roll) and renders as "Secondary Attack" on the card. **Runtime-verified on both seats (2026-07-07, GM + player).** Vital Strike's precision exclusion is guaranteed by architecture: this campaign's sneak attack is a standalone feat-action (`Sneak Attack (UC)`), rolled separately from the weapon, so it is never in the weapon's damage roll the doubler operates on.

### v2.30.1 — Deployment close-out for v2.30.0 — TWF macro re-sync, runtime-gate status, release-body bug note

Close-out patch for v2.30.0. TWF macro (`docs/homebrew/macros/twf-tier-aware.js`) re-synced with SYNC_STAMP 2026-07-07; the in-world Foundry copy must be kept byte-identical. GM-seat runtime verification for v2.30.0 passed 2026-07-02; player-seat verification is a pending manual step. No mechanics change; no new code.

### v2.30.0 — MAP / swing tracking (silent attack-roll penalty) + TWF off-hand budget fix

Adds automatic **Multiple Attack Penalty**. With the new **MAP / Swing Tracking** setting (default ON), each weapon Strike a combatant makes on its turn accrues MAP — 1st–2nd swing at full BAB, 3rd at **−5**, 4th+ cumulative **−5** — applied **silently** to the attack roll (it shows in the attack card's secondary-attack line and **stacks** with the two-weapon penalty). It tracks **manufactured-weapon** Strikes (melee and thrown); Cleave, attacks of opportunity / off-turn attacks, spells, and natural/unarmed attacks correctly take no MAP. A **critical confirmation** reuses its threat swing's MAP and does not advance the counter. The swing counter is per-turn, resets on the render-based turn change, and is client-local (a mid-turn reload or GM↔player control hand-off may under-count — the safe direction). Also fixes the **Two-Weapon Fighting** macro: the off-hand bonus is now a **per-turn pool** (Base 1 / Improved 2 / Greater 3 swings per turn, one per Strike, draining the earliest Strikes) instead of granting the full tier on every press — persisted per turn so a reload can't refill it. Built on a live GATE-1 hook probe (pf1 11.11). Runtime verification on both seats is still required before release.

### v2.29.0 — Haste bonus-action pip (4th action) + Haste-buff auto-detect

Adds Haste's extra action to the combat tracker as a distinct **4th "bonus" pip** (tarnished brass), separate from the load-bearing 3-action core (modeled on the jade Combat-Reflexes pip pool). The GM grants it via a token macro or `game.baphometActions.grant/revoke/toggleBonusAction`, **or** — with the new **Auto-Grant Haste Bonus Action** setting (default ON) — it's auto-granted whenever an actor has an active Haste buff and revoked when the buff ends. Canon-faithful: the bonus is usable only for an ordinary Strike (auto-spends on the 4th attack under Attack Auto-Spend) or a Move (click the pip); it refills each turn while granted, is suppressed by full incapacitation, and is unaffected by Slowed/Staggered (which only reduce the normal pips). The pf1 Haste buff still owns its own stat effects — this adds only the action-economy pip.

### v2.28.0 — Cost-aware attack spending — Vital Strike / Charge / Cleave

First module-code milestone of the Extra-Attack plan. With Attack Auto-Spend ON, attack action-costs are now correct for three special attacks the flat-1 logic mis-charged: a declared **Vital Strike** or **Charge** costs **2 actions**, and a declared **Cleave** follow-up costs **0**. pf1 11.11 exposes no marker to auto-detect these (verified by a live probe), so the player declares intent via three token-driven macros (`docs/homebrew/macros/{vital-strike,charge,cleave}.js`) that set an actor-scoped intent the action tracker reads. Plain Strikes (1 action) and spells (casting-time cost) are unchanged, and the `pf1PreActionUse` handler still never cancels an action. MAP, Vital Strike damage-dice, and Charge's +2/−2 remain manual.

### v2.27.1 — Packaging/Docs — correct pf1 dependency floor, release-asset manifest, README skill key

Documentation/manifest patch — no script behavior change, no runtime verification required (static facts only). (1) **Corrected the `pf1` dependency floor:** `relationships.requires[pf1].compatibility.minimum` was `"13"` (a Foundry version) — wrong, since the PF1 *system* is ~11.x. Set to `minimum: "11"`, `verified: "11.11"` (the installed/tested system version). The old floor would have blocked install against the real PF1 system. (2) **Switched to release-asset packaging:** `manifest`/`download` now point at `releases/latest/download/{module.json,baphomet-utils.zip}` (built and attached by `release.yml` on each `v*` tag) instead of the raw-`main` manifest + branch-archive zip, which nested a `baphomet-utils-main/` folder Foundry could mis-handle on install. (3) **README fix:** the Task Tracker example used the skill key `'dvs'`; PF1's Disable Device key is `'dev'` (×2).

### v2.27.0 — Feature — "Perception is always a class skill" toggle (global) + bundled top-offs

New optional GM setting **"Perception Is Always a Class Skill"** (world scope, default **OFF**). When enabled, Perception counts as a class skill for **every** actor regardless of class, so the standard **+3** applies as soon as they have at least 1 rank — it does **not** grant ranks, is a no-op for 0-rank actors and for anyone who already has Perception as a class skill, and **never writes actor documents** (a derived-only override via the `pf1PrepareBaseActorData` prep hook in the new `scripts/perception-class-skill.js`; pf1 computes the +3 itself). Toggling the setting re-preps world actors so it applies immediately. Bundled top-offs: (2) a `CLAUDE.md` "Current Implemented Systems" truth-up — the multi-round task system is now documented as the shipped interactive subsystem (not an "API-only scaffold / `resolveTask` stub"), with the verified `game.baphometTasks` surface and the corrected `hiddenTaskStore` location; (3) two previously-deferred live checks (v2.25.3 chat-HTML escaping, v2.25.1 AoO hardening edges) folded into this milestone's runtime verification.

### v2.26.0 — Hygiene — remove dead Background-Skills settings + extract button-position helper

Internal cleanup, no player-facing behavior change. (1) **Removed the dead Background-Skills settings.** The advisory `backgroundSkillsEnabled` / `backgroundSkillKeys` / `backgroundBudgetLevel1` / `backgroundBudgetPerLevel` world settings (plus their two one-time migration flags/hooks) were registered and shown in the settings UI but read by **no** behavior — a GM toggling "Background Skills Mode" got no effect. The campaign uses **vanilla PF1 native Background Skills** (`pf1.allowBackgroundSkills`, where the per-level rank count is fixed by PF1's own variant-rule settings), so the baphomet layer was genuinely unneeded; it's removed rather than hidden. Orphaned stored values in existing worlds are ignored (unregistered keys). (2) **Extracted `_getButtonPosition()`** in `action-tracker.js` — the floating-panel corner read (`moveButtonPosition` setting, `try/catch` → `'bottom-right'`) was copy-pasted across 7 sites; consolidated into one helper. Behavior-preserving. Settings registration banner bumped to v1.12.

### v2.25.4 — Docs — README freshen + task-tracker trust-model note

Documentation only — no script changes. Refreshes the README to match shipped behavior: the version banner is corrected (it was stuck at 2.25.1), the **Task Tracker** section is rewritten from the old "API-only scaffold, no UI" text to describe the interactive multi-round subsystem (initiate → continue → aid → resolve, hidden DC/duration, success/minor/catastrophic classification), the `game.baphometTasks` example block now lists the live API with correct signatures (`initiateTask`, `aidTask`, `resolveTask`), and a **Trust model / known limitation** note documents that a player's own skill-roll total is client-reported (inherent to Foundry — no server-side dice) while the hidden DC/duration and GM-side adjudication remain protected. Also generalizes a stale release-workflow sample tag and test-checklist heading. No storage-format or runtime change; no Foundry runtime verification required.

### v2.25.3 — Security/bug fixes — escape chat HTML + Math.clamp v14-safety

Escapes player/actor names — including the player's free-text task description and the socket-relayed aider name — before they are interpolated into broadcast task/aid chat cards (`task-tracker.js`, `skill-helpers.js`), closing an HTML-injection vector found in a red-team audit. Switches `Math.clamped` → `Math.clamp` in `condition-overlay.js` and `weather-engine.js` (`Math.clamped` is deprecated since Foundry v12 and **removed in v14**) and corrects two changelog comments that had the swap backwards. No storage-format change.

### v2.25.2 — Hygiene: dead code + version-banner truth

Maintenance only, no behavior change. Removes the dead `_spendActionForActor()` helper (defined since v2.10.0 but never called) and aligns the `roll-cards.js` header banner to v1.3 so it matches the "Roll Card Styler v1.3 ready" log it already emits. No runtime verification required (removed code was unreachable; the banner is a comment).

### v2.25.1 — AoO intent-flag hardening

Hardens the v2.25.0 AoO (Combat Reflexes) dialog-checkbox bridge (`globalThis.baphometAoO`). The one-shot intent flag is now read and consumed **once per action-use, scoped to the acting actor**, on every path — so a stale on-turn tick can no longer survive to a later off-turn attack, and one actor's attack never consumes another actor's open-dialog flag. No change to the normal flow (tick AoO → off-turn attack spends a jade pip). From Lyra's 2026-06-15 audit. (Also verified, no change: the `ItemAction.data` cost-helper fallback emits no v13 deprecation warning.)

### v2.25.0 — AoO / Combat Reflexes attack spends the jade pool (+ Attack-dialog checkbox)

Adds an "AoO (Combat Reflexes)" checkbox to the PF1 Attack dialog's Miscellaneous row, shown only when the attacking creature has the Combat Reflexes feat. When checked, an off-turn attack (an attack of opportunity) spends a **green Combat-Reflexes (jade) pip** instead of the blue reaction — so players no longer have to manually correct which pip was used. Falls back to the blue reaction if no jade is left. Rides the existing **Attack Auto-Spend** setting (off by default). Also fixes a v2.24.0 reload bug.

- **AoO checkbox + jade spend:** the checkbox bridges to the attack auto-spend hook (`globalThis.baphometAoO`); a flagged off-turn AoO spends one jade pip via the new `game.baphometActions.spendCombatReflex`. Unchecked behavior is unchanged (off-turn → reaction). No jade left → falls back to the reaction (then a notification if neither is available).
- **Fix (v2.24.0 regression):** a mid-round client reload/reconnect no longer refills reaction/AoO pips already spent that round. The per-round reset now adopts the current round on a client's first render (state is restored from the combatant flags) and only refreshes on a genuine round change.

### v2.24.0 — Combat Tracker Pip Tray — own-line single-row layout + Dex-scaled Combat Reflexes AoO pips

Reworks the per-combatant action-economy pip tray in the combat tracker. The pips now sit on their **own full-width line** below the combatant (fixing a v13 layout regression that squeezed them off the row), as a single horizontal row: 3 gold action pips, the blue reaction pip, then **jade Combat-Reflexes (AoO) pips equal to the creature's Dexterity modifier** when it has the feat. Reaction and AoO pips are now a **per-round** resource — they refresh at the start of a new round, not on the combatant's own turn (action pips still reset on your turn). Display + reset-timing only; spend math, conditions, automation, and the task subsystems are unchanged.

- **Own-line single-row layout:** replaced the dead `#combat-tracker .combatant` v13 selector; the combatant row now wraps and the pip tray takes a full-width line below name/initiative, in both the sidebar and popout trackers.
- **Dex-scaled Combat Reflexes:** a combatant with the feat shows jade AoO pips = `actor.system.abilities.dex.mod` (≥ 0), after the blue reaction (PF1: total AoO = 1 base + Dex mod).
- **Per-round reaction/AoO reset:** reaction + jade pips spent during a round persist through the spender's own turn and refresh only at the start of the next round. Action pips still reset per-turn. Full incapacitation (Paralyzed) zeroes reaction/AoO at the round reset.
- **Colors:** reaction `#48cae4` (blue), Combat Reflexes `#00a86b` (jade), kept distinct.
- AoO pips do **not** auto-spend yet (manual toggle); attaching AoO auto-spend to the green pool is the planned next milestone.

### v2.23.4 — A-017 Hidden Task Data Re-Home

Moves hidden multi-round task data out of replicated GM User flags and into the active GM client's hidden task store. The store is client-scope, config-hidden, and partitioned by `game.world.id`; legacy `hiddenTaskData` User flags are migrated and scrubbed by the active GM on load after the new copy verifies. Hidden task socket handling is active-GM-only, and Resolve refuses before spending if no GM is connected.

Warning: hidden task data is intentionally per machine/browser profile. Clearing browser storage, switching browser profiles, or moving active-GM duty to another machine can make current hidden task data unavailable; task adjudication then fails closed and must be recovered manually.

### v2.23.3 — R6 TWF Light-Offhand Penalty Prep

Adds the R6 Two-Weapon Fighting attack-penalty groundwork for PF1.5. The off-hand bonus swing rides on its triggering Strike instead of charging a separate action, and an advisory roll hook applies the two-weapon to-hit penalty. Live-verified for the two-light-weapon baseline only.

- Adds the R6 TWF penalty hook groundwork for PF1.5 two-weapon fighting (advisory `pf1PreAttackRoll` hook; never cancels a roll).
- Supports the verified light-offhand baseline where two light weapons apply **−2/−2** (main-hand and off-hand swing) at a total cost of 1 action.
- Keeps off-hand bonus swings attached to their triggering Strike instead of charging a separate action.
- Preserves broader R6 / MAP edge cases as future probes; no full MAP swing-counter implementation is included.
- No actor data migration, PF1 system edits, or enforcement migration.

### v2.23.2 — Post-Migration Polish (inner-class fixes + readability)

CSS-only follow-up to v2.23.1's root re-points: live v13 DOM probes found some *inner* selectors under those roots were also renamed or removed in the v13 jump. No JS, no mechanical change; the v2.23.0 crit flourish is untouched.

- **Combat tracker inner classes** — dropped the dead `#combat .token-resource` / `.resource-bar` rules (that node no longer renders on the combatant row in v13) and re-pointed `#scene-controls .control-tool` → `.control` (v13 rename).
- **Chat sender name** — re-pointed the dead `.message-header .alias` rule → `h4.message-sender` (v13 renamed the sender element, so the old rule had silently stopped applying). The name now reads bold dark-ink and grows to fill the header bar, with the date/timestamps pinned to the right.
- **Critical-roll label** — bumped the "CRITICAL SUCCESS / FAILURE" label text ~1.5× for readability (label text only; the flourish glow/bloom/animation is untouched).

### v2.23.1 — v13 Dead-ID Selector-Rot Cleanup (#chat-log, #combat-tracker, #controls)

CSS-only cleanup of theme rules scoped to ids Foundry **renamed in v13**, so they had silently stopped applying. No JS, no mechanical change; the v2.23.0 crit flourish is untouched.

- **Chat theming revived** — re-pointed `#chat-log` → `.chat-log` (v13 chat log is `ol.chat-log`), switching the dormant Croaker's Ledger chat styling back on.
- **Combat tracker** re-pointed `#combat-tracker` → `#combat`; **scene controls** re-pointed `#controls` → `#scene-controls` (both roots confirmed live). Inner row/tool classes are flagged for a GM eyeball next session.
- **Removed** the old `#chat-log`-scoped nat-20 gold-bar / nat-1 blood-bar treatment — dead in v13 and superseded by the v2.23.0 flourish (its outward box-shadow was the smear-prone kind the flourish deliberately avoids).

### v2.23.0 — Critical Roll Card Flourish (Nat 20 / Nat 1)

Adds an optional **player-feedback flourish** when a natural 20 or natural 1 is rolled — a bright gold celebratory pulse on a crit, a slow bruise-purple swell on a fumble, with a dramatized label. **Presentation only** — no change to crit confirmation, damage, or roll resolution. Off by default.

- New `critCardFlourish` world setting (default **OFF**). OFF leaves today's plain-label behavior unchanged.
- Inward, self-contained glow (no outward spread that would clip or smear in the v13 chat sidebar).
- Fires on **all d20 roll types**, including PF1 **attack** cards (detected via PF1's `natural-20`/`natural-1` markers — the base detection only reaches standard roll cards).
- **Respects `prefers-reduced-motion`**: a static wash + label + steady glow, no pulsing.

### v2.22.0 — Attack & Spell Auto-Spend

Wires attacks and spells into the PF1.5 three-action economy, both **off by default**. When enabled, the active combatant's attack spends 1 action pip; a spell spends pips equal to its **casting time** (standard 2 / full-round 3 / swift 1 — by casting time, not spell level); an **off-turn attack (AoO) spends the reaction pip** instead of an action. Built on PF1's `pf1PreActionUse` hook, which fires once per action-use — so iterative/multi-roll resolutions can't over-spend. With both settings off, behavior is identical to v2.21.1.

- New `autoAttackSpend` (default OFF) and `autoSpellSpend` (default OFF) world settings.
- MAP/swing tracking, Cleave 0-cost handling, Vital Strike, and feat multi-attack interactions are intentionally deferred to a later milestone.

### v2.21.1 — Restore Use Button for Non-Attack Spells

Hotfix. The PF1.5 Full-Attack suppression was removing every `button[name="attack_full"]` from the attack dialog — but PF1 reuses that name for the sole **"Use"** (cast) button on non-attack spells (save spells, buffs, utility). This silently broke casting for Fireball, Fire Breath, Burning Hands, Bull's Strength, Enlarge Person, and similar spells (the dialog had no submit button). The suppression now only removes the Full Attack button when a Single Attack button is also present, so genuine attack actions still lose Full Attack while every other spell keeps its Use button.

### v2.21.0 — Perception Class-Skill Audit Helper

Adds a read-only GM helper for the PF1.5 table rule that **Perception is a class skill for everyone**. Call `game.baphometSkills.auditPerception()` (GM-only) to whisper yourself a summary of any character actors whose Perception class-skill box is unchecked, so you can fix them on the sheet manually. Read-only — no actor data is written, nothing is auto-toggled, and nothing is enforced.

- New `game.baphometSkills.auditPerception()` API (GM-only, read-only): reports characters with Perception not set as a class skill (`system.skills.per.cs === false`).
- Posts a GM-whispered chat summary and returns the result for macro use.
- No actor writes, no automation, no enforcement.

### v2.20.9 — Background Skills Native Budget Alignment

Realigns the Background Skills rank budget to **PF1 native math** (`HD × 2`), which is now also the campaign canon per `Homebrew_Master_File.md` §12: 2 background ranks per level, including level 1. Settings/metadata only — no actor data, skill ranks, enforcement, sheets, or roll behavior are changed.

- `backgroundBudgetLevel1` default changed `4 → 2` to match PF1 native (`backgroundSkillsPerLevel = 2`) and current campaign canon.
- Added a safe one-time **world-setting** migration: if `backgroundBudgetLevel1` is still the v2.20.8 default of `4`, it realigns to `2` on first GM ready; GM-customized values are left untouched. Touches the module's world setting only — never actor data.
- Perception remains **not** a Background Skill; it is a class skill for everyone by table rule (manual player toggle, no automation).

### v2.20.8 — Background Skills Settings Foundation

Adds the settings foundation for PF1.5 Background Skills as a configurable, advisory world-level feature. This release registers Background Skills mode, the native PF1 background skill key list, and the campaign's rank budget settings. No actor data, skill ranks, enforcement, migrations, sheets, styles, or roll behavior are changed.

- Added world settings for Background Skills Mode, Background Skill Keys, Level 1 budget, and Per-Level budget.
- Corrected the native PF1 background skill list to include `art`, `lor`, and `prf`, and exclude `per`.
- Originally preserved the then-current PF1.5 campaign budget of 4 ranks at level 1 and 2 ranks per level; superseded by v2.20.9 and current canon, which use 2 ranks per level including level 1.
- Advisory/settings foundation only; no actor writes, no enforcement, no migration, and no UI beyond Foundry settings.

### v2.20.6 — Condition Overlay Diagnostic Cleanup

Quiets routine condition-overlay diagnostics by moving per-turn condition logging from `console.log` to `console.debug`. No condition behavior, mechanics, user-facing text, API/schema, hooks, or CSS changed.

- **Diagnostic log levels:** Converted 9 routine per-turn condition overlay diagnostic logs (`_handleAutoDecrement` guard/processing/decrement paths and three combat hook fired messages) to `console.debug`. Visible at Verbose console level; silent at default Info verbosity.
- **Preserved:** Init/API `console.log` banners (lines 641, 668–671) and the existing `console.warn` (Token HUD column guard) are unchanged.
- **No mechanical or user-facing changes:** Condition application, removal, auto-decrement behavior, hook registration, actor flags, settings, UI rendering, CSS, and all PF1.5 mechanics are identical to v2.20.5.

### v2.20.5 — Resolve Result Chat Consistency

Improves chat output clarity for Resolve Task outcomes. No mechanical changes — outcome thresholds, roll math, aid bonuses, task state, sockets, hidden DC, and action economy are unchanged.

- **Chat format — Success:** Now reads `Success — [Actor] completes [Task].` (single paragraph, outcome label leading). Previously emitted two paragraphs with a redundant "Result: Success." line.
- **Chat format — Catastrophic Failure:** Now reads `Catastrophic Failure — [Actor] fails [Task].` with the GM instruction on a separate line. Outcome label leads; "Result:" prefix removed.
- **Minor Failure:** Unchanged — already uses the single-paragraph format from v2.20.2.
- **No mechanical changes:** Outcome classification, retry rules, aid handling, task state, and all PF1.5 mechanics are identical to v2.20.4.

### v2.20.4 — Task Diagnostic Log Cleanup

Quiets remaining paired task-tracker diagnostic console noise. No mechanical changes — chat output, task state, task authority, sockets, hidden DC handling, actor flags, action economy, and PF1.5 mechanics are unchanged.

- **Diagnostic log levels:** The seven remaining paired `console.log` calls in `scripts/task-tracker.js` (cache rebuild, createTask, commitAction ready-to-resolve, initiateTask, combat-end pause/no-active-task paths, and socket readinessCheck) now emit at `console.debug` instead of `console.log`. Visible at Verbose console level; quiet at default Info verbosity.
- **Continues the pattern** proven in Pilots 06 (v2.20.2 API-ready message) and 12 (v2.20.3 adjudicate outcomes).
- **No user-facing changes:** Chat output, button behavior, task state, adjudication outcomes, and all mechanics are identical to v2.20.3.

### v2.20.3 — Task Adjudicate Diagnostic Log Levels

Quiets routine task adjudication console noise. No mechanical changes — chat output, task state, and adjudication thresholds are unchanged.

- **Diagnostic log levels:** The three Resolve Task adjudication outcome diagnostics (success, minor failure, catastrophic failure) now emit at `console.debug` instead of `console.log`. Visible at Verbose console level; quiet at default Info verbosity.
- **No user-facing changes:** Chat output, button behavior, retry rules, aid handling, and adjudication outcome thresholds are identical to v2.20.2.

### v2.20.2 — Minor-Failure UX Clarity

Improves the player-facing experience after a minor Resolve failure. No mechanical changes — outcome thresholds, retry rules, and action economy are unchanged.

- **Chat message:** Minor failure now explicitly states the task is not complete and Resolve may be retried next round. Format: *"Minor Failure — [Actor] does not complete [Task]. The task is not complete and remains ready. Resolve may be retried next round."*
- **Widget — fresh Ready:** Still shows `Ready to resolve` (no change).
- **Widget — same-round post-failure:** Shows `Minor failure — retry next round` immediately after a failed Resolve; Resolve button remains visible (still guards same-round retry internally).
- **Widget — later-round retry:** Shows `Retry available — resolve again` on the next eligible round, making it clear the task was previously attempted and a retry is valid.
- **State derived from existing fields:** All three states are inferred from `task.lastResolvedAttemptRound` vs `game.combat.round` — no new data storage added.

### v2.20.1 — Player Task Readiness Socket

Correction patch for a critical readiness bug exposed by v2.20.0's player-driven Continue Task flow. No new UI; adds a GM-authorized socket path so non-GM clients can trigger readiness evaluation.

- **Root cause:** When a non-GM player clicks Continue Task, `_baphTaskCommit` runs on the player client. The player client cannot read the GM-private hidden store where `roundsRequired` is stored, so `readyToResolve` never flipped true regardless of how many rounds were committed. Public progress accumulated indefinitely.
- **Fix:** After a non-GM Continue Task commit, the player client emits a `baphTaskReadinessCheck` socket message to the GM. The active GM handler reads the authoritative public task state from actor flags and the hidden `roundsRequired` from the client-scope hidden store, then flips `readyToResolve = true` when the threshold is met.
- **Privacy preserved:** The `baphTaskReadinessCheck` payload contains only combatant/task identity and requesting user — no hidden data. The hidden duration comparison occurs entirely on the GM client.
- **Cross-client propagation:** The GM's actor flag write triggers the existing `updateActor` hook on all clients, which rebuilds the task cache and re-renders the widget. Player sees Resolve Task appear automatically.
- **GM commit path unchanged:** When the GM clicks Continue Task, readiness is evaluated synchronously (no socket round-trip). This path is not altered.
- **Socket path consistent with existing patterns:** `baphTaskReadinessCheck` follows the same GM-gated socket architecture as `baphTaskResolveAdjudicate` and `baphTaskAidAdjudicate`.

### v2.20.0 — Player-Side Task Initiation

Enables players to request multi-round task initiation from the combat HUD, with GM modal approval preserving the hidden-data privacy model.

- **Request Skill Task button:** Non-GM players who control the active combatant see a "Request Skill Task" button in the task widget area when no task is active. Button is absent when not the active combatant.
- **Player initiation dialog:** Clicking the button opens an overlay with a registry-driven skill selector (Disable Device for v2.20.0) and a free-text description of the attempt. Submit is disabled until a description is entered.
- **Socket-routed request:** On submit, the player emits a `baphTaskRequest` socket message containing the combatant ID, skill, description, and a unique request ID — no DC or duration data included.
- **60-second expiry:** If no GM responds within 60 seconds, the player's request times out with a notification. Stale requests are automatically ignored on the GM side.
- **GM approval modal:** The first GM to receive the request sees a blocking modal showing the requesting player, character name, skill, player description, and active-combatant validation status. The Approve button is disabled if the combatant is no longer the active turn.
- **GM hidden inputs:** The modal includes a difficulty preset dropdown (Simple 1d4 / Difficult 2d4 / Custom), a rounds required field with a 🎲 Roll button that auto-rolls the selected preset, and a DC input.
- **Approval funnels through `initiateTask`:** Approving calls the existing `game.baphometTasks.initiateTask()` path — same action spend (1 action), same first-round commitment (`roundsCommitted: 1`), same hidden-store storage, same chat message as a GM-created task.
- **Immediate ready state:** If `roundsRequired ≤ 1`, the task enters Ready to resolve immediately, matching `initiateTask` behavior.
- **Rejection path:** The GM can reject instead; a whispered chat message is sent to the requesting player and no task is created.
- **Sequential multi-request handling:** If multiple player requests arrive while a GM modal is active, they are queued and shown in sequence.
- **Existing GM path unchanged:** The GM task builder (Begin Task widget) remains fully functional for direct GM-initiated tasks.
- **Privacy preserved:** Hidden DC and `roundsRequired` are never transmitted in any socket message; they exist only in the active GM client's hidden task store after task creation.

### v2.19.2 — Pip Flag Write Authority

Correction patch for the v2.19.1 pip-sync architecture. No new behavior; eliminates console permission noise in multiplayer.

- **Authority gate added to `_writePipFlag`:** The function now checks `combatant.isOwner` before attempting `combatant.setFlag(...)`. Non-owner clients (e.g., a player client observing an NPC's turn reset) silently return without attempting the write.
- **Root cause:** `_maybeResetForNewTurn()` runs on every client during `renderCombatTracker`. It calls `_writePipFlag()`, which previously attempted `combatant.setFlag()` regardless of document ownership. On a non-GM player client, this produced `User lacks permission to update Combatant` errors for every NPC turn reset.
- **Behavioral equivalence:** GM clients own all combatants and continue writing pip state for all. Player clients write only for their own combatants. Cross-client sync is unchanged — the GM's write still fires and triggers the `updateCombatant` hook on all clients.
- **No silent failure logging:** The early return on unauthorized clients emits no error and no UI notification; the absence of permission is expected in this context.

### v2.19.1 — Cross-Client Action Pip Sync

Corrects a long-standing design limitation where action pip state was purely client-local and not visible across connected clients.

- **Shared pip state:** Each combatant's pip availability (`actions`, `reaction`, `reflexPip`) is now persisted to a Combatant document flag (`flags.baphomet-utils.pipState`) on every spend, reset, or manual toggle.
- **Cross-client refresh:** All connected clients receive a `updateCombatant` hook event when the flag changes. The hook re-hydrates local pip state and refreshes the combat tracker pip row immediately.
- **Turn-start reset sync:** Render-based turn resets write the flag after applying condition locks. Remote clients see the fresh full-pip state when the active combatant changes.
- **Reload resilience:** A client that reloads mid-combat hydrates pip state from the flag rather than starting with stale defaults.
- **Scope:** Synchronization only — no changes to action economy rules, spending amounts, or task behavior.

### v2.19.0 — Task Initiation UI + GM Task Builder

GM-only front door for initiating supported multi-round Disable Device tasks from the combat UI. No developer console required.

- **Begin Task button:** Appears in the task widget area for GM users when the active combatant has no unresolved task and combat is active.
- **Task builder overlay:** Compact in-combat form collecting task name, action flavor (disable/arm/sabotage/jury_rig/custom), duration mode (Simple 1d4 / Difficult 2d4 / Manual), and resolution DC.
- **Secret duration:** Simple mode rolls 1d4 privately on the GM client; Difficult rolls 2d4. Manual accepts a GM-entered positive integer. Actual rounds required are stored only in the active GM client's hidden store; never revealed to players.
- **Initiation costs 1 action:** `initiateTask()` spends exactly 1 PF1.5 action from the task owner before creating the task. If the spend fails (no actions available), no task or hidden metadata is written.
- **Initial work unit:** Creation counts as the first committed round (`roundsCommitted: 1`). A 1-round task immediately enters Ready to resolve state.
- **Existing task guard:** Builder button hidden when active combatant already has an unresolved task; `initiateTask()` also defensively rejects duplicate creation.
- **Full lifecycle integration:** Builder-created tasks work with Continue Task, Aid Task, Resolve Task, and Abandon Task without special-casing.
- `game.baphometTasks.initiateTask(combatant, options)` added to the public API.

### v2.18.1 — Aid Another Rules Alignment

Rules-alignment patch for Aid Another mechanics. No new subsystems; all v2.18.0 architecture preserved.

- **Aid eligibility expanded:** Aid Task panel now appears for both in-progress tasks (not yet ready) and ready-to-resolve tasks. Previously only ready tasks were eligible.
- **Aid now requires a skill check:** Clicking Aid spends 1 action and fires a `actor.rollSkill()` check against DC 10 (fixed public DC). Success banks +2; failure banks no bonus. The roll card is visible to all players.
- **Contributor cadence aligned:** A new `successfulAidContributors` array on each task tracks which helpers have banked aid for the current pending Resolve attempt. Cleared when Resolve fires. Failed Aid attempts do not add to contributors; same helper may retry on remaining actions.
- **After minor failure:** `successfulAidContributors` is cleared along with `pendingResolutionBonuses`, so the same helper may Aid again before a later retry.
- `_baphAidTaskRollActive` flag added to suppress the Disable Device warning and skill auto-spend during internal Aid rolls.

### v2.18.0 — Pending Resolution Bonus Support + Aid Another Baseline

Adds Aid Another for ready-to-resolve tasks and the underlying pending-bonus infrastructure.

- Active combatants can spend 1 action to aid an ally's ready-to-resolve task, queuing a +2 pending resolution bonus.
- `Aid Task` panel appears automatically when eligible ally tasks exist on the active combatant's turn.
- Multiple allies may contribute separate +2 bonuses to the same task; each aider is limited to one contribution per task per round.
- Queued aid applies to the resolution roll via the confirmed `bonus` option on `actor.rollSkill()`.
- Pending aid is consumed after any resolve attempt (success, minor failure, or catastrophic failure); aid must be re-committed for retry after a minor failure.
- Task abandonment clears all queued aid.
- Non-GM player aid routes through the GM-authorized socket path (`baphTaskAidAdjudicate`); hidden DC and metadataHidden are never transmitted.
- Pending aid total is displayed in the task widget as `Assistance queued: +N`.

### v2.17.3 — Abandon Task Control + Task Lifecycle Cleanup

Completes the core task lifecycle with a visible abandon control and lifecycle hardening.

- `Abandon Task` button added to the task widget for active (in-progress or ready) tasks.
- Abandonment costs 0 actions, fires no skill roll, and posts a brief chat notification.
- Player-controlled abandon writes directly to the owning actor's flags (no socket required; player owns the actor).
- Terminal guard added to `abandonTask`: cannot abandon a task that is already resolved or abandoned.
- `pendingResolutionBonuses` field introduced on all new tasks (also cleared on abandon).
- Terminal task audit model: resolved/abandoned task records are retained in actor flags for GM audit; widget and all API actions ignore terminal records.

### v2.17.2 — Resolve Task Button + Disable Device Resolution

Adds the final interactive step of the PF1.5 multi-round task loop. Both GM and player-controlled actors can now resolve tasks with full automated outcome classification.

- Added **Resolve Task** button to the task widget when the active task is in `Ready to resolve` state and the user controls the combatant.
- Clicking Resolve Task spends exactly 1 PF1.5 action and rolls the task's skill check via `actor.rollSkill()` (standard PF1 chat card created).
- Outcome is automatically classified without exposing the hidden DC:
  - **Success** — roll meets or exceeds DC; task closes.
  - **Minor failure** — misses DC by 1–4; task remains ready to resolve next round.
  - **Catastrophic failure** — misses DC by 5+; task closes; GM adjudicates trap consequence.
- **GM-direct path:** classification happens locally on the GM client with hidden DC access; one `setFlag` write.
- **Player-triggered path:** roll fires on the player client; roll total is sent via `game.socket` to the GM client, which performs hidden-DC classification and posts the outcome chat. Hidden DC is never sent to the player.
- Classification result posted as a `Baphomet Tasks` chat message (DC not revealed in any path).
- Same-round guard prevents duplicate resolve attempts (`lastResolvedAttemptRound` field).
- `_baphResolveTaskRollActive` flag suppresses the Disable Device auto-spend warning during resolution rolls.
- All v2.17.0/v2.17.1 widget and cache-sync behavior preserved.

### v2.17.1 — Continue Task Button + Cache Sync
Interactive task continuation from the task progress widget.

- Added **Continue Task** button to the task progress widget for the controlling user when the active task is not yet ready to resolve.
- Clicking the button spends exactly 1 PF1.5 action and commits exactly 1 round of progress via the existing `game.baphometTasks.commitAction()` path.
- Widget refreshes immediately on the clicking client after a successful continuation.
- Added `updateActor` hook in `task-tracker.js` so all other connected clients automatically refresh their task cache and widget display when task flags change — no manual refresh required.
- Button is hidden when the task is in `Ready to resolve` state.
- All existing hidden-data privacy rules (no `roundsRequired` leak) are preserved.

### v2.17.0 — Read-Only Task Progress Widget
Read-only task progress display near the floating action panel.

- Added read-only task progress widget that appears adjacent to the action panel when the active combatant has an active task.
- Widget displays the current active combatant's task name and committed round count without leaking hidden task metadata.
- Task displays "Ready to resolve" state when `readyToResolve` is true.
- Widget refreshes on turn advance, combat start, and tracker re-renders via the existing action panel lifecycle.
- No Continue Task button yet — that is planned for v2.17.1 (Continue Task Button + Cache Sync).
- No Disable Device automation yet — warning behavior is unchanged.

### v2.16.0 — "The Ledger Opens a Long Account"
API-only multi-round task scaffold. No UI, no Disable Device integration, no automatic resolution.

- Added `scripts/task-tracker.js` — new file, loads after `action-tracker.js`.

- Added `game.baphometTasks` — public API for creating and managing multi-round tasks in combat.
- Public task state stored on actor flags (player-visible). Hidden task duration stored in the active GM client's hidden store (never exposed to players).
- All 8 API methods implemented: `createTask`, `getTask`, `getTasks`, `commitAction`, `pauseTask`, `resumeTask`, `abandonTask`, `resolveTask` (stub).
- `commitAction` enforces 9 sequential gates including same-round double-spend protection.
- Combat end (`deleteCombat`) pauses all active tasks with reason `combat-ended` instead of silently abandoning them.
- In-memory task cache built on `pf1PostReady`; updated on every own API write. No `updateActor` listener yet.
- `resolveTask` is stubbed — logs only, returns false. Full resolution in v2.19.0.
- Disable Device warning in `action-tracker.js` is unchanged.
- No UI, no Continue Task button, no task progress widget.

### v2.15.1 — "The Ledger Relabels"
Cosmetic label change only. No mechanics changed.

- Updated the 3-action panel example label from `D.DEV / F. CAST` to `F.CAST / RUN`.
- The old label referenced Disable Device, which no longer costs 3 immediate actions as of v2.15.0.
- The button still spends exactly 3 action pips (`manual-3`). No spend behavior changed.

### v2.15.0 — "The Ledger Waits Its Turn"
Disable Device safety patch and task system prep. No new automation features.

- Removed Disable Device (`dev`) from automatic skill action spending.
- Disable Device now warns in combat instead of spending 3 actions: a notification appears and 0 pips are spent, while the PF1 roll continues normally.
- Added one-time migration (`skillAllowlistMigrated215`) to remove `dev` from the default skill auto-spend allowlist on first GM load; customized allowlists are never overwritten.
- Prepared for the future PF1.5 Multi-Round Task subsystem (Disable Device, Survival tracking, extended Heal, jury-rigging, ritual interruption, and custom GM tasks).

### v2.14.0 — "The Ledger Closes the Wrong Door"
First live PF1.5 action economy enforcement. There is no Full Attack in PF1.5.

Adds a **PF1.5 Mode** world setting (default ON). When enabled, the PF1 Full Attack button (`button[name="attack_full"]`) is removed from AttackDialog on render. The Single Attack button is untouched and rolls normally. Selector confirmed via v2.13.5 live diagnostics. No attack auto-spend, no swing tracking, no MAP injection, no pf1PreActionUse cancellation — those come later.

### v2.13.5 — "The Ledger Reads More Carefully"
Fixes two broken diagnostic surfaces from v2.13.4 and adds copy-friendly JSON output. Diagnostic-only; no gameplay changes.

`_diagNormalizeRoot` replaces bare `instanceof HTMLElement` checks — live testing showed PF1 passing a non-HTMLElement wrapper to `renderActorSheetPFCharacter`, causing the scan to bail silently. New helper accepts HTMLElement, DocumentFragment, jQuery wrapper, and generic array-like wrappers. Added targeted `renderAttackDialog` hook alongside the existing generic render hooks. All diagnostic log points now emit both the object (for DevTools inspection) and a JSON string (for copy/paste).

### v2.13.4 — "The Ledger Looks Before It Cuts"
Observer-only diagnostic pass. No gameplay behavior changes.

Adds four debug-gated diagnostic hooks to identify PF1 full-attack UI controls and `ActionUse` payload shape before implementing full-attack suppression in v2.14.0: `renderActorSheetPFCharacter` (scans actor sheet interactive elements for attack-related controls), `pf1RenderQuickActions` (scans token HUD quick actions), `renderApplication`/`renderApplicationV2` (logs AttackDialog contents when visible), and `pf1PreActionUse` (logs structured ActionUse payload — never cancels). All output gated behind Action Tracker Debug Logging. No pips spent, no controls hidden, no actions cancelled.

### v2.13.2 — "The Ledger Aligns"
CSS-only layout polish. No spend logic changes.

Action panel rows switched from flex to CSS grid (`grid-template-columns: 2.3rem 1fr`). Cost badge column is now a fixed width; label column fills the remainder with centred text. All three labels align at the same horizontal midpoint. Panel width unchanged.

### v2.13.1 — "The Ledger Abbreviates"
Label polish and behavioral documentation only. No spend logic changes.

Spend 3 row label changed from `DISABLE / FULL` to `D.DEV / F. CAST` for better visual alignment with the other rows. Cost remains 3 actions; spend behavior, reason key, and all-or-nothing enforcement are unchanged. Off-turn skill auto-spend block confirmed working and documented in DEV_NOTES.

### v2.13.0 — "The Ledger Decides"
Replaces the single Stride button with a compact floating Action Spend Panel.

Three generic manual spend buttons appear in a small parchment panel during active combat: **Swing / Move** (1 action), **Cast / Ready** (2 actions), **Disable / Full** (3 actions). Labels are illustrative only — they do not enforce action-type rules. Any spend is a plain pip deduction. The panel header shows the active combatant name. All spends are all-or-nothing: spending 2 with only 1 pip available spends 0 and warns. Condition-locked pips are never consumed. Ownership is re-validated at click time. Position still controlled by the per-client **Action Spend Panel Position** setting (setting key `moveButtonPosition` unchanged). Old `baph-stride-*` CSS classes removed; new `baph-action-panel*` classes replace them with the same position offsets. No attack automation, no token drag, no MAP/Strike counter, no ESM migration.

### v2.12.0 — "The Ledger Moves"
Adds a floating Stride button for one-click action spending during combat.

A fixed-position **Stride** button appears on screen during active combat. Clicking it spends 1 action from the current active combatant (`game.combat.combatant`) — not from any selected token. The button is visible only to users who can control the active combatant (or the GM). It disappears when combat ends and refreshes automatically on turn advance. Position is controlled by the per-client **Stride Button Position** setting (bottom-right by default, with three other corners available). The `bottom-right` variant sits to the left of the Foundry sidebar. On failure (no pips remaining, wrong user, combat ended mid-click), the button shows a notification and refreshes the pip row without spending anything. No token drag automation, no attack auto-spend, no MAP/Strike counter, no ESM migration.

### v2.11.2 — "The Ledger Knows More"
Expands Knowledge skill auto-spend to the full standard PF1 set. No other behavior changes.

Added six Knowledge sub-skills to `SKILL_ACTION_COSTS` (all cost 1 action): Knowledge Dungeoneering (`kdu`), Engineering (`ken`), Geography (`kge`), History (`khi`), Nobility (`kno`), and Planes (`kpl`). Combined with kar, kre, kna, klo from prior releases, all ten standard PF1 Knowledge sub-skills are now covered. Allowlist default updated accordingly. One-time migration upgrades existing confirmed v2.11.1 allowlists on first GM load; customized allowlists are never overwritten. Explicit failure log added to the skill handler when a spend attempt is blocked (e.g. insufficient pips for Disable Device). `per` (Perception) remains excluded.

### v2.11.1 — "The Ledger Remembers"
Migration fix. No new automation features.

**Root cause of v2.11.0 skill-spend failure:** Foundry world settings persist stored values across module updates — updating the `default` field in `game.settings.register` does not overwrite what's already saved in the world database. The world still held the old provisional allowlist from v2.9.9 (`acrobatics,bluff,...`), so every confirmed key was rejected as "not in allowlist."

**Fix:** One-time migration in `scripts/settings.js` detects the exact old provisional string on first GM load and replaces it with confirmed PF1 keys. Custom allowlists are untouched. Migration flag `skillAllowlistMigrated211` ensures it runs exactly once. `klo` (Knowledge Local, confirmed from live v2.11.0 debug output) added to `SKILL_ACTION_COSTS` and the default allowlist.

**On first load after update:** Check F12 for the migration log line (styled in Croaker red if a replacement ran, plain text if the setting was already up-to-date or customized).

### v2.11.0 — "The Ledger Spends"
Skill auto-spend is now live. Attack auto-spend and Move/Stride remain deferred.

**`scripts/action-tracker.js` — live skill auto-spend (v1.11):**
Adds a live `pf1ActorRollSkill` handler that automatically spends action pips when an active combatant makes a skill check. Gated behind `Auto-Spend on Skill Roll` in Module Settings (default OFF — you must enable it deliberately). Eleven skills supported with confirmed PF1 key strings from v2.10.x diagnostic testing: Acrobatics, Bluff, Intimidate, Stealth, Heal, Use Magic Device, Disable Device (3 pips, all-or-nothing), Sleight of Hand, Knowledge Arcana, Knowledge Religion, Knowledge Nature. Perception excluded intentionally. A 500ms dedupe guard prevents double-spending if the hook fires multiple times for the same roll. Nine decision gates with debug logging at each — enable `Action Tracker Debug Logging` to trace every spend decision in F12.

`pf1AttackRoll` remains diagnostic-only. Attack auto-spend deferred pending dedupe design.

**`scripts/settings.js` v1.1:**
`autoSkillSpend` and `skillAutoAllowlist` updated to reflect live status and confirmed PF1 key strings. `autoAttackSpend` and `moveButtonPosition` remain FUTURE.

### v2.10.1 — "The Ledger Stops Shouting"
Diagnostic cleanup only. No auto-spending active.

**`scripts/action-tracker.js` — diagnostic summarizer cleanup (v1.10):**
Removed all `arg?.data` probing from `_summarizeHookArg`. PF1 emits `ItemAction.data has been deprecated` compatibility warnings on every access to `.data` on an ItemAction object, and the v2.10.0 summarizer was triggering those on every `pf1AttackRoll` fire. All four `.data` paths (`arg?.data?.actor`, `arg?.data?.skill`, `arg?.data?.skillId`, `arg?.data?.skillKey`) are gone. Replaced with equivalent-or-broader non-deprecated paths via `arg?.action.*`, `arg?.subject.*`, `arg?.parent.*`. No `.data` access anywhere in the diagnostics block. Hooks remain observer-only; no pips are spent.

### v2.10.0 — "The Ledger Listens"
Diagnostic-only pass. No action auto-spending is active in this version.

**`scripts/action-tracker.js` — diagnostic hooks (v1.9):**
Added debug-gated `Hooks.on` listeners for `pf1AttackRoll` and `pf1ActorRollSkill`. When **Action Tracker Debug Logging** is enabled in Module Settings, every firing of these hooks logs the full raw argument list plus a shallow structured summary to the browser console (F12). The summary checks common actor paths, constructor names, top-level keys, and possible skill key fields without deep-traversing any Foundry document. No pips are spent. No state is mutated. Three new helpers support the summarizer: `_summarizePossibleActor`, `_summarizeHookArg`, `_summarizeHookArgs`. A duplicate-registration guard (`_baphActionDiagnosticsRegistered`) prevents double-registration if the ready hook fires unexpectedly more than once. A second `Hooks.once('ready')` block registers the diagnostics, kept separate from the macro API block for clarity.

All other module behavior is unchanged from v2.9.9. Manual pip clicking, turn reset, condition locking, weather, XP progression, and roll cards are untouched.

### v2.9.9 — "Automation Prep"
Scaffold-only patch. No user-facing behavior changes with default settings.

**`module.json`:**
Compatibility `minimum` tightened to `13.350` (matching `verified`). Added `relationships.requires` declaring the PF1e system dependency formally. No manifest or download changes.

**`scripts/settings.js` — new file:**
Centralised settings registration. Five new automation settings added, all inert and defaulting OFF: `autoAttackSpend`, `autoSkillSpend`, `skillAutoAllowlist`, `moveButtonPosition`, `debugLogging`. These register the Module Settings UI entries for future v2.10.0 automation but wire no behavior. Enabling them has no effect in this version.

**`scripts/action-tracker.js` — automation scaffold (v1.8):**
Added `_debugLog()` helper (gated on `debugLogging` setting), five inert automation helpers (`_getActiveCombatant`, `_getActiveCombatantForActor`, `_canUserControlCombatant`, `_spendActionForCombatant`, `_spendActionForActor`), and the `SKILL_ACTION_COSTS` scaffold constant (provisional key names, unverified). No hooks call any of these yet. `spendAction` and `spendReaction` on the macro API now return booleans (`true` if a pip was actually spent, `false` otherwise) — callers that ignored the return value are unaffected. `_spendActionForCombatant` enforces all-or-nothing spending: a 3-action cost requires 3 available pips or nothing is spent. Routine `console.log` calls gated behind `_debugLog` so they only appear in F12 when debug logging is enabled.

**`DEV_NOTES.md`:**
v2.10.0 automation plan updated: removed unverified pseudocode claiming specific hook argument signatures. Replaced with a diagnostic-first plan — v2.10.0's first step is to log raw `pf1AttackRoll` and `pf1ActorRollSkill` payloads with `debugLogging` enabled to confirm argument positions and skill key format before any spend wiring is added.

### v2.9.8 — "The Seams Hold"
Conservative v13 + PF1 compatibility patch. No user-facing behavior changes.

**`scripts/roll-cards.js` — hook rename (v1.2):**
Replaced `Hooks.on('renderChatMessage', ...)` with `Hooks.on('renderChatMessageHTML', ...)`. `renderChatMessage` is the v12 hook name; v13 renamed it to `renderChatMessageHTML` to signal the html argument is always a native `HTMLElement`. The old hook fires for backward compat in some v13 builds but is not guaranteed. Also replaced the inline `HTMLElement/jQuery` normalization with the shared `_baphNormalizeHtml()` helper, consistent with every other hook in the module. All nat 20 / nat 1 detection methods, result bar logic, and label injection are completely unchanged.

**`scripts/xp-progression.js` — lifecycle hook (v1.2):**
Replaced `Hooks.once('init', ...)` with `Hooks.once('pf1PostInit', ...)`. `init` fires during Foundry's own initialization, before PF1e has bootstrapped `CONFIG.PF1` — writing the XP table at that point is a race that PF1e can win by overwriting values immediately after. `pf1PostInit` fires after PF1e has fully populated its config, which is the correct point to override PF1-owned data. Added a guard that checks `CONFIG?.PF1?.CHARACTER_EXP_LEVELS?.fast` exists before writing; logs a clear warning and returns safely if the path is absent rather than throwing. Campaign XP values are byte-for-byte identical.

**`scripts/action-tracker.js` — ownership hardening (v1.7):**
Broadened the `isOwner` computation in `_refreshPipRow()` and the `renderCombatTracker` injection from `game.user.isGM || combatant.isOwner` to additionally include `combatant.actor?.isOwner || combatant.token?.isOwner`. The original check is correct for fully-linked tokens; the fallbacks cover unlinked tokens and edge cases where the actor or token ownership chain resolves before `combatant.isOwner` does (e.g., during combatant setup or when another module manipulates the combatant object). No change to turn reset, pip state management, condition reading, or any other behavior.

**`DEV_NOTES.md` — new file:**
Documents the deferred ESM migration task (`"scripts"` → `"esmodules"`) with rationale, recommended approach (`scripts/main.mjs` entry point), and an explicit "do not do mid-campaign" caution.

### v2.9.7 — "Render Is the Truth"
- **Bug fix (action tracker reset timing):** the combatant whose turn was just ENDED was getting their pips reset, instead of the new active combatant having theirs reset at turn START. This was misleading — reactions and unspent actions appeared to refresh prematurely. Root cause: the three turn-change hook handlers (`pf1PostTurnChange` / `combatTurn` / `combatRound`) were trying to compute "the new active combatant" by reading `combat.current.turn` during the hook fire, but that value's freshness during those hooks is unreliable across versions and across module interactions (notably `monks-combat-details`, which triggers initiative re-rolls on round advance).
- **Architecture:** switched the action tracker from hook-based turn detection to a **render-based self-correcting** approach. Each pipState entry now carries a `_resetForRound` marker. Inside `renderCombatTracker` (which Foundry guarantees fires after combat state is fully updated), we look at which combatant entry has the `.active` CSS class — that's Foundry's own truth. If their `_resetForRound` doesn't match `combat.round`, we reset their state and update the marker. Idempotent across multiple renders, independent of hook firing order, self-correcting on any later render. Removed the three turn-change hook handlers, the dedupe Set, and `_handleTurnChange`.
- **Behavior unchanged in intent:** pips still reset at the START of each combatant's own next turn. Reactions spent during other creatures' turns persist correctly until your turn comes back around — which is what we wanted from the start, but is now actually what happens.
- One log line per actual reset (`Reset pips for {name} (round N)`) so the reset cadence is observable in F12 if anything goes sideways.

### v2.9.6 — "Twin Trackers, Safer Hooks"
- **Bug fix (action tracker popout desync):** when the Encounter Tracker was popped out into its own window, clicking a pip would only update the sidebar tracker or the popout — not both. The click reached the right state (state is keyed on combatantId and shared between the two rendered rows), but `_refreshPipRow` was using `querySelector`, which only returns the first match in document order. Switched to `querySelectorAll` and the function now replaces every matching row. Sidebar and popout stay in sync regardless of where the click happens.
- **Bug fix (turn-hook crashes):** `combatTurn` and `combatRound` handlers in both `action-tracker.js` and `condition-overlay.js` could throw `Cannot read properties of undefined (reading 'length')` / `(reading '0')` during a transient state where `combat.turns` is briefly undefined or empty. Observed specifically when `monks-combat-details` triggers initiative re-rolls on round advance. Added `Array.isArray` + length guards and index clamping in all four hook paths. The hooks now no-op safely when combat data isn't ready, rather than throwing.
- **Cleanup:** removed `[DIAG]` diagnostic console.log calls from the action tracker's manual-click chain. v1.4's button conversion + isOwner re-derivation fixed the click bug; the diagnostics served their purpose and are no longer needed.
- **Documented:** pip reset timing is at the start of the creature's own next turn (correct for PF2-style reaction economy — reactions spent during other creatures' turns should persist until this combatant acts again). This was already the behavior; the behavior docstring just made it explicit.

### v2.9.5 — "Coins, Not Cards"
- **Action tracker pips converted from `<div>` to `<button type="button">`.** Manual pip clicks were reported as unresponsive after a recent update. Native buttons handle clicks more reliably than divs in the combat-tracker sidebar — Foundry's built-in handlers, Token Action HUD, accessibility tooling, and various delegated event paths all expect real button elements. The CSS gets a small `appearance: none; padding: 0; font: inherit;` reset so the coin-on-parchment styling lands identically.
- **Action tracker row event suppression slimmed.** Was blocking five events (mousedown/mouseup/click/pointerdown/pointerup); now blocks just `mousedown` (Foundry's `_onCombatantMouseDown` trigger that opens the actor sheet) and `click` (belt-and-suspenders). The other three were over-broad and could conflict with delegated handlers from other modules.
- **Action tracker `_refreshPipRow` now re-derives `isOwner` from the live combatant** rather than reading from the old DOM's stale dataset. Defends against a subtle perpetuation bug: if any initial render captured `isOwner=false` (game.user not yet resolved, ownership flag not yet propagated, etc.), the old code would carry that broken state forward forever and the pips would never become clickable.

### v2.9.4 — "Hardening Pass"
- **Bug fix (weather):** the SC date-time-change hook's day-marker (`lastPostedDate`) was only updated when chat posting was enabled. With chat off, the marker never advanced — so every subsequent SC time bump (including 6-second combat ticks) re-entered the full handler, re-read settings, and re-called `generateTodayWeather`. Worse, re-enabling chat mid-day could surprise the GM with a back-posted weather card. Renamed to `lastProcessedDate` and updated unconditionally; days are now marked processed regardless of whether they were posted. The v2.9.2 combat-spam guard now actually short-circuits cleanly in both toggle states.
- **Hardening (action tracker):** turn-change handler refactored to match the v2.5 condition-overlay pattern.
- **Leak fix (condition overlay):** the Token HUD condition panel's `MutationObserver` hoisted to outer scope; `_teardown()` shared so both close paths disconnect cleanly.
- **New file:** `scripts/dom-utils.js` — tiny shared helper `_baphNormalizeHtml(html)`.

### v2.9.3 — "The Reroll Actually Rerolls"
- **Bug fix:** the Reroll button was producing the same weather every time. Added a per-day `rerollSalt` to the weather state.

### v2.9.2 — "Stop Telling Me About the Weather Every Six Seconds"
- **Bug fix:** Weather card was posting to chat after every combat turn.

### v2.9.1 — "The Reroll Stops Talking to Itself"
- **Cleanup:** `weather-ui.js` redundant `today()` call removed.

### v2.9.0 — "The Ledger Opens Its Desk"
- **New:** Weather Config UI (ApplicationV2).
- **Critical Fix:** `Math.clamp` → `Math.clamped`.
- **Critical Fix:** `getWeatherFor` async/await race fixed.
- **Manifest:** Minimum compatibility raised to v13.

### v2.8.0 — "The Ledger Reads the Sky"
- **New:** Weather engine with climate zones and Simple Calendar Reborn integration.

### v2.7.0 — "The Ledger Counts Slower"
- **Updated:** Early-game XP ramp revised.

### v2.6.0 — "The Ledger Counts the Cost"
- **New:** Custom XP progression table.

### v2.5.1 — "The Ink Holds"
- **Critical Fix:** Roll card result bar no longer wraps `h3.dice-total`.

### v2.5.0 — "The Ledger Notes the Result"
- **New:** Roll Card Styler.

### v2.4.0 — "Croaker's Ledger"
- Full theme pivot to battered mercenary ledger aesthetic.

---

## Aesthetic Rules — Croaker's Ledger

| Rule | Value |
|------|-------|
| Brightest value | `#e8dfd0` (fresh vellum) — no pure white |
| Background (main) | `#d1c6b4` (field parchment) |
| Background (worn) | `#beb09b` (mud-stained parchment) |
| Sidebar / chrome | `#8a7b66` (scuffed leather) |
| Primary text | `#2a231d` (oxidized iron gall ink) |
| Secondary text | `#5e5246` (watered-down faded ink) |
| Accent (text) | `#846528` (oxidized bronze — readable) |
| Accent (chrome) | `#9e7d43` (tarnished brass — decorative) |
| Accent hover | `#b8943e` (polished brass — active states) |
| Danger / active tab | `#6e2a22` (dried blood) |
| No neon/cyan/digital glow | Everything reads as physical materials |
| Font: Labels/Headings | Courier Prime |
| Font: Body/Descriptions | Alegreya |
| Font: Numbers only | IBM Plex Mono |

---

## Server Deployment

```
/opt/foundrydata/Data/modules/baphomet-utils/
```

---

## Release Workflow

Pushing a version tag automatically builds and publishes a GitHub release:

```bash
git tag vX.Y.Z          # e.g. v2.25.4 — match module.json
git push origin main --tags
```

The GitHub Actions workflow builds the module zip and attaches both `module.json` and `baphomet-utils.zip` to the release.
