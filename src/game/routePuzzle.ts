/** Board coordinates are A–D left to right and 1–4 top to bottom. */
export type Path = "NE" | "ES" | "SW" | "NW" | "NS" | "EW";
export type RouteBoard = Path[];
export const socketCells = [1, 6, 7, 9, 11] as const;
export const initialRoute = (): RouteBoard => ["EW", "NE", "NS", "NE", "NW"];
export const routeSolution: RouteBoard = ["EW", "EW", "NW", "NW", "SW"];
export const fixedPaths: Record<number, string> = { 0: "E", 2: "EW", 3: "SW", 5: "ES", 8: "ES", 10: "ES", 12: "NE", 13: "EW", 14: "NW", 15: "N" };
export const coordinate = (cell: number) => `${"ABCD"[cell % 4]}${Math.floor(cell / 4) + 1}`;
const paths: Path[] = ["NE", "ES", "SW", "NW", "NS", "EW"];
export function validRoute(value: unknown): value is RouteBoard {
  return Array.isArray(value) && value.length === 5 && value.every((p) => paths.includes(p)) && value.filter((p) => p === "NS" || p === "EW").length === 2;
}
export function rotatePath(path: Path, clockwise: boolean): Path {
  const rotated = [...path].map((d) => "NESW"[("NESW".indexOf(d) + (clockwise ? 1 : 3)) % 4]!);
  return paths.find((p) => [...p].every((d) => rotated.includes(d)))!;
}
export type RouteStep = { cell: number; envelope: boolean; gateOpen: boolean };
export type RouteResult = { ok: boolean; reason: "delivered" | "connection" | "blocked" | "gate" | "loop" | "missing"; location: string; steps: RouteStep[] };
export function traceRoute(board: RouteBoard): RouteResult {
  const steps: RouteStep[] = [];
  let cell = 0, entry = "", envelope = false, gateOpen = false;
  const seen = new Set<string>();
  const finish = (reason: RouteResult["reason"], location = coordinate(cell)): RouteResult => ({ ok: reason === "delivered", reason, location, steps });
  if (!validRoute(board)) return finish("connection");
  while (true) {
    const key = `${cell}:${entry}:${envelope}:${gateOpen}`;
    if (seen.has(key)) return finish("loop");
    seen.add(key);
    const socket = socketCells.indexOf(cell as typeof socketCells[number]);
    const ports = socket >= 0 ? board[socket]! : fixedPaths[cell];
    // An attempted cell is recorded for precise failure highlighting, before collecting anything.
    if (!ports || (entry && !ports.includes(entry))) { steps.push({ cell, envelope, gateOpen }); return finish("connection"); }
    if (cell === 14 && !gateOpen) { steps.push({ cell, envelope, gateOpen }); return finish("gate"); }
    if (cell === 3) envelope = true;
    if (cell === 8) gateOpen = true;
    steps.push({ cell, envelope, gateOpen });
    if (cell === 15) return finish(envelope && gateOpen ? "delivered" : "missing");
    const exit = [...ports].filter((d) => d !== entry);
    if (exit.length !== 1) return finish("connection");
    const direction = "NESW".indexOf(exit[0]!);
    const x = cell % 4 + [0, 1, 0, -1][direction]!;
    const y = Math.floor(cell / 4) + [-1, 0, 1, 0][direction]!;
    if (x < 0 || x > 3 || y < 0 || y > 3 || y * 4 + x === 4) return finish("blocked", `${coordinate(cell)} → ${String.fromCharCode(65 + x)}${y + 1}`);
    cell = y * 4 + x;
    entry = "NESW"[(direction + 2) % 4]!;
  }
}
