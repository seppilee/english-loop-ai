import assert from 'node:assert/strict';
import { test } from 'node:test';
import { practiceMode, recentPracticeDates } from '../lib/practice-window';

test('today and four separate catch-up dates cross the year boundary', () => {
  assert.deepEqual(recentPracticeDates('2027-01-02'), ['2027-01-02', '2027-01-01', '2026-12-31', '2026-12-30', '2026-12-29']);
  for (const date of recentPracticeDates('2027-01-02')) assert.equal(practiceMode('2027-01-02', date, false), 'catch-up');
});

test('a completed or expired assignment is review-only', () => {
  assert.equal(practiceMode('2027-01-02', '2027-01-01', true), 'review');
  assert.equal(practiceMode('2027-01-02', '2026-12-28', false), 'review');
});

test('rejects future and malformed assignments', () => {
  assert.equal(practiceMode('2027-01-02', '2027-01-03', false), 'unavailable');
  assert.equal(practiceMode('2027-01-02', '2026-11-31', false), 'unavailable');
});
