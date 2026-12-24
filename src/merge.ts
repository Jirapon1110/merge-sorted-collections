type Order = "ascending" | "descending";

export function merge(
  collection_1: number[],
  collection_2: number[],
  collection_3: number[],
): number[] {
  assertSorted("collection_1", collection_1, "ascending");
  assertSorted("collection_2", collection_2, "descending");
  assertSorted("collection_3", collection_3, "ascending");

  const ascending2 = [...collection_2].reverse();
  return mergeTwo(mergeTwo(collection_1, ascending2), collection_3);
}

function mergeTwo(a: readonly number[], b: readonly number[]): number[] {
  const result: number[] = [];
  let i = 0;
  let j = 0;

  while (i < a.length && j < b.length) {
    result.push(a[i] <= b[j] ? a[i++] : b[j++]);
  }
  while (i < a.length) result.push(a[i++]);
  while (j < b.length) result.push(b[j++]);

  return result;
}

function assertSorted(
  name: string,
  values: readonly number[],
  order: Order,
): void {
  for (let i = 0; i < values.length; i++) {
    const value = values[i];

    if (!Number.isInteger(value)) {
      throw new TypeError(`${name}[${i}] must be an integer, got ${value}`);
    }
    if (value < 0) {
      throw new RangeError(`${name}[${i}] must be >= 0, got ${value}`);
    }
    if (i > 0) {
      const previous = values[i - 1];
      const outOfOrder =
        order === "ascending" ? value < previous : value > previous;
      if (outOfOrder) {
        throw new RangeError(
          `${name} must be sorted ${order}, but ${name}[${i - 1}]=${previous} and ${name}[${i}]=${value}`,
        );
      }
    }
  }
}
