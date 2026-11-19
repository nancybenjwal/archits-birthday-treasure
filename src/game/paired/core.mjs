import { boards } from './boards.mjs';
import { journey, rotateTile, swapTiles } from './engine.mjs';

const ids = boards.map(b => b.id);
export const specFor = state => boards.find(b => b.id === state.order[state.cursor]);
export const editable = state => ['editing', 'failed', 'stopped'].includes(state.status) && state.remaining > 0;
export function shuffle(random = Math.random, previous) {
  const order = [...ids];
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1)); [order[i], order[j]] = [order[j], order[i]];
  }
  if (order[0] === previous) [order[0], order[1]] = [order[1], order[0]];
  return order;
}
function fresh(spec) {
  return { board: [...spec.initial], remaining: 2, status: 'editing', view: 'delivery', delivery: null, reply: null };
}
export function newSession(random = Math.random) {
  const order = shuffle(random);
  return { order, cursor: 0, ...fresh(boards.find(b => b.id === order[0])) };
}
export function preview(state, phase) {
  return ['delivery', 'reply'].includes(phase) ? { ...state, view: phase } : state;
}
export function rotate(state, slot, clockwise = true) {
  return editable(state) ? { ...state, board: rotateTile(specFor(state), state.board, slot, clockwise) } : state;
}
export function swap(state, a, b) {
  return editable(state) ? { ...state, board: swapTiles(specFor(state), state.board, a, b) } : state;
}
function failed(state, phase, result) {
  const remaining = state.remaining - 1;
  return { ...state, [phase]: result, remaining, view: phase, status: remaining ? 'failed' : 'exhausted' };
}
export function run(state) {
  if (!editable(state)) return state;
  const next = { ...state, view: 'delivery', reply: null };
  const result = journey(specFor(state), state.board, 'delivery');
  return result.ok ? { ...next, delivery: result, status: 'paused' } : failed(next, 'delivery', result);
}
export function sendReply(state) {
  if (state.status !== 'paused') return state;
  const result = journey(specFor(state), state.board, 'reply');
  return result.ok ? { ...state, reply: result, view: 'reply', status: 'complete' } : failed(state, 'reply', result);
}
export function stop(state) {
  return state.status === 'paused' ? { ...state, status: 'stopped' } : state;
}
export function nextBoard(state, random = Math.random) {
  if (!['exhausted', 'complete'].includes(state.status)) return state;
  const end = state.cursor === state.order.length - 1;
  const order = end ? shuffle(random, state.order[state.cursor]) : [...state.order], cursor = end ? 0 : state.cursor + 1;
  return { order, cursor, ...fresh(boards.find(b => b.id === order[cursor])) };
}
