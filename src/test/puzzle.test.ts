import { describe, expect, it } from "vitest";
import { allSolutions, checkArrangement } from "@/game/puzzle";
import { solution } from "@/game/content";

describe("chapter 1 puzzle", () => {
  it("has exactly one solution and it matches the lock", () => {
    const s = allSolutions();
    expect(s).toHaveLength(1);
    expect(s[0]).toEqual(solution);
  });
  it("rejects a wrong order", () => {
    expect(checkArrangement(["duck", "flower", "mug", "cat"]).ok).toBe(false);
  });
  it("does not unlock an incomplete or repeated-symbol arrangement", () => {
    expect(checkArrangement(["flower", "duck", "mug", null])).toEqual({
      ok: false, correct: 0, complete: false,
    });
    expect(checkArrangement(["flower", "duck", "mug", "duck"]).ok).toBe(false);
  });
});
