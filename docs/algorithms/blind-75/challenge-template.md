---
sidebar_position: 99
title: Challenge record template
---

# Challenge record template

Copy this structure when starting a problem. Keep folder names zero-padded and kebab-cased so GitHub and the Docusaurus sidebar stay in study order.

```text
docs/algorithms/blind-75/
  <topic>/
    <number>-<problem-slug>/
      index.md
      solution.js
      solution.test.js
```

For example: `docs/algorithms/blind-75/arrays-and-hashing/002-contains-duplicate/`.

## `index.md`

```md
---
sidebar_position: 2
sidebar_label: "002 Â· Contains Duplicate"
title: "002 Â· Contains Duplicate"
---

# Contains Duplicate

| Field            | Record         |
| ---------------- | -------------- |
| Status           | âœ… Solved     |
| Pattern          | Set membership |
| Time complexity  | `O(n)`         |
| Space complexity | `O(n)`         |
| First solved     | YYYY-MM-DD     |
| Next review      | YYYY-MM-DD     |

## Problem in one sentence

State the problem without copying the full prompt.

## Recognition cue

What wording or constraint should make me think of this pattern?

## Approach

Explain the steps and the invariant that remains true as the loop or recursion proceeds.

## Correctness sketch

Why does this return the desired result for every valid input?

## Implementation and tests

[Open `solution.js` on GitHub](https://github.com/av3000/av-docs/blob/main/<path-to-solution.js>) Â· [Open `solution.test.js` on GitHub](https://github.com/av3000/av-docs/blob/main/<path-to-solution.test.js>)

## Things to remember

- A likely mistake or edge case.
- A trade-off made by this approach.

## Review log

| Date       | Result             | Note                                      |
| ---------- | ------------------ | ----------------------------------------- |
| YYYY-MM-DD | âœ… First solution | What clicked, or what I missed initially. |
```

## `solution.js`

```js
function solve(input) {
  // Implement the chosen approach.
}

module.exports = { solve };
```

## `solution.test.js`

```js
const assert = require("node:assert/strict");
const test = require("node:test");

const { solve } = require("./solution");

test("describes the normal case", () => {
  assert.deepEqual(solve(/* input */) /* expected */);
});

test("describes an important edge case", () => {
  assert.deepEqual(solve(/* edge-case input */) /* expected */);
});
```

Finally, add the solved problem to the appropriate table in the [study tracker](./index.md), update its subtotal and update the overall progress at the top of that page.
