import type { BoardSpec } from '../../game/paired/types';
type Winner = { board: number[]; differentShared: number };
export function solve(spec: BoardSpec): { examined: number; winners: Winner[]; meaningfulOutboundPlans: number; localFalsePlans: number; localWitness: { board: number[] } };
export function shortestEdits(spec: BoardSpec, initial: number[], goal: number[]): ({ kind: 'rotate'; slot: number; clockwise: boolean } | { kind: 'swap'; a: number; b: number })[];
