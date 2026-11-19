// Verified paired-route engine shared by the birthday game and both playtests.
export const phases = ['delivery', 'reply'];
export const directions = ['N', 'E', 'S', 'W'];
export const coord = cell => `${'ABCD'[cell % 4]}${Math.floor(cell / 4) + 1}`;
export const rotateMask = mask => ((mask << 1) & 15) | (mask >> 3);
export const ports = mask => directions.filter((_, d) => mask & (1 << d)).join('');
const cache = new WeakMap();

export function compile(spec) {
  if (cache.has(spec)) return cache.get(spec);
  const slots = new Int8Array(16).fill(-1), next = new Int8Array(64).fill(-1);
  spec.sockets.forEach((cell, i) => { slots[cell] = i; });
  for (let cell = 0; cell < 16; cell++) for (let d = 0; d < 4; d++) {
    const x = cell % 4 + [0, 1, 0, -1][d], y = Math.floor(cell / 4) + [-1, 0, 1, 0][d];
    if (x >= 0 && x < 4 && y >= 0 && y < 4) next[cell * 4 + d] = y * 4 + x;
  }
  const faces = { delivery: [], reply: [] }, periods = [];
  for (let i = 0; i < spec.pieces.length; i++) {
    const piece = spec.pieces[i]; let a = piece.delivery, b = piece.reply;
    periods[i] = a === rotateMask(rotateMask(a)) && b === rotateMask(rotateMask(b)) ? 2 : 4;
    for (let r = 0; r < 4; r++) {
      faces.delivery[i * 4 + r] = a; faces.reply[i * 4 + r] = b;
      a = rotateMask(a); b = rotateMask(b);
    }
  }
  const model = { spec, slots, next, faces, periods };
  cache.set(spec, model); return model;
}

export function validBoard(spec, board) {
  const model = compile(spec);
  if (!Array.isArray(board) || board.length !== spec.pieces.length) return false;
  const used = new Set();
  return board.every(code => {
    const piece = Math.floor(code / 4), r = code % 4;
    if (!Number.isInteger(code) || code < 0 || piece >= spec.pieces.length || used.has(piece) || r >= model.periods[piece]) return false;
    used.add(piece); return true;
  });
}
export function rotateTile(spec, board, slot, clockwise = true) {
  if (!validBoard(spec, board) || !Number.isInteger(slot) || slot < 0 || slot >= board.length) return board;
  const next = [...board], code = board[slot], piece = Math.floor(code / 4), period = compile(spec).periods[piece];
  next[slot] = piece * 4 + ((code % 4 + (clockwise ? 1 : period - 1)) % period);
  return next;
}
export function swapTiles(spec, board, a, b) {
  if (!validBoard(spec, board) || ![a, b].every(i => Number.isInteger(i) && i >= 0 && i < board.length)) return board;
  const next = [...board]; [next[a], next[b]] = [next[b], next[a]]; return next;
}

/** Both interactive play and exhaustive search use this exact traversal. */
export function traverse(model, board, phase, collect = false) {
  const { spec, slots, next, faces } = model;
  let cell = phase === 'delivery' ? spec.start : spec.destination;
  const target = phase === 'delivery' ? spec.destination : spec.start;
  let entry = -1, low = 0, high = 0, visited = 0;
  const frames = collect ? [] : null;
  const finish = reason => ({ ok: reason === 'delivered', reason, cell, visited, ...(frames ? { frames } : {}) });
  for (;;) {
    frames?.push({ cell, entry }); visited |= 1 << cell;
    if (entry >= 0) {
      const state = cell * 4 + entry, bit = 1 << (state & 31);
      if (state < 32) { if (low & bit) return finish('loop'); low |= bit; }
      else { if (high & bit) return finish('loop'); high |= bit; }
    }
    const i = slots[cell], mask = i >= 0 ? faces[phase][board[i]] : spec.fixed[cell];
    if (!mask) return finish('wall');
    if (entry >= 0 && !(mask & (1 << entry))) return finish('connection');
    if (cell === target) return finish('delivered');
    const exitMask = entry < 0 ? 1 << spec.departures[phase] : mask & ~(1 << entry);
    if (!(mask & exitMask)) return finish('departure');
    const exit = [1, 2, 4, 8].indexOf(exitMask);
    if (exit < 0) return finish('deadend');
    const neighbor = next[cell * 4 + exit];
    if (neighbor < 0) return finish('edge');
    cell = neighbor; entry = (exit + 2) % 4;
  }
}
export function journey(spec, board, phase, collect = true) {
  if (!phases.includes(phase) || !validBoard(spec, board)) return { ok: false, reason: 'invalid', cell: spec.start, visited: 0, frames: [] };
  return traverse(compile(spec), board, phase, collect);
}
export function attempt(spec, board) {
  const delivery = journey(spec, board, 'delivery');
  const reply = delivery.ok ? journey(spec, board, 'reply') : null;
  return { delivery, reply, ok: Boolean(reply?.ok) };
}

/** Exact inventory enumeration, quotienting visually equivalent rotations. */
export function* arrangements(spec) {
  const { periods } = compile(spec), board = [], n = spec.pieces.length;
  function* fill(used) {
    if (board.length === n) { yield [...board]; return; }
    for (let piece = 0; piece < n; piece++) if (!(used & (1 << piece))) {
      for (let r = 0; r < periods[piece]; r++) {
        board.push(piece * 4 + r); yield* fill(used | (1 << piece)); board.pop();
      }
    }
  }
  yield* fill(0);
}
