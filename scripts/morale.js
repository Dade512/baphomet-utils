/* ============================================================
   BAPHOMET UTILS — PC MORALE CHECKS v1.0
   Module v2.50.0 — "Hold the Line" (GOAL_v2.50.0_HOLD_THE_LINE, A3)

   When an ally in a started combat goes from 0 or more HP to below 0, the party's
   nerve is tested and the module keeps the score:

     1. The ACTIVE GM's client keeps a local HP cache, sees the fall, batches the falls
        of one moment (300 ms) and opens a GM-only confirm WINDOW (never a chat card).
     2. The GM corrects what the module cannot know (a summon, a missing CR, a PC who
        could not see) and requests the checks. The DC never leaves that window.
     3. Each ticked PC's owner gets a PROMPT with no DC in it, and rolls their own Will
        save through pf1's own dialog (no Take 10 / Take 20). The GM's client judges the
        save from the chat message itself and keeps the STREAK.
     4. A first failure is Wavering (a reminder, nothing blocked); a second in a row is
        Fleeing held with no countdown and a public RALLY card; a successful rally, the
        GM's X or the end of the combat clears it.
     5. `game.baphometMorale.forceCheck({ dc, label })` opens the same window for a
        dread boss (A4 will call it).

   Design of record: M1-M5 (Michael, 2026-12-13) and D1-D12, Q1-Q12 (the A3 brief); the
   C-calls are the GOAL's. Rulings carried here: M1 GM-only window; M2 Rally on a public
   card; M3 trigger = 0 or more to below 0; M4 a natural 1 fails and a natural 20 passes;
   M5 no Take 10 / Take 20 on a morale save.

   Traps (each resolved where named):
     T-1   `preUpdateActor` runs only on the writer's client - detection reads a GM-side cache.
     T-2   pf1 writes `hp.offset`, never `hp.value` - the cache holds the PREPARED value.
     T-3   Foundry's `expandObject` splits dotted keys at every depth - every flag map is
           keyed by COMBATANT id, never an actor UUID.
     T-4   a socketlib payload reaches every client - no DC in any prompt, outcome or card.
     T-5   pf1's `dc` option prints the DC on the card and in the dialog - never passed;
           `skipDialog: false` is passed so the vs-fear box shows.
     T-6   a message claimed by a player is trusted only after author, save, speaker and
           receipt are checked on the GM (baphMoraleResult).
     T-7   the module's own removals (expiry, escalation, combat end) carry
           `{ baphMoraleExpire: true }` and the fear-removed watcher skips them.
     T-8   the rallier comes from the verified sender (`this.socketdata.userId`), never
           the payload.
     T-9   `deleteCombat` reads the document it is given, not `game.combats`.
     T-10  with `pcMoraleChecks` off every morale hook returns at its first line.
     T-11  every morale write runs on `_baphMoraleQueue`, and a queued task never awaits a
           write its own action enqueues (the rally's success: the result task removes
           Fleeing and returns; the fear-removed watcher's job runs next on the chain).

   Loaded AFTER scripts/condition-overlay.js (it uses game.baphometConditions and
   game.baphometActions at run time). Nothing here edits action-tracker.js or the
   condition overlay's functions.

   For Foundry VTT v13 + PF1e System
   ============================================================ */

const BAPH_MORALE_ID = 'baphomet-utils';

/* ----------------------------------------------------------
   GATES AND SMALL HELPERS
   ---------------------------------------------------------- */

function _baphMoraleOn() {
  try { return game.settings.get(BAPH_MORALE_ID, 'pcMoraleChecks') === true; } catch (e) { return false; }
}

function _baphMoraleActiveGM() {
  return !!(game.user?.isGM && game.user === game.users?.activeGM);
}

// The combat the turn engine runs (C-18): the active combat, not the one this client views.
function _baphMoraleEngineCombat() {
  return game.combats?.active ?? null;
}

function _baphMoraleEsc(value) {
  return foundry.utils.escapeHTML(String(value ?? ''));
}

function _baphMoraleHp(actor) {
  const v = Number(actor?.system?.attributes?.hp?.value);
  return Number.isFinite(v) ? v : null;
}

function _baphMoraleIsFriendly(combatant) {
  return combatant?.token?.disposition === CONST.TOKEN_DISPOSITIONS.FRIENDLY;
}

function _baphMoraleIsHostile(combatant) {
  return combatant?.token?.disposition === CONST.TOKEN_DISPOSITIONS.HOSTILE;
}

// The turn order, falling back to the combatant collection.
function _baphMoraleOrdered(combat) {
  const turns = Array.isArray(combat?.turns) && combat.turns.length ? combat.turns : Array.from(combat?.combatants ?? []);
  return turns;
}

// Conscious in FEAT-2's sense: prepared HP 0 or more and none of pf1's unconscious / dead / sleep.
function _baphMoraleConscious(actor) {
  const hp = _baphMoraleHp(actor);
  if (hp === null || hp < 0) return false;
  const st = actor?.statuses;
  return !(st?.has?.('unconscious') || st?.has?.('dead') || st?.has?.('sleep'));
}

// Fear-immune: `traits.ci` only (its prepared `total` is a Set).
function _baphMoraleImmune(actor) {
  const ci = actor?.system?.traits?.ci?.total;
  if (ci instanceof Set) return ci.has('fear');
  if (Array.isArray(ci)) return ci.includes('fear');
  return false;
}

function _baphMoraleFleeingTier(actor) {
  try { return Number(game.baphometConditions?.getTier?.(actor, 'fleeing')) || 0; } catch (e) { return 0; }
}

function _baphMoraleOwners(actor) {
  return (game.users?.contents ?? Array.from(game.users ?? [])).filter(u => !u.isGM && actor?.testUserPermission?.(u, 'OWNER'));
}

function _baphMoraleGmIds() {
  return ChatMessage.getWhisperRecipients('GM').map(u => u.id);
}

function _baphMoraleResolveActor(uuid) {
  try {
    const doc = fromUuidSync(uuid);
    if (doc?.documentName === 'Actor') return doc;
    if (doc?.actor) return doc.actor;
  } catch (e) { /* fall through to the world collection */ }
  return typeof uuid === 'string' && uuid.startsWith('Actor.') ? (game.actors?.get(uuid.slice(6)) ?? null) : null;
}

function _baphMoraleFindBuff(actor, key) {
  return actor?.items?.find?.(i => i.type === 'buff' && i.getFlag(BAPH_MORALE_ID, 'conditionKey') === key) ?? null;
}

function _baphMoraleAuthorId(message) {
  return message?.author?.id ?? message?._source?.author ?? null;
}

const _baphMoraleSleep = (ms) => new Promise(res => setTimeout(res, ms));

/* ----------------------------------------------------------
   THE GM'S OWN STATE (never in a flag, never in a payload)
   ---------------------------------------------------------- */

const _baphMoraleHpCache = new Map();   // actor uuid -> prepared hp.value (D1)
const _baphMoraleRequests = new Map();  // request id -> request (FEAT-3)
const _baphMoraleReceipts = new Map();  // chat message id -> the GM's receipt time (C-6)
const _baphMoralePrompts = new Map();   // request id -> this client's open prompt (FEAT-3)
const _baphMoraleSteps = new Set();     // queued or running confirm steps
let _baphMoraleBatch = null;            // { combatId, ids, timer } (D2)
let _baphMoraleWindow = null;           // { app, combatId } - the open confirm window (D3)
let _baphMoraleSocket = null;

// Every morale write runs here, one at a time (C-12). A task NEVER awaits a write its own action enqueues (T-11).
let _baphMoraleQueue = Promise.resolve();
function _baphMoraleEnqueue(task) {
  const run = _baphMoraleQueue.then(() => task());
  _baphMoraleQueue = run.catch(err => { console.error(`${BAPH_MORALE_ID} | morale task failed`, err); });
  return run;
}

// Confirm steps (windows) ride the same chain: a step waits behind an open window (D3, FEAT-1) and every write behind it.
// A step's own writes are awaited directly, never enqueued from inside it (T-11).
function _baphMoraleEnqueueStep(step) {
  step.cancelled = false;
  _baphMoraleSteps.add(step);
  _baphMoraleEnqueue(() => _baphMoraleRunStep(step))
    .catch(err => { console.error(`${BAPH_MORALE_ID} | morale step failed`, err); })
    .then(() => { _baphMoraleSteps.delete(step); });
}

/* ----------------------------------------------------------
   THE RECORD - Combat flag `flags.baphomet-utils.morale`, keyed by combatant id (T-3, C-3)
   { streak: { [cbId]: n }, fleeing: [cbId], excluded: [cbId], lastCr, wavering: { [cbId]: { afterSeq, round,
     ownTurn, reminded } }, rally: { [cbId]: round }, cards: { [cbId]: messageId } }
   Written only by the active GM through `_baphMoraleQueue` (a step's own write is awaited inside it).
   ---------------------------------------------------------- */

function _baphMoraleIsMap(v) {
  return !!v && typeof v === 'object' && !Array.isArray(v);
}

function _baphMoraleRec(combat) {
  const raw = combat?.getFlag?.(BAPH_MORALE_ID, 'morale');
  const r = raw && typeof raw === 'object' ? foundry.utils.deepClone(raw) : {};
  return {
    streak: _baphMoraleIsMap(r.streak) ? r.streak : {},
    fleeing: Array.isArray(r.fleeing) ? r.fleeing : [],
    excluded: Array.isArray(r.excluded) ? r.excluded : [],
    lastCr: Number.isFinite(r.lastCr) ? r.lastCr : null,
    wavering: _baphMoraleIsMap(r.wavering) ? r.wavering : {},
    rally: _baphMoraleIsMap(r.rally) ? r.rally : {},
    cards: _baphMoraleIsMap(r.cards) ? r.cards : {},
  };
}

// `flat` keys are paths under the record ('streak.<id>', 'fleeing', 'wavering.-=<id>' ...); arrays are written whole.
async function _baphMoraleWrite(combat, flat) {
  const keys = Object.keys(flat);
  if (!combat || !keys.length) return;
  const update = {};
  for (const k of keys) update[`flags.${BAPH_MORALE_ID}.morale.${k}`] = flat[k];
  await combat.update(update);
}

/* ----------------------------------------------------------
   FEAT-1 - DETECTION: an ally falls below 0 (M3; D1, D2, D3; T-1, T-2)
   ---------------------------------------------------------- */

// Seeds the cache from every combatant of the engine combat (ready, createCombatant, a round or start change, the
// setting turned on - C-9). The setting's onChange calls this through `globalThis._baphMoraleSeed`.
function _baphMoraleSeed() {
  if (!_baphMoraleOn()) return;
  if (!_baphMoraleActiveGM()) return;
  const combat = _baphMoraleEngineCombat();
  if (!combat) return;
  for (const c of combat.combatants) {
    const actor = c.actor;
    const hp = _baphMoraleHp(actor);
    if (actor?.uuid && hp !== null) _baphMoraleHpCache.set(actor.uuid, hp);
  }
}

Hooks.on('updateActor', (actor) => {
  if (!_baphMoraleOn()) return;
  if (!_baphMoraleActiveGM()) return;
  try {
    const uuid = actor?.uuid;
    const now = _baphMoraleHp(actor);
    if (!uuid || now === null) return;
    const had = _baphMoraleHpCache.has(uuid);
    const old = _baphMoraleHpCache.get(uuid);
    _baphMoraleHpCache.set(uuid, now);
    if (!had) return;                       // no cached value: store and stop
    if (!(old >= 0 && now < 0)) return;     // a fall is old >= 0 and new < 0 (M3)
    const combat = _baphMoraleEngineCombat();
    if (!combat || combat.started !== true) return;
    for (const c of combat.combatants) {
      if (c.actor?.uuid === uuid && _baphMoraleIsFriendly(c)) _baphMoraleBatchAdd(combat.id, c.id);
    }
  } catch (err) {
    console.error(`${BAPH_MORALE_ID} | morale could not read an actor update`, err);
  }
});

Hooks.on('createCombatant', (combatant) => {
  if (!_baphMoraleOn()) return;
  if (!_baphMoraleActiveGM()) return;
  try {
    const combat = _baphMoraleEngineCombat();
    if (!combat || combatant?.parent?.id !== combat.id) return;
    const actor = combatant.actor;
    const hp = _baphMoraleHp(actor);
    if (actor?.uuid && hp !== null) _baphMoraleHpCache.set(actor.uuid, hp);
  } catch (err) {
    console.error(`${BAPH_MORALE_ID} | morale could not seed a new combatant`, err);
  }
});

// D2: the first fall opens a 300 ms window; every fall inside it joins the batch.
function _baphMoraleBatchAdd(combatId, combatantId) {
  if (!_baphMoraleBatch) {
    _baphMoraleBatch = { combatId, ids: [], timer: setTimeout(_baphMoraleBatchClose, 300) };
  }
  if (!_baphMoraleBatch.ids.includes(combatantId)) _baphMoraleBatch.ids.push(combatantId);
}

function _baphMoraleBatchClose() {
  const batch = _baphMoraleBatch;
  _baphMoraleBatch = null;
  if (!batch) return;
  if (!_baphMoraleOn()) return;
  if (!_baphMoraleActiveGM()) return;
  _baphMoraleEnqueueStep({ combatId: batch.combatId, kind: 'fall', fallen: batch.ids, label: null, dc: null });
}

/* ----------------------------------------------------------
   FEAT-2 - THE GM CONFIRM WINDOW (M1; Q2, Q3, Q4; D4; C-1)
   ---------------------------------------------------------- */

function _baphMoraleDcOf(cr, downedCount) {
  return 10 + Math.floor((Number(cr) || 0) / 2) + 4 * downedCount;
}

// What the window shows, computed when its own window opens (D3).
function _baphMoraleModel(combat, step) {
  const rec = _baphMoraleRec(combat);
  const ordered = _baphMoraleOrdered(combat);

  const downed = [];
  for (const c of ordered) {
    const hp = _baphMoraleHp(c.actor);
    if (_baphMoraleIsFriendly(c) && hp !== null && hp < 0) downed.push({ id: c.id, name: c.name, on: !rec.excluded.includes(c.id) });
  }

  // The highest CR among standing hostiles (HP above 0); the first in turn order wins a tie.
  let best = null;
  for (const c of ordered) {
    if (!_baphMoraleIsHostile(c)) continue;
    const hp = _baphMoraleHp(c.actor);
    if (hp === null || hp <= 0) continue;
    const raw = Number(c.actor?.system?.details?.cr?.total);
    const cr = Number.isFinite(raw) ? raw : 0;
    if (best === null || cr > best.cr) best = { name: c.name, cr };
  }
  const computed = best ? best.cr : 0;
  let cr;
  let source;
  if (computed === 0 && Number.isFinite(rec.lastCr)) {
    cr = rec.lastCr;
    source = '½ CR — your value';
  } else {
    cr = computed;
    source = best ? `½ CR of ${best.name}` : '½ CR — no standing enemy';
  }

  const checkers = [];
  const immune = [];
  for (const c of ordered) {
    const actor = c.actor;
    if (!actor || actor.type !== 'character') continue;
    const owners = _baphMoraleOwners(actor);
    if (!owners.length) continue;
    if (!_baphMoraleConscious(actor)) continue;
    if (rec.fleeing.includes(c.id) || _baphMoraleFleeingTier(actor) > 0) continue;
    if (_baphMoraleImmune(actor)) { immune.push({ id: c.id, name: c.name }); continue; }
    checkers.push({ id: c.id, name: c.name, gmRolls: !owners.some(u => u.active) });
  }

  const fixedDc = Number.isFinite(step.dc);
  const trigger = step.kind === 'force'
    ? String(step.label ?? 'Forced check')
    : step.fallen.map(id => combat.combatants.get(id)?.name).filter(Boolean).join(', ');
  const dc = fixedDc ? Number(step.dc) : _baphMoraleDcOf(cr, downed.filter(d => d.on).length);
  return { trigger, downed, cr, source, checkers, immune, fixedDc, dc };
}

function _baphMoraleWindowHtml(m) {
  const e = _baphMoraleEsc;
  const downedRows = m.downed.length
    ? m.downed.map(d => `<label class="baph-morale-row"><input type="checkbox" name="downed" value="${e(d.id)}"${d.on ? ' checked' : ''}> ${e(d.name)}</label>`).join('')
    : '<p class="baph-morale-none">No ally is below 0 HP.</p>';
  const checkerRows = m.checkers.length
    ? m.checkers.map(c => `<label class="baph-morale-row"><input type="checkbox" name="checker" value="${e(c.id)}" checked> ${e(c.name)}${c.gmRolls ? ' <span data-morale="gm-rolls">GM rolls</span>' : ''}</label>`).join('')
    : '<p class="baph-morale-none">No PC is asked to check.</p>';
  const immuneList = m.immune.length
    ? `<ul class="baph-morale-immune" data-morale="immune">${m.immune.map(i => `<li data-combatant-id="${e(i.id)}">${e(i.name)} — immune</li>`).join('')}</ul>`
    : '';
  const missing = m.cr === 0 ? '<span data-morale="cr-missing">No CR set — type it</span>' : '';
  const breakdown = m.fixedDc ? '' : '<p class="baph-morale-breakdown" data-morale="breakdown"></p>';
  return `<div class="baph-morale-body">
    <p class="baph-morale-trigger"><strong>Trigger:</strong> <span data-morale="trigger">${e(m.trigger)}</span></p>
    <fieldset class="baph-morale-group"><legend>Allies below 0 HP (each adds +4)</legend>${downedRows}</fieldset>
    <div class="baph-morale-field"><label>Highest standing enemy CR <input type="number" name="cr" value="${e(m.cr)}" step="any"></label>
      <span class="baph-morale-source" data-morale="cr-source">${e(m.source)}</span>
      <span class="baph-morale-slot">${missing}</span></div>
    <div class="baph-morale-field"><label>DC <input type="number" name="dc" value="${e(m.dc)}"></label></div>
    ${breakdown}
    <fieldset class="baph-morale-group"><legend>Will saves requested</legend>${checkerRows}${immuneList}</fieldset>
  </div>`;
}

// The window's own inputs: recompute the DC until the GM types in it (Q4); the CR warning follows the CR field.
function _baphMoraleWireWindow(el, model) {
  if (!el || el.dataset.baphMoraleWired === '1') return;
  el.dataset.baphMoraleWired = '1';
  const crInput = el.querySelector('input[name="cr"]');
  const dcInput = el.querySelector('input[name="dc"]');
  const slot = el.querySelector('.baph-morale-slot');
  const sourceEl = el.querySelector('[data-morale="cr-source"]');
  const state = { dcTyped: false };

  const sync = () => {
    const raw = Number(crInput?.value);
    const cr = Number.isFinite(raw) ? raw : 0;
    const missing = slot?.querySelector('[data-morale="cr-missing"]') ?? null;
    if (cr === 0 && !missing && slot) {
      const span = document.createElement('span');
      span.dataset.morale = 'cr-missing';
      span.textContent = 'No CR set — type it';
      slot.appendChild(span);
    } else if (cr !== 0 && missing) {
      missing.remove();
    }
    if (sourceEl && cr !== model.cr && sourceEl.dataset.baphMoraleEdited !== '1') {
      sourceEl.dataset.baphMoraleEdited = '1';
      sourceEl.textContent = '½ CR — your value';
    }
    if (model.fixedDc || state.dcTyped) return;
    const n = el.querySelectorAll('input[type="checkbox"][name="downed"]:checked').length;
    const dc = _baphMoraleDcOf(cr, n);
    if (dcInput) dcInput.value = String(dc);
    const breakdown = el.querySelector('[data-morale="breakdown"]');
    if (breakdown) breakdown.textContent = `10 + ${Math.floor(cr / 2)} (½ CR ${cr}) + ${4 * n} (4 × ${n} down) = ${dc}`;
  };

  for (const evt of ['input', 'change']) {
    crInput?.addEventListener(evt, sync);
  }
  for (const box of el.querySelectorAll('input[type="checkbox"][name="downed"]')) {
    for (const evt of ['input', 'change']) box.addEventListener(evt, sync);
  }
  dcInput?.addEventListener('input', () => { state.dcTyped = true; });
  sync();
}

function _baphMoraleCollect(el) {
  const num = (name) => {
    const i = el?.querySelector?.(`input[name="${name}"]`);
    const v = Number(i?.value);
    return i && i.value !== '' && Number.isFinite(v) ? v : null;
  };
  const boxes = (name) => Array.from(el?.querySelectorAll?.(`input[type="checkbox"][name="${name}"]`) ?? []).map(i => ({ id: i.value, on: i.checked === true }));
  return { action: 'request', cr: num('cr'), dc: num('dc'), downed: boxes('downed'), checkers: boxes('checker') };
}

async function _baphMoraleRunStep(step) {
  if (step.cancelled) return;
  if (!_baphMoraleOn()) return;
  if (!_baphMoraleActiveGM()) return;
  const combat = game.combats?.get(step.combatId) ?? null;
  if (!combat || combat.started !== true || combat.id !== _baphMoraleEngineCombat()?.id) return;

  const model = _baphMoraleModel(combat, step);
  const title = `Morale check — ${model.trigger}`;
  const holder = { app: null };
  _baphMoraleWindow = { holder, combatId: combat.id };
  let result = null;
  try {
    result = await foundry.applications.api.DialogV2.wait({
      window: { title },
      classes: ['baph-morale-window'],
      position: { width: 500 },
      content: _baphMoraleWindowHtml(model),
      buttons: [
        { action: 'request', label: 'Request checks', default: true, callback: (event, button, dialog) => _baphMoraleCollect(dialog.element) },
        { action: 'dismiss', label: 'Dismiss', callback: () => ({ action: 'dismiss' }) },
      ],
      rejectClose: false,
      render: (event, dialog) => {
        holder.app = dialog;
        _baphMoraleWireWindow(dialog.element, model);
      },
    });
  } finally {
    _baphMoraleWindow = null;
  }
  if (step.cancelled || result?.action !== 'request') return;       // Dismiss records nothing and sends nothing
  if (!_baphMoraleOn() || game.combats?.get(step.combatId) !== combat) return;
  await _baphMoraleApplyRequest(combat, model, step, result);
}

// Request checks: one write to the record, then one prompt to each ticked checker (FEAT-2).
async function _baphMoraleApplyRequest(combat, model, step, result) {
  const rec = _baphMoraleRec(combat);
  const dc = Number.isFinite(result.dc) ? result.dc : model.dc;

  const flat = {};
  if (Number.isFinite(result.cr)) flat.lastCr = result.cr;
  const excluded = new Set(rec.excluded);
  for (const d of result.downed ?? []) if (d.on === false && model.downed.some(x => x.id === d.id)) excluded.add(d.id);
  if (excluded.size !== rec.excluded.length) flat.excluded = Array.from(excluded);
  for (const i of model.immune) flat[`streak.${i.id}`] = 0;          // a fear-immune PC's pass (§ 7a, C-16)

  const wanted = (result.checkers ?? []).filter(x => x.on === true).map(x => x.id).filter(id => model.checkers.some(c => c.id === id));
  const requests = [];
  for (const id of wanted) {
    const q = _baphMoraleMakeRequest(combat, id, step.kind, dc, model.trigger);
    if (q) requests.push(q);
  }

  await _baphMoraleWrite(combat, flat);       // this runs inside a queued step: never enqueue from here (T-11)
  for (const q of requests) await _baphMoraleSendPrompt(q);
}

/* ----------------------------------------------------------
   FEAT-3 - THE REQUEST, THE PROMPT AND THE ROLL (Q5, Q6; M5; T-4, T-5; C-2, C-4)
   ---------------------------------------------------------- */

// The roller: the active non-GM owner, preferring the user whose character it is; with none, the active GM.
function _baphMoraleRoller(actor) {
  const owners = _baphMoraleOwners(actor).filter(u => u.active);
  return owners.find(u => u.character?.id === actor?.id) ?? owners[0] ?? game.users?.activeGM ?? game.user;
}

function _baphMoraleMakeRequest(combat, combatantId, kind, dc, names) {
  const actor = combat.combatants.get(combatantId)?.actor;
  if (!actor) return null;
  const now = Date.now();
  for (const old of _baphMoraleRequests.values()) {
    if (old.combatantId === combatantId && !old.superseded) old.superseded = true;      // D7
    else if (old.superseded && now - old.sentAt > 30 * 60 * 1000) _baphMoraleRequests.delete(old.requestId);
  }
  const q = {
    requestId: foundry.utils.randomID(),
    combatId: combat.id,
    combatantId,
    actorUuid: actor.uuid,
    kind,
    dc,
    sentAt: now,
    rollerId: _baphMoraleRoller(actor)?.id ?? game.user.id,
    names: String(names ?? ''),
    superseded: false,
    consumed: false,
  };
  _baphMoraleRequests.set(q.requestId, q);
  return q;
}

// The prompt goes out through socketlib; the payload is exactly these six keys - no dc, no total (T-4).
async function _baphMoraleSendPrompt(q) {
  const payload = { requestId: q.requestId, combatId: q.combatId, combatantId: q.combatantId, actorUuid: q.actorUuid, kind: q.kind, names: q.names };
  try {
    if (!_baphMoraleSocket) throw new Error('the morale socket is not registered');
    q.sentAt = Date.now();                  // the boundary is the send (C-6): a message the GM received before this is too early
    await _baphMoraleSocket.executeAsUser('baphMoralePrompt', q.rollerId, payload);
  } catch (err) {
    console.warn(`${BAPH_MORALE_ID} | morale prompt could not be delivered`, err);
    ui.notifications?.warn?.(`Morale: the prompt for ${_baphMoraleResolveActor(q.actorUuid)?.name ?? 'a PC'} could not be delivered — roll it from the GM seat or drop the request.`);
  }
}

const _BAPH_MORALE_REFUSAL = {
  'no-request': 'that check is no longer waiting',
  'superseded': 'a newer check replaced that one',
  'not-roller': "that check is someone else's",
  'no-message': 'that roll does not answer this check',
  'wrong-author': 'that roll does not answer this check',
  'not-will': 'that roll does not answer this check',
  'wrong-speaker': 'that roll does not answer this check',
  'too-early': 'that roll does not answer this check',
  'static-roll': 'a save is always rolled — no Take 10 or Take 20',
};

// The player's handler: acts only when the verified sender is a GM, opens the prompt WITHOUT awaiting it, returns at once.
function _baphMoraleSocketPrompt(payload = {}) {
  if (!_baphMoraleOn()) return { shown: false, reason: 'off' };
  const sender = game.users?.get(this?.socketdata?.userId);
  if (!sender?.isGM) return { shown: false, reason: 'not-gm' };
  try {
    const { requestId, combatId, combatantId, actorUuid, kind, names } = payload ?? {};
    if (![requestId, combatId, combatantId, actorUuid, kind].every(v => typeof v === 'string' && v !== '')) return { shown: false, reason: 'bad-payload' };
    if (!_baphMoraleResolveActor(actorUuid)) return { shown: false, reason: 'no-actor' };
    // A new prompt for a combatant that already has an open prompt on this client closes the older one first.
    for (const old of Array.from(_baphMoralePrompts.values())) {
      if (old.combatantId === combatantId) _baphMoraleDropPrompt(old);
    }
    const p = {
      requestId, combatId, combatantId, actorUuid, kind,
      payload: { requestId, combatId, combatantId, actorUuid, kind, names: String(names ?? '') },
      app: null,
      dead: false,
    };
    _baphMoralePrompts.set(requestId, p);
    _baphMoraleShowPrompt(p);       // not awaited
    return { shown: true };
  } catch (err) {
    console.error(`${BAPH_MORALE_ID} | morale prompt failed`, err);
    return { shown: false, reason: 'error' };
  }
}

function _baphMoraleDropPrompt(p) {
  p.dead = true;
  _baphMoralePrompts.delete(p.requestId);
  try { p.app?.close?.(); } catch (err) { /* already closing */ }
}

async function _baphMoraleShowPrompt(p) {
  if (p.dead) return;
  const actor = _baphMoraleResolveActor(p.actorUuid);
  if (!actor) { _baphMoraleDropPrompt(p); return; }
  const bonus = "Add your best morale bonus vs fear, plus any non-morale bonuses (bravery, Iron Will) — only morale bonuses don't stack.";
  const head = p.kind === 'rally'
    ? 'Rally — roll Will to stop fleeing.'
    : (p.kind === 'force'
      ? `Morale check — ${_baphMoraleEsc(p.payload.names)}. Roll Will.`
      : `Morale check — ${_baphMoraleEsc(p.payload.names)} went down. Roll Will.`);
  let answer = null;
  try {
    answer = await foundry.applications.api.DialogV2.wait({
      window: { title: `Morale save — ${actor.name}` },
      classes: ['baph-morale-prompt'],
      content: `<p>${head} ${bonus}</p>`,
      buttons: [{ action: 'roll', label: 'Roll Will', default: true, callback: () => 'roll' }],
      rejectClose: false,
      render: (event, dialog) => { p.app = dialog; },
    });
  } catch (err) {
    console.error(`${BAPH_MORALE_ID} | morale prompt dialog failed`, err);
  }
  p.app = null;
  if (p.dead || _baphMoralePrompts.get(p.requestId) !== p) return;
  if (answer !== 'roll') { _baphMoralePrompts.delete(p.requestId); return; }    // closed without rolling: the GM can roll or drop it
  await _baphMoraleRoll(p);
}

// pf1's own Will dialog, with no `dc` (T-5) and no Take 10 / Take 20 (M5): a `renderDialogV2` hook scoped to THIS one
// roll hides and disables both buttons (never removes them - DialogV2#_onSubmit reads every configured button) and is
// removed when the roll settles.
async function _baphMoraleRoll(p) {
  const actor = _baphMoraleResolveActor(p.actorUuid);
  if (!actor) { _baphMoraleDropPrompt(p); return; }
  let target = null;
  const hide = (app) => {
    if (!_baphMoraleOn()) return;                       // T-10: with the setting off the hook reads nothing
    try {
      if (target && app !== target) return;
      if (!target) {
        if (!app?.options?.classes?.includes?.('roll-prompt')) return;
        if (app.options?.subject?.save !== 'will') return;
        if (ChatMessage.getSpeakerActor(app.options.speaker)?.uuid !== actor.uuid) return;
        target = app;
      }
      for (const b of app.element?.querySelectorAll?.('.form-footer button[data-action="take10"], .form-footer button[data-action="take20"]') ?? []) {
        b.hidden = true;
        b.disabled = true;
        b.style.display = 'none';
      }
    } catch (err) {
      console.warn(`${BAPH_MORALE_ID} | morale could not hide the Take buttons`, err);
    }
  };
  const hookId = Hooks.on('renderDialogV2', hide);
  let message;
  try {
    message = await actor.rollSavingThrow('will', { skipDialog: false });
  } catch (err) {
    console.error(`${BAPH_MORALE_ID} | morale save could not be rolled`, err);
    message = undefined;
  } finally {
    Hooks.off('renderDialogV2', hookId);
  }
  if (p.dead || _baphMoralePrompts.get(p.requestId) !== p) return;
  if (!message?.id) { _baphMoraleShowPrompt(p); return; }        // a cancelled roll re-opens the prompt and sends nothing

  let res;
  try {
    if (!_baphMoraleSocket) throw new Error('the morale socket is not registered');
    res = await _baphMoraleSocket.executeAsGM('baphMoraleResult', { requestId: p.requestId, messageId: message.id });
  } catch (err) {
    console.warn(`${BAPH_MORALE_ID} | morale result could not be sent`, err);
    ui.notifications?.warn?.('Morale: no GM answered — try again.');
    _baphMoraleShowPrompt(p);
    return;
  }
  if (res?.ok === true) { _baphMoralePrompts.delete(p.requestId); return; }
  if (!res) {
    ui.notifications?.warn?.('Morale: no GM answered — try again.');
    _baphMoraleShowPrompt(p);
    return;
  }
  ui.notifications?.warn?.('Morale: ' + (_BAPH_MORALE_REFUSAL[res.reason] ?? 'that roll does not answer this check'));
  if (res.reason === 'static-roll') _baphMoraleShowPrompt(p);       // the request is still pending
  else _baphMoralePrompts.delete(p.requestId);
}

/* ----------------------------------------------------------
   FEAT-4 - THE GM READS THE RESULT (M4, M5; D6, D7; T-6; C-6, C-8)
   ---------------------------------------------------------- */

// C-6: the GM's own receipt time of every save message, not the message's timestamp (set on the roller's machine).
Hooks.on('createChatMessage', (message) => {
  if (!_baphMoraleOn()) return;
  if (!_baphMoraleActiveGM()) return;
  try {
    if (typeof message?.system?.subject?.save !== 'string') return;
    const now = Date.now();
    _baphMoraleReceipts.set(message.id, now);
    for (const [id, t] of _baphMoraleReceipts) if (now - t > 60 * 60 * 1000) _baphMoraleReceipts.delete(id);
  } catch (err) {
    console.error(`${BAPH_MORALE_ID} | morale could not record a save`, err);
  }
});

async function _baphMoraleSocketResult(payload = {}) {
  if (!_baphMoraleOn()) return { ok: false, reason: 'no-request' };
  if (!game.user?.isGM) return { ok: false, reason: 'not-gm' };
  if (game.user !== game.users?.activeGM) return;
  try {
    const sender = this?.socketdata?.userId;                  // the verified sender - never the payload
    const requestId = payload?.requestId;
    const messageId = payload?.messageId;
    const hasId = typeof messageId === 'string' && messageId !== '';

    // The bounded waits come first (up to 2 s each) and do only two jobs: find the message, then find its receipt.
    let message = hasId ? (game.messages?.get(messageId) ?? null) : null;
    if (hasId && !message) {
      for (let w = 0; w < 2000 && !message; w += 100) { await _baphMoraleSleep(100); message = game.messages?.get(messageId) ?? null; }
    }
    let receipt = message ? _baphMoraleReceipts.get(message.id) : undefined;
    if (message && receipt === undefined) {
      for (let w = 0; receipt === undefined && w < 2000; w += 100) { await _baphMoraleSleep(100); receipt = _baphMoraleReceipts.get(message.id); }
    }

    // From here to the consume there is no await: every check reads the state as it stands now.
    const q = typeof requestId === 'string' && requestId !== '' ? (_baphMoraleRequests.get(requestId) ?? null) : null;
    if (!q || q.consumed || _baphMoraleRequests.get(q.requestId) !== q) return { ok: false, reason: 'no-request' };
    if (q.superseded) return { ok: false, reason: 'superseded' };
    if (q.rollerId !== sender) return { ok: false, reason: 'not-roller' };
    if (!message) return { ok: false, reason: 'no-message' };
    if (_baphMoraleAuthorId(message) !== sender) return { ok: false, reason: 'wrong-author' };
    if (message.system?.subject?.save !== 'will') return { ok: false, reason: 'not-will' };
    if (ChatMessage.getSpeakerActor(message.speaker)?.uuid !== q.actorUuid) return { ok: false, reason: 'wrong-speaker' };
    if (receipt === undefined || receipt <= q.sentAt) return { ok: false, reason: 'too-early' };
    const roll = message.rolls?.[0];
    if (!roll) return { ok: false, reason: 'not-will' };
    if (Number.isFinite(roll.options?.staticRoll)) return { ok: false, reason: 'static-roll' };     // M5: never `isStatic`
    q.consumed = true;                                           // one result each
    _baphMoraleRequests.delete(q.requestId);

    // M4: a natural 1 fails, a natural 20 passes, anything else is the total against the DC. A claimed total is never read.
    let passed;
    if (roll.isNat1 === true) passed = false;
    else if (roll.isNat20 === true) passed = true;
    else passed = Number(roll.total) >= q.dc;

    try {
      await _baphMoraleEnqueue(() => _baphMoraleApplyResult(q, passed));
    } catch (err) {
      console.error(`${BAPH_MORALE_ID} | morale result could not be applied`, err);
    }
    return { ok: true };
  } catch (err) {
    console.error(`${BAPH_MORALE_ID} | morale result handler failed`, err);
    return { ok: false, reason: 'no-request' };
  }
}

/* ----------------------------------------------------------
   FEAT-5 - STREAK, WAVERING, FLEEING (Q7, Q8, Q9; D5, D8; T-3, T-7, T-11; C-3, C-5, C-10)
   ---------------------------------------------------------- */

const _BAPH_MORALE_TEXT = {
  'holds': (n) => `${n} holds.`,
  'wavers': (n) => `${n} wavers — lead the next turn with a defensive or withdrawing action.`,
  'breaks': (n) => `${n} breaks — Fleeing.`,
  'rallied': (n) => `${n} rallies.`,
  'still-fleeing': (n) => `${n} is still fleeing.`,
};

// C-10: whispered to the roller and the GMs, no DC and no total (T-4).
async function _baphMoraleOutcome(actor, q, result) {
  const whisper = Array.from(new Set([q.rollerId, ..._baphMoraleGmIds()].filter(Boolean)));
  await ChatMessage.create({
    content: `<p>${_baphMoraleEsc(_BAPH_MORALE_TEXT[result](actor.name))}</p>`,
    whisper,
    speaker: ChatMessage.getSpeaker({ actor }),
    flags: { [BAPH_MORALE_ID]: { moraleOutcome: { result, combatantId: q.combatantId, requestId: q.requestId } } },
  });
}

function _baphMoraleRallyContent(name, cbId) {
  return `<p><strong>${_baphMoraleEsc(name)}</strong> is fleeing.</p><button type="button" data-baph-morale-rally="${_baphMoraleEsc(cbId)}">Rally (1 action)</button>`;
}

async function _baphMoraleCloseCard(messageId, name) {
  const message = messageId ? game.messages?.get(messageId) : null;
  if (!message || message.flags?.[BAPH_MORALE_ID]?.moraleRally?.state !== 'open') return;
  await message.update({
    content: `<p><strong>${_baphMoraleEsc(name)}</strong> is no longer fleeing.</p>`,
    [`flags.${BAPH_MORALE_ID}.moraleRally.state`]: 'ended',
  });
}

async function _baphMoraleApplyResult(q, passed) {
  const combat = game.combats?.get(q.combatId) ?? null;
  const actor = combat?.combatants?.get(q.combatantId)?.actor ?? null;
  if (!combat || !actor) return;
  const rec = _baphMoraleRec(combat);
  const cb = q.combatantId;

  if (q.kind === 'rally') {
    if (!rec.fleeing.includes(cb)) return;                      // it ended while the roll was out
    if (passed) {
      // The watcher enqueues "fear removed" behind this task; this task never awaits it (T-11).
      await game.baphometConditions.remove(actor, 'fleeing');
      await _baphMoraleOutcome(actor, q, 'rallied');
    } else {
      await _baphMoraleOutcome(actor, q, 'still-fleeing');
    }
    return;
  }

  const flat = {};
  const streak = Number(rec.streak[cb]) || 0;
  if (passed) {
    flat[`streak.${cb}`] = 0;
    await _baphMoraleWrite(combat, flat);
    await _baphMoraleOutcome(actor, q, 'holds');
    return;
  }

  if (streak < 1) {
    // A first failure: Wavering - a reminder, nothing blocked (Q7).
    // The boundary is read BEFORE the buff is applied: the apply awaits, and a turn may end meanwhile (F9).
    const ledger = game.baphometActions?.turnLedger?.(combat.id) ?? null;
    const afterSeq = Number(ledger?.seq) || 0;
    const round = combat.round;
    const ownTurn = combat.combatant?.id === cb;
    await game.baphometConditions.apply(actor, 'wavering', 1);
    flat[`streak.${cb}`] = 1;
    flat[`wavering.${cb}`] = { afterSeq, round, ownTurn, reminded: [] };
    await _baphMoraleWrite(combat, flat);
    await _baphMoraleOutcome(actor, q, 'wavers');
    return;
  }

  // A second failure in a row: it breaks - Fleeing held with no countdown (Q9, P4), and the public Rally card.
  const wavering = _baphMoraleFindBuff(actor, 'wavering');
  if (wavering) await wavering.delete({ baphMoraleExpire: true });          // T-7
  await game.baphometConditions.apply(actor, 'fleeing', 1, { hold: true });
  const card = await ChatMessage.create({
    content: _baphMoraleRallyContent(actor.name, cb),
    speaker: ChatMessage.getSpeaker({ actor }),
    flags: { [BAPH_MORALE_ID]: { moraleRally: { combatId: combat.id, combatantId: cb, state: 'open' } } },
  });
  flat[`streak.${cb}`] = streak + 1;
  flat.fleeing = Array.from(new Set([...rec.fleeing, cb]));
  if (rec.wavering[cb]) flat[`wavering.-=${cb}`] = null;
  if (card?.id) flat[`cards.${cb}`] = card.id;
  await _baphMoraleWrite(combat, flat);
  await _baphMoraleOutcome(actor, q, 'breaks');
}

// Wavering's reminder and expiry follow the engine's turn ledger (D8; C-5): a `started` entry above the recorded seq
// whispers once; an `ended` entry above it (and, for an own-turn failure, in a later round) expires it.
Hooks.on('updateCombat', (combat, changed) => {
  if (!_baphMoraleOn()) return;
  if (!_baphMoraleActiveGM()) return;
  try {
    if (changed && ('round' in changed || 'started' in changed)) _baphMoraleSeed();
    if (changed?.flags?.[BAPH_MORALE_ID]?.turnLedger !== undefined && combat?.id === _baphMoraleEngineCombat()?.id) {
      _baphMoraleEnqueue(() => _baphMoraleLedgerPass(combat.id));
    }
  } catch (err) {
    console.error(`${BAPH_MORALE_ID} | morale could not read a combat update`, err);
  }
});

async function _baphMoraleLedgerPass(combatId) {
  const combat = game.combats?.get(combatId) ?? null;
  if (!combat) return;
  const rec = _baphMoraleRec(combat);
  const ids = Object.keys(rec.wavering);
  if (!ids.length) return;
  const ledger = game.baphometActions?.turnLedger?.(combatId) ?? null;
  if (!ledger) return;
  for (const cb of ids) {
    const w = rec.wavering[cb];
    const actor = combat.combatants.get(cb)?.actor ?? null;
    if (!w || !actor) continue;
    const afterSeq = Number(w.afterSeq) || 0;
    const reminded = Array.isArray(w.reminded) ? w.reminded.map(Number) : [];
    // The lowest `ended` seq that qualifies is the end; a reminder is owed only for a start before it (F9).
    let endSeq = Infinity;
    for (const [round, rd] of Object.entries(ledger.rounds ?? {})) {
      const e = Number(rd?.ended?.[cb]?.seq);
      if (Number.isFinite(e) && e > afterSeq && (!w.ownTurn || Number(round) > Number(w.round)) && e < endSeq) endSeq = e;
    }
    const expired = endSeq !== Infinity;
    const starts = [];
    for (const rd of Object.values(ledger.rounds ?? {})) {
      const s = Number(rd?.started?.[cb]?.seq);
      if (Number.isFinite(s) && s > afterSeq && !reminded.includes(s) && s < endSeq) starts.push(s);
    }
    starts.sort((a, b) => a - b);
    if (starts.length) {
      await _baphMoraleWrite(combat, { [`wavering.${cb}.reminded`]: [...reminded, ...starts] });
      for (let i = 0; i < starts.length; i++) await _baphMoraleRemind(actor, cb);
    }
    if (expired) {
      const buff = _baphMoraleFindBuff(actor, 'wavering');
      if (buff) await buff.delete({ baphMoraleExpire: true });                // T-7: not "fear removed"; no chat
      await _baphMoraleWrite(combat, { [`wavering.-=${cb}`]: null });          // the streak is kept
    }
  }
}

async function _baphMoraleRemind(actor, combatantId) {
  const whisper = Array.from(new Set([..._baphMoraleOwners(actor).map(u => u.id), ..._baphMoraleGmIds()]));
  await ChatMessage.create({
    content: `<p>${_baphMoraleEsc(actor.name)} is Wavering — lead with a defensive or withdrawing action (Total Defense, Withdraw, move toward safety); no opening attack on the threat.</p>`,
    whisper,
    speaker: ChatMessage.getSpeaker({ actor }),
    flags: { [BAPH_MORALE_ID]: { moraleReminder: combatantId } },
  });
}

// Fear removed (§ 7a): a Wavering or morale-Fleeing buff removed by anything but the module's own code. The watcher
// ENQUEUES the work; whatever queued task caused the removal does not await it (T-11).
function _baphMoraleWatchRemoval(item, key) {
  const actor = item?.parent;
  if (actor?.documentName !== 'Actor') return;
  const combat = _baphMoraleEngineCombat();
  if (!combat) return;
  const ids = Array.from(combat.combatants).filter(c => c.actor?.uuid === actor.uuid).map(c => c.id);
  if (!ids.length) return;
  _baphMoraleEnqueue(() => _baphMoraleFearRemoved(combat.id, ids, key));
}

Hooks.on('deleteItem', (item, options) => {
  if (!_baphMoraleOn()) return;
  if (!_baphMoraleActiveGM()) return;
  try {
    if (options?.baphMoraleExpire === true) return;
    if (item?.type !== 'buff') return;
    const key = item.getFlag(BAPH_MORALE_ID, 'conditionKey');
    if (key !== 'wavering' && key !== 'fleeing') return;
    _baphMoraleWatchRemoval(item, key);
  } catch (err) {
    console.error(`${BAPH_MORALE_ID} | morale could not read an item removal`, err);
  }
});

Hooks.on('updateItem', (item, changes, options) => {
  if (!_baphMoraleOn()) return;
  if (!_baphMoraleActiveGM()) return;
  try {
    if (options?.baphMoraleExpire === true) return;
    if (item?.type !== 'buff' || item.getFlag(BAPH_MORALE_ID, 'conditionKey') !== 'fleeing') return;
    const tierZero = changes?.flags?.[BAPH_MORALE_ID]?.tier === 0;
    const inactive = changes?.system?.active === false;
    if (!tierZero && !inactive) return;
    _baphMoraleWatchRemoval(item, 'fleeing');
  } catch (err) {
    console.error(`${BAPH_MORALE_ID} | morale could not read an item update`, err);
  }
});

async function _baphMoraleFearRemoved(combatId, ids, key) {
  const combat = game.combats?.get(combatId) ?? null;
  if (!combat) return;
  const rec = _baphMoraleRec(combat);
  const flat = {};
  const closing = [];
  let fleeing = rec.fleeing;
  for (const cb of ids) {
    if (key === 'wavering') {
      flat[`streak.${cb}`] = 0;                                  // the GM's X on any Wavering resets the streak (F10)
      if (rec.wavering[cb]) flat[`wavering.-=${cb}`] = null;
    } else if (fleeing.includes(cb)) {
      fleeing = fleeing.filter(x => x !== cb);
      flat.fleeing = fleeing;
      flat[`streak.${cb}`] = 0;
      if (cb in rec.rally) flat[`rally.-=${cb}`] = null;
      if (cb in rec.cards) { closing.push({ id: rec.cards[cb], name: combat.combatants.get(cb)?.actor?.name ?? '' }); flat[`cards.-=${cb}`] = null; }
    }
  }
  await _baphMoraleWrite(combat, flat);
  for (const c of closing) await _baphMoraleCloseCard(c.id, c.name);
}

/* ----------------------------------------------------------
   FEAT-7 - RALLY (Q10; M2; D9; T-8, T-11; C-7)
   ---------------------------------------------------------- */

const _BAPH_MORALE_RALLY_REFUSAL = {
  'not-in-combat': 'your character is not in this combat',
  'not-your-turn': "it is not your character's turn",
  'rallier-fleeing': 'your character is fleeing',
  'rallier-down': 'your character is down',
  'self': 'a fleeing creature cannot rally itself',
  'not-fleeing': 'that creature is no longer fleeing',
  'tried': 'a rally was already tried for that creature this round',
  'no-action': 'no action left to spend',
  'off': 'PC morale checks are off',
};

// The Rally card's button, wired on every client while the card is open (the translator card's shape).
Hooks.on('renderChatMessageHTML', (message, html) => {
  if (!_baphMoraleOn()) return;
  if (message?.flags?.[BAPH_MORALE_ID]?.moraleRally?.state !== 'open') return;
  const root = _baphNormalizeHtml(html);
  if (!root?.querySelectorAll) return;
  for (const btn of root.querySelectorAll('[data-baph-morale-rally]')) {
    btn.addEventListener('click', (ev) => {
      ev.preventDefault();
      const rally = game.baphometMorale?.rally;
      if (typeof rally !== 'function') return;
      Promise.resolve(rally(btn.dataset.baphMoraleRally)).catch(err => {
        console.error(`${BAPH_MORALE_ID} | the Rally button could not be handled`, err);
      });
    });
  }
});

function _baphMoraleRallyNotice(res) {
  if (res && res.ok === false) ui.notifications?.warn?.('Rally refused — ' + (_BAPH_MORALE_RALLY_REFUSAL[res.reason] ?? String(res.reason ?? 'refused')));
}

async function _baphMoraleRally(combatantId) {
  if (!_baphMoraleOn()) {
    ui.notifications?.warn?.('Rally: PC morale checks are off.');
    return { ok: false, reason: 'off' };
  }
  const combatId = _baphMoraleEngineCombat()?.id ?? game.combat?.id ?? null;
  if (game.user.isGM) {
    if (!_baphMoraleActiveGM()) {
      ui.notifications?.warn?.('Rally: only the active GM can run a rally.');
      return { ok: false, reason: 'not-active-gm' };
    }
    const res = await _baphMoraleRallyCore(combatantId, game.user.id, combatId);
    _baphMoraleRallyNotice(res);
    return res;
  }
  if (!game.user.character) {
    ui.notifications?.warn?.('Rally: set your character in User Configuration first.');
    return { ok: false, reason: 'no-character' };
  }
  if (!game.users?.activeGM) {
    ui.notifications?.warn?.('Rally: no GM is connected.');
    return { ok: false, reason: 'no-gm' };
  }
  let res;
  try {
    if (!_baphMoraleSocket) throw new Error('the morale socket is not registered');
    res = await _baphMoraleSocket.executeAsGM('baphMoraleRally', { combatId, combatantId });
  } catch (err) {
    console.warn(`${BAPH_MORALE_ID} | morale rally could not be sent`, err);
    ui.notifications?.warn?.('Rally: no GM is connected.');
    return { ok: false, reason: 'no-gm' };
  }
  _baphMoraleRallyNotice(res);
  return res ?? { ok: false, reason: 'no-answer' };
}

// The GM's handler; the rallier is the verified sender's character, never the payload (T-8).
async function _baphMoraleSocketRally(payload = {}) {
  if (!_baphMoraleOn()) return { ok: false, reason: 'off' };
  if (!game.user?.isGM) return { ok: false, reason: 'not-gm' };
  if (game.user !== game.users?.activeGM) return;
  try {
    return await _baphMoraleRallyCore(payload?.combatantId, this?.socketdata?.userId, payload?.combatId);
  } catch (err) {
    console.error(`${BAPH_MORALE_ID} | morale rally handler failed`, err);
    return { ok: false, reason: 'not-in-combat' };
  }
}

// The checks run in C-7's order, on the write chain; nothing is spent or written until every one has passed.
function _baphMoraleRallyCore(fleeingCb, senderId, combatId) {
  return _baphMoraleEnqueue(async () => {
    const refuse = (reason) => ({ ok: false, reason });
    const combat = _baphMoraleEngineCombat();
    if (!combat || combat.started !== true || (combatId && combat.id !== combatId)) return refuse('not-in-combat');
    const user = game.users?.get(senderId) ?? null;
    if (!user) return refuse('not-in-combat');
    let rallierCb = null;
    if (user.isGM) rallierCb = combat.combatant ?? null;
    else {
      const ch = user.character;
      rallierCb = ch ? (Array.from(combat.combatants).find(c => c.actor?.uuid === ch.uuid) ?? null) : null;
    }
    if (!rallierCb) return refuse('not-in-combat');
    if (combat.combatant?.id !== rallierCb.id) return refuse('not-your-turn');
    const rec = _baphMoraleRec(combat);
    const rallierActor = rallierCb.actor;
    if (rec.fleeing.includes(rallierCb.id) || _baphMoraleFleeingTier(rallierActor) > 0) return refuse('rallier-fleeing');
    if (!_baphMoraleConscious(rallierActor)) return refuse('rallier-down');
    if (rallierCb.id === fleeingCb) return refuse('self');
    const fleeingCombatant = combat.combatants.get(fleeingCb) ?? null;
    if (!fleeingCombatant || !rec.fleeing.includes(fleeingCb)) return refuse('not-fleeing');
    if (rec.rally[fleeingCb] === combat.round) return refuse('tried');
    if (game.baphometActions?.spendAction?.(rallierCb.id, 1) !== true) return refuse('no-action');

    await _baphMoraleWrite(combat, { [`rally.${fleeingCb}`]: combat.round });

    const actor = fleeingCombatant.actor;
    // The DC is the current one: 10 + half the last CR + 4 per ally down, minus the unticked; shown to the GM only.
    const down = Array.from(combat.combatants).filter(c => _baphMoraleIsFriendly(c) && (_baphMoraleHp(c.actor) ?? 0) < 0 && !rec.excluded.includes(c.id)).length;
    const dc = _baphMoraleDcOf(rec.lastCr ?? 0, down);
    ui.notifications?.info?.(`Morale rally for ${actor.name}: DC ${dc}.`);
    const q = _baphMoraleMakeRequest(combat, fleeingCb, 'rally', dc, actor.name);
    if (q) await _baphMoraleSendPrompt(q);
    return { ok: true };
  });
}

/* ----------------------------------------------------------
   FEAT-8 - forceCheck (Q11; D10; C-17)
   ---------------------------------------------------------- */

async function _baphMoraleForceCheck(options = {}) {
  if (!game.user?.isGM) return { ok: false, reason: 'gm-only' };
  if (!_baphMoraleOn()) return { ok: false, reason: 'off' };
  if (!_baphMoraleActiveGM()) return { ok: false, reason: 'gm-only' };
  const combat = _baphMoraleEngineCombat();
  if (!combat || combat.started !== true) return { ok: false, reason: 'no-combat' };
  const rawDc = options?.dc;
  const dc = (typeof rawDc === 'number' || (typeof rawDc === 'string' && rawDc.trim() !== '')) && Number.isFinite(Number(rawDc)) ? Number(rawDc) : null;
  const label = String(options?.label ?? '').trim() || 'Forced check';
  _baphMoraleEnqueueStep({ combatId: combat.id, kind: 'force', fallen: [], label, dc });
  return { ok: true };
}

/* ----------------------------------------------------------
   FEAT-9 - COMBAT END (D11; T-7, T-9)
   ---------------------------------------------------------- */

Hooks.on('deleteCombat', (combat) => {
  if (!_baphMoraleOn()) return;
  if (!_baphMoraleActiveGM()) return;
  try {
    // T-9: read the document the hook was given - `game.combats` no longer holds it.
    const rec = _baphMoraleRec(combat);
    const combatId = combat?.id;
    for (const step of _baphMoraleSteps) if (step.combatId === combatId) step.cancelled = true;
    if (_baphMoraleWindow?.combatId === combatId) { try { _baphMoraleWindow.holder.app?.close?.(); } catch (err) { /* closing */ } }
    if (_baphMoraleBatch?.combatId === combatId) { clearTimeout(_baphMoraleBatch.timer); _baphMoraleBatch = null; }
    for (const [id, q] of Array.from(_baphMoraleRequests)) if (q.combatId === combatId) _baphMoraleRequests.delete(id);
    for (const c of combat?.combatants ?? []) { const uuid = c.actor?.uuid; if (uuid) _baphMoraleHpCache.delete(uuid); }
    _baphMoraleEnqueue(() => _baphMoraleEndCombat(combat, rec));
  } catch (err) {
    console.error(`${BAPH_MORALE_ID} | morale could not read a combat deletion`, err);
  }
});

async function _baphMoraleEndCombat(combat, rec) {
  for (const cb of Object.keys(rec.wavering)) {
    const buff = _baphMoraleFindBuff(combat.combatants.get(cb)?.actor, 'wavering');
    if (buff) await buff.delete({ baphMoraleExpire: true });
  }
  for (const cb of rec.fleeing) {
    const actor = combat.combatants.get(cb)?.actor ?? null;
    const buff = _baphMoraleFindBuff(actor, 'fleeing');
    if (buff) await buff.delete({ baphMoraleExpire: true });
    if (rec.cards[cb]) await _baphMoraleCloseCard(rec.cards[cb], actor?.name ?? '');
  }
}

/* ----------------------------------------------------------
   THE API (FEAT-5, FEAT-3, FEAT-4, FEAT-8) - no member reads `this`
   ---------------------------------------------------------- */

function _baphMoraleState(combatId) {
  const combat = game.combats?.get(combatId) ?? null;
  if (!combat) return null;
  const rec = _baphMoraleRec(combat);
  const pending = game.user?.isGM
    ? Array.from(_baphMoraleRequests.values()).filter(q => q.combatId === combat.id && !q.superseded && !q.consumed)
        .map(q => ({ requestId: q.requestId, combatantId: q.combatantId, kind: q.kind, sentAt: q.sentAt }))
    : null;
  return {
    combatId: combat.id,
    streak: rec.streak,
    fleeing: rec.fleeing,
    excluded: rec.excluded,
    lastCr: rec.lastCr,
    wavering: rec.wavering,
    rally: rec.rally,
    pending,
  };
}

function _baphMoralePromptList() {
  return Array.from(_baphMoralePrompts.values()).map(p => ({
    requestId: p.requestId,
    combatantId: p.combatantId,
    actorUuid: p.actorUuid,
    kind: p.kind,
    payload: foundry.utils.deepClone(p.payload),
  }));
}

// C-11: the GM rolls for that PC on the GM's own client, or drops the request with no result.
function _baphMoraleRollRequest(requestId) {
  if (!game.user?.isGM) return { ok: false, reason: 'gm-only' };
  const q = _baphMoraleRequests.get(requestId) ?? null;
  if (!q || q.superseded || q.consumed) return { ok: false, reason: 'no-request' };
  q.rollerId = game.user.id;
  const handler = _baphMoraleSocketPrompt.bind({ socketdata: { userId: game.user.id } });
  return handler({ requestId: q.requestId, combatId: q.combatId, combatantId: q.combatantId, actorUuid: q.actorUuid, kind: q.kind, names: q.names }).shown === true
    ? { ok: true }
    : { ok: false, reason: 'not-shown' };
}

function _baphMoraleDropRequest(requestId) {
  if (!game.user?.isGM) return { ok: false, reason: 'gm-only' };
  const q = _baphMoraleRequests.get(requestId) ?? null;
  if (!q) return { ok: false, reason: 'no-request' };
  q.consumed = true;
  _baphMoraleRequests.delete(requestId);
  return { ok: true };
}

Hooks.once('socketlib.ready', () => {
  _baphMoraleSocket = socketlib.registerModule(BAPH_MORALE_ID);
  _baphMoraleSocket.register('baphMoralePrompt', _baphMoraleSocketPrompt);
  _baphMoraleSocket.register('baphMoraleResult', _baphMoraleSocketResult);
  _baphMoraleSocket.register('baphMoraleRally', _baphMoraleSocketRally);
});

Hooks.once('ready', () => {
  game.baphometMorale = {
    forceCheck: (options) => _baphMoraleForceCheck(options),
    state: (combatId) => _baphMoraleState(combatId),
    prompts: () => _baphMoralePromptList(),
    rally: (combatantId) => _baphMoraleRally(combatantId),
    dropRequest: (requestId) => _baphMoraleDropRequest(requestId),
    rollRequest: (requestId) => _baphMoraleRollRequest(requestId),
  };
  _baphMoraleSeed();
});
