export type Lamps = { lamps: boolean[]; history: number[] };
export function initialLamps(): boolean[];
export function affected(i: number): number[];
export function toggle(a: boolean[], i: number): boolean[];
export function newLamps(): Lamps;
export function lit(s: Lamps): boolean;
export function tap(s: Lamps, i: number): Lamps;
export function undo(s: Lamps): Lamps;
