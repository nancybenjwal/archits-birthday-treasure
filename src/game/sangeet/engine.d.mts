export type MusicSymbol = "damru" | "bansuri" | "diya" | "chand" | "mor";
export const symbols: { id: MusicSymbol; label: string; icon: string; note: number }[];
export const clues: string[], hints: string[];
export const checks: ((a: (MusicSymbol | null)[]) => boolean)[];
export function complete(a: (MusicSymbol | null)[]): boolean;
export function wins(a: (MusicSymbol | null)[]): boolean;
export function permutations<T>(a: T[]): T[][];
export function place(
  a: (MusicSymbol | null)[],
  id: MusicSymbol,
  index: number,
): (MusicSymbol | null)[];
