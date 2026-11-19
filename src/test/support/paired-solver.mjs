import { arrangements, compile, traverse, journey, rotateMask } from '../../game/paired/engine.mjs';

export function fitsFixedNeighbors(model, board) {
  const { spec, slots, next, faces } = model;
  return spec.sockets.every((cell, i) => ['delivery', 'reply'].every(phase => {
    const mask = faces[phase][board[i]];
    for (let d = 0; d < 4; d++) if (mask & (1 << d)) {
      const neighbor = next[cell * 4 + d];
      if (neighbor < 0 || (slots[neighbor] < 0 && !(spec.fixed[neighbor] & (1 << ((d + 2) % 4))))) return false;
    }
    return true;
  }));
}

export function solve(spec, { stopAfterWinners = Infinity } = {}) {
  const model = compile(spec), plans = new Map(), routes = new Set(), winners = [];
  let examined = 0, firstDeliveries = 0, localFalsePlans = 0, localWitness;
  for (const board of arrangements(spec)) {
    examined++;
    const outgoing = traverse(model, board, 'delivery');
    if (!outgoing.ok) continue;
    firstDeliveries++;
    const trace = journey(spec, board, 'delivery');
    const routeKey = trace.frames.map(f => f.cell).join(','); routes.add(routeKey);
    // A plan includes only visited pieces + their LINKED orientation. A rotated
    // return face on a visited straight is meaningful; untouched tiles are not.
    const planKey = trace.frames.map(f => `${f.cell}:${model.slots[f.cell] < 0 ? '-' : board[model.slots[f.cell]]}`).join(',');
    if (!plans.has(planKey)) plans.set(planKey, [...board]);
    const reply = traverse(model, board, 'reply');
    if (reply.ok) {
      const fullReply = journey(spec, board, 'reply');
      const differentShared = spec.sockets.filter((cell, i) => (outgoing.visited & (1 << cell)) && (reply.visited & (1 << cell)) && model.faces.delivery[board[i]] !== model.faces.reply[board[i]]).length;
      const allUsed = spec.sockets.every(cell => (outgoing.visited | reply.visited) & (1 << cell));
      winners.push({ board: [...board], delivery: trace.frames, reply: fullReply.frames, differentShared, allUsed });
      if (winners.length >= stopAfterWinners) break;
    } else if (fitsFixedNeighbors(model, board)) {
      localFalsePlans++;
      localWitness ??= { board: [...board], delivery: trace.frames, reply: journey(spec, board, 'reply') };
    }
  }
  return { examined, firstDeliveries, meaningfulOutboundPlans: plans.size, physicalOutboundRoutes: routes.size, winners, localFalsePlans, localWitness, planExamples: [...plans.values()].slice(0, 6) };
}

/** For unique physical pieces, swaps change only permutation and rotations
 * change only each piece's orientation. The two independent lower bounds add,
 * and can be achieved by rotating then sorting permutation cycles.
 */
export function minimumEdits(spec, initial, goal) {
  const { periods } = compile(spec), targets = new Map(goal.map((code, i) => [Math.floor(code / 4), { i, r: code % 4 }]));
  let rotations = 0, cycles = 0;
  const permutation = initial.map(code => {
    const piece = Math.floor(code / 4), target = targets.get(piece), period = periods[piece];
    const delta = (target.r - code % 4 + period) % period;
    rotations += Math.min(delta, period - delta); return target.i;
  });
  const seen = new Set();
  for (let i = 0; i < initial.length; i++) if (!seen.has(i)) {
    cycles++; for (let j = i; !seen.has(j); j = permutation[j]) seen.add(j);
  }
  const swaps = initial.length - cycles;
  return { rotations, swaps, total: rotations + swaps };
}

export function uniquePieceTypes(spec) {
  return new Set(spec.pieces.map(p => {
    let a = p.delivery, b = p.reply, key = Infinity;
    for (let r = 0; r < 4; r++) { key = Math.min(key, a | (b << 4)); a = rotateMask(a); b = rotateMask(b); }
    return key;
  })).size === spec.pieces.length;
}

/** Constructive witness attaining the independent rotation/permutation bounds. */
export function shortestEdits(spec, initial, goal) {
  const { periods } = compile(spec), board = [...initial], actions = [];
  const targetRotations = new Map(goal.map(code => [Math.floor(code / 4), code % 4]));
  for (let slot = 0; slot < board.length; slot++) {
    const piece = Math.floor(board[slot] / 4), period = periods[piece];
    const delta = (targetRotations.get(piece) - board[slot] % 4 + period) % period;
    const clockwise = delta <= period / 2;
    for (let n = 0; n < Math.min(delta, period - delta); n++) {
      board[slot] = piece * 4 + ((board[slot] % 4 + (clockwise ? 1 : period - 1)) % period);
      actions.push({ kind: 'rotate', slot, clockwise });
    }
  }
  for (let slot = 0; slot < board.length; slot++) {
    if (board[slot] === goal[slot]) continue;
    const other = board.findIndex((code, j) => j > slot && code === goal[slot]);
    if (other < 0) throw new Error('Mismatched inventories');
    [board[slot], board[other]] = [board[other], board[slot]];
    actions.push({ kind: 'swap', a: slot, b: other });
  }
  return actions;
}
