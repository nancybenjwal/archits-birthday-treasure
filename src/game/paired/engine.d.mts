import type { BoardSpec } from './types';
export const directions: string[];
export function coord(cell: number): string;
export function ports(mask: number): string;
export function compile(spec: BoardSpec): { faces: Record<string, number[]>; periods: number[]; slots: Int8Array; next: Int8Array; spec: BoardSpec };
export function validBoard(spec: BoardSpec, board: unknown): board is number[];
export function rotateTile(spec: BoardSpec, board: number[], slot: number, clockwise?: boolean): number[];
export function swapTiles(spec: BoardSpec, board: number[], a: number, b: number): number[];
export function arrangements(spec: BoardSpec): Generator<number[]>;
