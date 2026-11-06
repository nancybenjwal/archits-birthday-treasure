/** Small, strict readers for untrusted localStorage data. */
export function record(value: unknown): Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value) ? value as Record<string, unknown> : {};
}
export function boolean(value: unknown, fallback = false): boolean {
  return typeof value === "boolean" ? value : fallback;
}
export function recognizedItems(value: unknown, allowed: readonly string[]): string[] {
  return Array.isArray(value) ? [...new Set(value.filter((item): item is string => typeof item === "string" && allowed.includes(item)))] : [];
}
export function hintCount(value: unknown, maximum: number): number {
  return typeof value === "number" && Number.isFinite(value) && Number.isInteger(value) ? Math.max(0, Math.min(maximum, value)) : 0;
}
