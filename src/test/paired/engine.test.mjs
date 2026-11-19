import assert from 'node:assert/strict';
import { test } from 'node:test';
import { boards } from '../../game/paired/boards.mjs';
import { arrangements, attempt, compile, rotateMask, rotateTile, swapTiles, validBoard } from '../../game/paired/engine.mjs';
import { minimumEdits } from '../support/paired-solver.mjs';
import * as S from '../../game/paired/core.mjs';
// Shared exhaustive results avoid running a second solver in this process.
import { results } from './verify.mjs';

const stateFor = spec => ({ ...S.newSession(() => 0), order: [spec.id, ...boards.filter(b => b.id !== spec.id).map(b => b.id)], cursor: 0, board: [...spec.initial] });

test('rotation and swapping keep paired faces together; equivalent rotations canonicalize', () => {
  for (const spec of boards) {
    const model = compile(spec);
    assert(validBoard(spec, spec.initial));
    for (let slot = 0; slot < spec.initial.length; slot++) {
      const before = spec.initial[slot], board = rotateTile(spec, spec.initial, slot);
      for (const phase of ['delivery', 'reply']) assert.equal(model.faces[phase][board[slot]], rotateMask(model.faces[phase][before]));
      assert.deepEqual(rotateTile(spec, board, slot, false), spec.initial);
    }
    const swapped = swapTiles(spec, spec.initial, 0, 1);
    assert.equal(swapped[0], spec.initial[1]);
    assert.deepEqual(swapTiles(spec, swapped, 0, 1), spec.initial);
    assert(!validBoard(spec, Array(6).fill(0)));
    assert.equal(attempt(spec, []).delivery.reason, 'invalid');
    const symmetricPiece = model.periods.indexOf(2);
    const invalid = [...spec.initial], slot = invalid.findIndex(code => Math.floor(code / 4) === symmetricPiece);
    invalid[slot] = symmetricPiece * 4 + 2;
    assert(!validBoard(spec, invalid));
  }
});

test('both failure legs spend exactly one chance; retries retain arrangements and traces', () => {
  for (const { spec, result } of results) {
    let state = stateFor(spec);
    const original = [...state.board];
    state = S.run(state);
    assert.equal(state.remaining, 1); assert.equal(state.status, 'failed');
    assert.deepEqual(state.board, original); assert(state.delivery.frames.length > 1);
    state = S.run(state);
    assert.equal(state.remaining, 0); assert.equal(state.status, 'exhausted');
    assert.equal(S.run(state), state); assert.equal(S.rotate(state, 0), state);
    assert.equal(S.swap(state, 0, 1), state); assert.equal(S.sendReply(state), state);
    const next = S.nextBoard(state, () => 0);
    assert.equal(next.remaining, 2); assert.notEqual(S.specFor(next).id, spec.id);
    assert.equal(next.delivery, null); assert.equal(next.reply, null);
    state = { ...stateFor(spec), board: [...result.localWitness.board] };
    state = S.run(state); assert.equal(state.status, 'paused'); assert.equal(state.remaining, 2);
    state = S.sendReply(state); assert.equal(state.remaining, 1); assert.equal(state.status, 'failed');
    assert(state.delivery.ok && !state.reply.ok);
    assert.equal(S.sendReply(state), state);
    state = S.sendReply(S.run(state));
    assert.equal(state.remaining, 0); assert.equal(state.status, 'exhausted');
    assert(state.delivery.ok && !state.reply.ok);
  }
});

test('handoff locks both faces; inspection and Stop are free; full win requires the reply', () => {
  for (const { spec, result } of results) {
    let state = { ...stateFor(spec), board: [...result.winners[0].board], remaining: 1 };
    state = S.run(state); assert.equal(state.status, 'paused');
    assert.equal(S.rotate(state, 0), state); assert.equal(S.swap(state, 0, 1), state);
    const viewed = S.preview(state, 'reply');
    assert.equal(viewed.remaining, 1); assert.deepEqual(viewed.board, state.board);
    const stopped = S.stop(viewed); assert(S.editable(stopped)); assert.equal(stopped.remaining, 1);
    state = S.sendReply(S.run(stopped));
    assert.equal(state.status, 'complete'); assert.equal(state.remaining, 1);
    assert(state.delivery.ok && state.reply.ok);
    assert.equal(S.run(state), state); assert.equal(S.rotate(state, 0), state);
  }
});

test('shuffled deck deals each board once and never repeats across a cycle boundary', () => {
  let state = S.newSession(() => 0);
  for (let cycle = 0; cycle < 10; cycle++) {
    const seen = [];
    for (let i = 0; i < boards.length; i++) {
      seen.push(S.specFor(state).id);
      const previous = S.specFor(state).id;
      state = S.nextBoard({ ...state, status: 'exhausted', remaining: 0 }, () => 0);
      assert.notEqual(S.specFor(state).id, previous);
    }
    assert.equal(new Set(seen).size, boards.length);
  }
});

test('minimum-edit formula agrees with independent breadth-first search', () => {
  const spec = { size: 4, sockets: [1, 2], pieces: [{ delivery: 3, reply: 6 }, { delivery: 5, reply: 10 }] };
  const goal = [0, 4], distances = new Map([[goal.join(','), 0]]), queue = [goal];
  for (let i = 0; i < queue.length; i++) {
    const board = queue[i], distance = distances.get(board.join(','));
    const neighbors = [swapTiles(spec, board, 0, 1), ...board.flatMap((_, slot) => [rotateTile(spec, board, slot), rotateTile(spec, board, slot, false)])];
    for (const neighbor of neighbors) if (!distances.has(neighbor.join(','))) {
      distances.set(neighbor.join(','), distance + 1); queue.push(neighbor);
    }
  }
  for (const board of arrangements(spec)) assert.equal(minimumEdits(spec, board, goal).total, distances.get(board.join(',')));
  assert.equal(distances.size, 16);
});
