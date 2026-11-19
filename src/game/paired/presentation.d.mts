import type { BoardSpec, Phase, Journey } from './types';
export function coord(cell: number): string;
export function pathFor(spec: BoardSpec, code: number, phase: Phase): string;
export function layout(spec: BoardSpec): { sockets: number[]; goomba: number; pumba: number; fixed: Record<number, string>; forks: Record<number, never> };
export function journey(board: number[], phase: Phase, spec: BoardSpec): Journey;
export function attempt(board: number[], spec: BoardSpec): { outbound: Journey; reply: Journey | null; ok: boolean };
