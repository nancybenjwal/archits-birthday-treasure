import assert from 'node:assert/strict';
import { boards } from '../../game/paired/boards.mjs';
import { attempt, compile, rotateTile, swapTiles } from '../../game/paired/engine.mjs';
import { fitsFixedNeighbors, minimumEdits, shortestEdits, solve, uniquePieceTypes } from '../support/paired-solver.mjs';

const factorial = n => n < 2 ? 1 : n * factorial(n - 1);
export const results = [];
for (const spec of boards) {
  assert(uniquePieceTypes(spec), 'Duplicate paired piece types must be quotiented');
  const model = compile(spec), result = solve(spec);
  assert.equal(result.examined, factorial(spec.pieces.length) * model.periods.reduce((a, b) => a * b, 1));
  assert.equal(result.winners.length, 1);
  assert(result.meaningfulOutboundPlans >= 6);
  const winner = result.winners[0];
  assert(winner.differentShared >= 4);
  assert(spec.sockets.every(cell => winner.delivery.some(f => f.cell === cell) && winner.reply.some(f => f.cell === cell)));
  assert(result.localFalsePlans > 0);
  assert(fitsFixedNeighbors(model, result.localWitness.board));
  assert(attempt(spec, result.localWitness.board).delivery.ok);
  assert(!attempt(spec, result.localWitness.board).reply.ok);
  assert(!attempt(spec, spec.initial).delivery.ok);
  const cost = minimumEdits(spec, spec.initial, winner.board);
  assert(cost.rotations > 0 && cost.swaps > 0);
  const actions = shortestEdits(spec, spec.initial, winner.board);
  let board = [...spec.initial];
  for (const a of actions) board = a.kind === 'rotate' ? rotateTile(spec, board, a.slot, a.clockwise) : swapTiles(spec, board, a.a, a.b);
  assert.equal(actions.length, cost.total);
  assert.deepEqual(board, winner.board);
  assert(attempt(spec, board).ok);
  // Constructively establish reachability from arbitrary legal scrambles.
  // Unrestricted swaps connect all permutations; joint rotations connect each
  // piece's canonical orientations. Failure consumes chances, never pieces.
  for (let trial = 0; trial < 64; trial++) {
    const scrambled = winner.board.map(code => {
      const piece = Math.floor(code / 4);
      return piece * 4 + ((code % 4 + trial + piece) % model.periods[piece]);
    }).reverse();
    let current = scrambled;
    for (const a of shortestEdits(spec, scrambled, winner.board)) current = a.kind === 'rotate' ? rotateTile(spec, current, a.slot, a.clockwise) : swapTiles(spec, current, a.a, a.b);
    assert.deepEqual(current, winner.board);
  }
  const summary = { board: spec.name, configurations: result.examined, solutions: 1,
    outboundPlans: result.meaningfulOutboundPlans, cellRoutes: result.physicalOutboundRoutes,
    differentlyConstrainedSharedTiles: winner.differentShared, locallyPlausibleFailures: result.localFalsePlans, minimumEdits: cost };
  results.push({ spec, result, cost });
  console.log(JSON.stringify(summary));
}
console.log('PASS: exhaustive checks; minimum-edit witnesses; reachability checks.');
