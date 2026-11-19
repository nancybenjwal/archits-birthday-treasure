// Animation/storage adapter only. All moves, routes, chance charges and deals
// are delegated to the exact session/engine used by the verified playtest.
import * as Core from './core.mjs';
import { validBoard } from './engine.mjs';
import { boards } from './boards.mjs';
import { journey } from './presentation.mjs';
export const specFor = Core.specFor;
export const locked = s => s.status === 'running' || s.status === 'paused';
export const editable = s => Core.editable(s);
const toCore = s => ({ order: s.order, cursor: s.cursor, board: s.board, remaining: s.remaining,
  status: s.status, view: s.phase === 'outbound' ? 'delivery' : 'reply', delivery: s.results.outbound, reply: s.results.reply });
function fresh(core, cycle = 1) {
  return { version: 4, order: core.order, cursor: core.cursor, cycle, board: [...core.board], remaining: core.remaining,
    status: core.status, phase: 'outbound', results: { outbound: null, reply: null }, index: 0, snapshot: null,
    hintsUsed: 0, selected: null, swapping: false, serial: 0, outboundDelivered: false, notice: 'initial', failedPhase: null };
}
export function newSession(rng = Math.random) { return fresh(Core.newSession(rng)); }
export function nextBoard(s, rng = Math.random) {
  if (s.status !== 'exhausted' || s.remaining !== 0) return s;
  return { ...fresh(Core.nextBoard(toCore(s), rng), s.cycle + (s.cursor === 2 ? 1 : 0)), notice: 'new-board' };
}
function cleared(s, core) {
  return { ...s, board: [...core.board], status: 'editing', phase: 'outbound', results: { outbound: null, reply: null },
    index: 0, snapshot: null, swapping: false, outboundDelivered: false, notice: 'ready', failedPhase: null };
}
export function rotateTile(s, slot, clockwise = true) {
  if (!editable(s) || !Number.isInteger(slot) || slot < 0 || slot >= 6) return s;
  return cleared(s, Core.rotate(toCore(s), slot, clockwise));
}
export function swapTiles(s, a, b) {
  if (!editable(s) || ![a, b].every(i => Number.isInteger(i) && i >= 0 && i < 6)) return s;
  return cleared(s, Core.swap(toCore(s), a, b));
}
export function begin(s) {
  if (!editable(s) || s.swapping) return s;
  return { ...s, status: 'running', phase: 'outbound', snapshot: [...s.board], results: { outbound: journey(s.board, 'outbound', specFor(s)), reply: null },
    index: 0, serial: s.serial + 1, outboundDelivered: false, notice: 'moving', failedPhase: null };
}
export function reply(s) {
  if (s.status !== 'paused') return s;
  return { ...s, status: 'running', phase: 'reply', results: { ...s.results, reply: journey(s.snapshot, 'reply', specFor(s)) }, index: 0, notice: 'moving' };
}
export function finish(s) {
  if (s.status !== 'running' || s.index !== s.results[s.phase].frames.length - 1) return s;
  const core = toCore(s);
  const next = s.phase === 'outbound' ? Core.run({ ...core, status: 'editing' }) : Core.sendReply({ ...core, status: 'paused' });
  return { ...s, status: next.status, remaining: next.remaining, outboundDelivered: s.phase === 'outbound' ? next.delivery.ok : s.outboundDelivered,
    failedPhase: ['failed', 'exhausted'].includes(next.status) ? s.phase : null, notice: next.status };
}
export function advance(s) {
  if (s.status !== 'running') return s;
  return finish({ ...s, index: Math.min(s.index + 1, s.results[s.phase].frames.length - 1) });
}
export function stop(s) {
  if (!locked(s)) return s;
  const results = { ...s.results };
  if (s.status === 'running') results[s.phase] = { ...results[s.phase], frames: results[s.phase].frames.slice(0, s.index + 1) };
  return { ...s, results, status: 'stopped', notice: 'stopped' };
}
export function serialize(s) {
  const traceLengths = {};
  for (const phase of ['outbound', 'reply']) if (s.results[phase]) traceLengths[phase] = s.status === 'running' && s.phase === phase ? s.index + 1 : s.results[phase].frames.length;
  const { results, ...data } = s;
  return { ...data, traceLengths };
}
export function restore(value, rng = Math.random) {
  const ids = boards.map(b => b.id);
  if (!value || value.version !== 4 || !Array.isArray(value.order) || value.order.length !== 3 || new Set(value.order).size !== 3 || !value.order.every(id => ids.includes(id)) || !Number.isInteger(value.cursor) || value.cursor < 0 || value.cursor > 2) return newSession(rng);
  const s = { ...newSession(() => 0), order: [...value.order], cursor: value.cursor, cycle: Number.isSafeInteger(value.cycle) && value.cycle > 0 ? value.cycle : 1 };
  const spec = specFor(s);
  if (!validBoard(spec, value.board)) return { ...fresh({ ...toCore(s), board: spec.initial, remaining: 2, status: 'editing' }, s.cycle) };
  s.board = [...value.board]; s.remaining = [0, 1, 2].includes(value.remaining) ? value.remaining : 2;
  s.phase = value.phase === 'reply' ? 'reply' : 'outbound';
  s.selected = Number.isInteger(value.selected) && value.selected >= 0 && value.selected < 6 ? value.selected : null;
  s.serial = Number.isSafeInteger(value.serial) && value.serial >= 0 ? value.serial : 0;
  s.hintsUsed = Number.isInteger(value.hintsUsed) ? Math.max(0, Math.min(3, value.hintsUsed)) : 0; // Legacy field only; no hints UI.
  const statuses = ['editing', 'running', 'paused', 'failed', 'exhausted', 'stopped', 'complete'];
  s.status = statuses.includes(value.status) ? value.status : 'editing';
  s.failedPhase = ['outbound', 'reply'].includes(value.failedPhase) ? value.failedPhase : null;
  const full = {};
  if (validBoard(spec, value.snapshot) && JSON.stringify(value.snapshot) === JSON.stringify(s.board)) {
    s.snapshot = [...value.snapshot];
    for (const phase of ['outbound', 'reply']) {
      const length = value.traceLengths?.[phase];
      if (Number.isInteger(length) && length > 0) {
        const result = journey(s.board, phase, spec); full[phase] = length >= result.frames.length;
        s.results[phase] = { ...result, frames: result.frames.slice(0, length) };
      }
    }
  }
  s.outboundDelivered = full.outbound === true && s.results.outbound?.ok === true;
  if (!s.results[s.phase] && !(s.status === 'paused' && s.outboundDelivered)) { s.status = 'editing'; s.phase = 'outbound'; }
  s.index = Number.isInteger(value.index) ? Math.max(0, Math.min(value.index, (s.results[s.phase]?.frames.length ?? 1) - 1)) : 0;
  if (s.status === 'running' || (s.status === 'paused' && !s.outboundDelivered) || (s.status === 'complete' && !(s.outboundDelivered && full.reply && s.results.reply?.ok))) s.status = 'stopped';
  if (s.remaining === 0 && s.status !== 'complete') s.status = 'exhausted';
  s.notice = ['initial', 'new-board', 'ready', 'failure', 'stopped', 'paused', 'complete', 'moving'].includes(value.notice) && value.status === s.status ? value.notice : s.status;
  return s;
}
