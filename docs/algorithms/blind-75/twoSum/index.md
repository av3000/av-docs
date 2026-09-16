---
sidebar_position: 1
sidebar_label: "001 Â· Two Sum"
title: "001 Â· Two Sum"
---

# Two Sum

| Field            | Record                       |
| ---------------- | ---------------------------- |
| Status           | âœ… Solved                   |
| Pattern          | Hash map / complement lookup |
| Time complexity  | `O(n)`                       |
| Space complexity | `O(n)`                       |
| First solved     | 2026-08-23                   |
| Next review      | 2026-08-30                   |

## Problem in one sentence

Given an array and a target, return the indices of two different elements whose values add up to that target.

## Recognition cue

When I need to find a pair that satisfies a relationship such as `a + b = target`, rewrite it as: **for the current value, have I already seen its required complement?**

## Approach

Walk through the array once. For each value, calculate `target - value` and look for that complement in a map of values already visited.

Checking _before_ adding the current value is important: it prevents reusing the same element. If a complement is present, the map stores its earlier index, so the result is immediately available.

## Correctness sketch

If the array contains a valid pair, consider the moment the later element of that pair is visited. The earlier element has already been added to the map. The later element's calculated complement is exactly that earlier value, so the lookup succeeds and returns the two distinct indices.

## Implementation and tests

<!-- TODO: make this render the code as a snippet -->

[Open `solution` on GitHub](./two-sum.js)

## Things to remember

- The map is **value â†’ index**, not index â†’ value.
- Check for the complement before storing the current value.
- A brute-force nested loop is valid but costs `O(nÂ²)` time.
- The problem guarantees one answer; the implementation returns `[]` defensively when one is not present.

## Review log

| Date       | Result             | Note                                                                        |
| ---------- | ------------------ | --------------------------------------------------------------------------- |
| 2026-08-23 | âœ… First solution | Identified the complement/hash-map approach and its timeâ€“space trade-off. |
