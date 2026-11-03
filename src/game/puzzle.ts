import { solution, type SymbolId } from "./content";

export function checkArrangement(slots: (SymbolId | null)[]) {
  if (slots.some((s) => !s)) return { ok: false, correct: 0, complete: false };
  const correct = slots.filter((s, i) => s === solution[i]).length;
  return { ok: correct === 4, correct, complete: true };
}

/** Every arrangement satisfying the in-scene clues. Should be exactly one. */
export function allSolutions(): SymbolId[][] {
  const items: SymbolId[] = ["duck", "cat", "mug", "flower"];
  const perms = (a: SymbolId[]): SymbolId[][] =>
    a.length <= 1 ? [a] : a.flatMap((x, i) => perms([...a.slice(0, i), ...a.slice(i + 1)]).map((p) => [x, ...p]));
  return perms(items).filter((p) => {
    const i = (s: SymbolId) => p.indexOf(s);
    return (
      i("duck") !== 0 && i("duck") !== 3 &&
      i("cat") === i("mug") + 1 &&
      i("flower") < i("duck") &&
      Math.abs(i("duck") - i("cat")) !== 1
    );
  });
}
