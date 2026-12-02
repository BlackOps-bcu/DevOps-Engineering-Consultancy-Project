import test from 'node:test';
import assert from 'node:assert/strict';
import { ticketCounts, STATUS, PRIORITY } from '../src/logic.js';

test('counts open and resolved tickets correctly', () => {
  const result = ticketCounts([{ status: 'Open' }, { status: 'Resolved' }, { status: 'Open' }]);
  assert.deepEqual(result, { total: 3, open: 2, resolved: 1 });
});

test('only three supported status and priority values', () => {
  assert.deepEqual(STATUS, ['Open', 'In Progress', 'Resolved']);
  assert.deepEqual(PRIORITY, ['Low', 'Normal', 'High']);
});
