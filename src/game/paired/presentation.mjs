import * as E from './engine.mjs';
export const coord = E.coord;
export const phaseKey = phase => phase === 'outbound' ? 'delivery' : 'reply';
export function layout(spec) {
  return { sockets: spec.sockets, goomba: spec.start, pumba: spec.destination,
    fixed: Object.fromEntries(Object.entries(spec.fixed).map(([cell, mask]) => [cell, E.ports(mask)])), forks: {} };
}
export function pathFor(spec, code, phase) {
  return E.ports(E.compile(spec).faces[phaseKey(phase)][code]);
}
export function journey(board, phase, spec) {
  const result = E.journey(spec, board, phaseKey(phase));
  return { ...result, location: coord(result.cell), phase, route: result.frames.map(f => f.cell),
    frames: result.frames.map(f => ({ ...f, entry: E.directions[f.entry] ?? '' })) };
}
export function attempt(board, spec) {
  const outbound = journey(board, 'outbound', spec);
  const reply = outbound.ok ? journey(board, 'reply', spec) : null;
  return { outbound, reply, ok: Boolean(reply?.ok) };
}
