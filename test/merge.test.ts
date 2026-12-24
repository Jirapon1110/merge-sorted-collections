import { readFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { merge } from "../src/merge";

describe("merge", () => {
  describe("valid input", () => {
    it("merges the three collections into ascending order", () => {
      expect(merge([1, 4, 7, 10], [9, 6, 3, 0], [2, 5, 8, 11])).toEqual([
        0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11,
      ]);
    });

    it("returns an empty array when all collections are empty", () => {
      expect(merge([], [], [])).toEqual([]);
    });

    it.each([
      { c1: [1, 2], c2: [], c3: [], expected: [1, 2] },
      { c1: [], c2: [5, 3, 1], c3: [], expected: [1, 3, 5] },
      { c1: [], c2: [], c3: [4, 6], expected: [4, 6] },
      { c1: [1, 5], c2: [], c3: [2, 3], expected: [1, 2, 3, 5] },
      { c1: [], c2: [9, 0], c3: [4], expected: [0, 4, 9] },
    ])("handles empty collections: $c1, $c2, $c3", ({ c1, c2, c3, expected }) => {
      expect(merge(c1, c2, c3)).toEqual(expected);
    });

    it("handles single-element collections", () => {
      expect(merge([3], [1], [2])).toEqual([1, 2, 3]);
    });

    it("keeps duplicate values, within and across collections", () => {
      expect(merge([0, 0, 2], [2, 1, 0], [1, 2, 2])).toEqual([0, 0, 0, 1, 1, 2, 2, 2, 2]);
    });

    it("handles collections of different lengths", () => {
      expect(merge([5], [100, 50, 20, 10, 0], [1, 2, 3, 4, 6, 7])).toEqual([
        0, 1, 2, 3, 4, 5, 6, 7, 10, 20, 50, 100,
      ]);
    });

    it("handles ranges that do not overlap", () => {
      expect(merge([7, 8], [3, 2], [0, 1])).toEqual([0, 1, 2, 3, 7, 8]);
    });

    it("handles large integers", () => {
      const max = Number.MAX_SAFE_INTEGER;
      expect(merge([0, max], [max - 1], [1])).toEqual([0, 1, max - 1, max]);
    });

    it("does not modify the inputs", () => {
      const c1 = [1, 3];
      const c2 = [4, 2];
      const c3 = [0, 5];
      merge(c1, c2, c3);
      expect(c1).toEqual([1, 3]);
      expect(c2).toEqual([4, 2]);
      expect(c3).toEqual([0, 5]);
    });

    it("returns a new array, not one of the inputs", () => {
      const c1 = [1, 2];
      const result = merge(c1, [], []);
      expect(result).toEqual(c1);
      expect(result).not.toBe(c1);
    });

    it("is correct on 500 random inputs", () => {
      const random = seededRandom(42);
      for (let run = 0; run < 500; run++) {
        const c1 = randomAscending(random);
        const c2 = randomAscending(random).reverse();
        const c3 = randomAscending(random);

        const result = merge(c1, c2, c3);

        expect(isAscending(result)).toBe(true);
        expect(countValues(result)).toEqual(countValues([...c1, ...c2, ...c3]));
      }
    });
  });

  describe("invalid input", () => {
    it("rejects a collection_1 that is not ascending", () => {
      expect(() => merge([2, 1], [], [])).toThrow(RangeError);
      expect(() => merge([2, 1], [], [])).toThrow("collection_1 must be sorted ascending");
    });

    it("rejects a collection_2 that is not descending", () => {
      expect(() => merge([], [1, 2], [])).toThrow("collection_2 must be sorted descending");
    });

    it("rejects a collection_3 that is not ascending", () => {
      expect(() => merge([], [], [0, 5, 3])).toThrow("collection_3 must be sorted ascending");
    });

    /** Puts `values` in collection number n (1-3); the other two are empty. */
    const place = (n: number, values: number[]): [number[], number[], number[]] => {
      const args: [number[], number[], number[]] = [[], [], []];
      args[n - 1] = values;
      return args;
    };

    it.each([1, 2, 3])("rejects a negative value in collection_%i", (n) => {
      const values = n === 2 ? [0, -1] : [-1, 0];
      expect(() => merge(...place(n, values))).toThrow(RangeError);
      expect(() => merge(...place(n, values))).toThrow(`collection_${n}[`);
    });

    it.each([1, 2, 3])("rejects non-integers in collection_%i", (n) => {
      for (const value of [1.5, NaN, Infinity]) {
        expect(() => merge(...place(n, [value]))).toThrow(TypeError);
      }
    });
  });

  describe("no sort function", () => {
    afterEach(() => vi.restoreAllMocks());

    it("never calls Array.prototype.sort or toSorted at runtime", () => {
      const proto = Array.prototype as unknown as Record<string, unknown>;
      const spies = ["sort", "toSorted"]
        .filter((name) => typeof proto[name] === "function")
        .map((name) => vi.spyOn(Array.prototype, name as "sort"));

      merge([1, 4, 7], [8, 5, 2, 0], [3, 6]);

      for (const spy of spies) expect(spy).not.toHaveBeenCalled();
    });

    it("has no sort call in the source", () => {
      const source = readFileSync(join(__dirname, "../src/merge.ts"), "utf8");
      // catches .sort(, .toSorted(, ["sort"], Array.prototype.sort
      expect(source).not.toMatch(/(\.|\[\s*["'`])(sort|toSorted)\b/);
    });
  });
});

// ---------- helpers (also free of any sort function) ----------

/** Small deterministic PRNG (mulberry32) so failures are reproducible. */
function seededRandom(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Builds an ascending array of non-negative integers by adding random steps. */
function randomAscending(random: () => number): number[] {
  const length = Math.floor(random() * 20);
  const values: number[] = [];
  let current = Math.floor(random() * 10);
  for (let i = 0; i < length; i++) {
    values.push(current);
    current += Math.floor(random() * 5); // step 0 creates duplicates
  }
  return values;
}

function isAscending(values: readonly number[]): boolean {
  for (let i = 1; i < values.length; i++) {
    if (values[i] < values[i - 1]) return false;
  }
  return true;
}

function countValues(values: readonly number[]): Map<number, number> {
  const counts = new Map<number, number>();
  for (const value of values) counts.set(value, (counts.get(value) ?? 0) + 1);
  return counts;
}
