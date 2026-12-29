import assert from 'node:assert/strict';
import { test } from 'node:test';
import { headlineRuns, headlineText } from './headline.mjs';

test('splits a line into plain and blue runs', () => {
  assert.deepEqual(headlineRuns(['One *two* three', '*four*.']), [
    [
      { text: 'One ', blue: false },
      { text: 'two', blue: true },
      { text: ' three', blue: false },
    ],
    [
      { text: 'four', blue: true },
      { text: '.', blue: false },
    ],
  ]);
});

test('joins the lines into one sentence without the stars', () => {
  assert.equal(headlineText(['One *two*', 'three *four*.']), 'One two three four.');
});

test('refuses a star without its pair, naming the line', () => {
  assert.throws(() => headlineRuns(['fine', 'one *two']), /"one \*two" has a \* without its pair/);
});
