import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizeTopic, getUniversityInformation } from '../src/models/domain.js';

test('normalizes casing and extra whitespace', () => {
  assert.equal(normalizeTopic('  Library   Hours '), 'library hours');
});

test('returns the stored information for a known topic', () => {
  assert.deepEqual(getUniversityInformation(' Fees '), {
    found: true,
    topic: 'fees',
    information: 'The semester fee payment deadline is December 5.'
  });
});

test('does not invent information for an unknown topic', () => {
  assert.deepEqual(getUniversityInformation('hostel wifi password'), {
    found: false,
    topic: 'hostel wifi password',
    information: null
  });
});
