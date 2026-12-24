# merge-sorted-collections

`merge(collection_1, collection_2, collection_3): number[]` returns all elements sorted ascending.

- `collection_1` and `collection_3` are sorted ascending (min 0 → max).
- `collection_2` is sorted descending (max → min 0).
- No sort function is used. The function does a linear merge, which runs in O(n) time.
- Invalid input throws: `TypeError` for a non-integer, `RangeError` for a negative value or a collection in the wrong order.

## Setup

Requires [Node.js](https://nodejs.org) 22.12+, 24+ or 26+ (Vitest does not support Node 23 or 25).

```bash
git clone https://github.com/Jirapon1110/merge-sorted-collections.git
cd merge-sorted-collections
npm install
```

## Run the code

```bash
npm start
```

Output:

```
collection_1: [1,4,7,10]
collection_2: [9,6,3,0]
collection_3: [2,5,8,11]
merged      : [0,1,2,3,4,5,6,7,8,9,10,11]
```

## Run the unit tests

```bash
npm test            # unit tests
npm run typecheck   # type-check the source and tests
```

## Files

- `src/merge.ts`: the implementation
- `src/main.ts`: the demo
- `test/merge.test.ts`: the unit tests (Vitest)
