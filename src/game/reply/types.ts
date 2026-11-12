export type Path = "NE" | "ES" | "SW" | "NW" | "NS" | "EW";
export type Phase = "outbound" | "reply";
export type BoardSpec = { id: string; name: string; size: number; goomba: string; pumba: string; fork: string; outArrow: string; replyArrow: string; sockets: string[]; fixed: Record<string, string>; initial: Path[]; hints: string[] };
export type Journey = { ok: boolean; reason: "delivered" | "connection" | "wall" | "edge" | "deadend" | "loop" | "invalid"; location: string; frames: {cell: number; entry: string}[]; route: number[]; phase: Phase };
export type Status = "editing" | "running" | "paused" | "failed" | "exhausted" | "stopped" | "complete";
export type Session = { version: 3; order: string[]; cursor: number; cycle: number; board: Path[]; remaining: number; status: Status; phase: Phase; results: Record<Phase, Journey | null>; index: number; snapshot: Path[] | null; hintsUsed: number; selected: number | null; swapping: boolean; serial: number; charged: number | null; outboundDelivered: boolean; notice: string; failedPhase: Phase | null };
export type SavedSession = Omit<Session, "results"> & {traceLengths: Partial<Record<Phase, number>>};
