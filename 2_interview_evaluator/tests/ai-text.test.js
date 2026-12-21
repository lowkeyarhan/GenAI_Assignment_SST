import test from 'node:test';
import assert from 'node:assert/strict';
import { getTextContent, isNonEmptyString } from '../src/services/aiText.js';

test('extracts text from strings and content blocks', () => {
  assert.equal(getTextContent('  direct answer  '), 'direct answer');
  assert.equal(
    getTextContent([
      { type: 'text', text: 'A' },
      { type: 'text', text: 'B' }
    ]),
    'A\nB'
  );
  assert.equal(getTextContent(null), '');
});

test('recognizes required non-empty strings', () => {
  assert.equal(isNonEmptyString('hello'), true);
  assert.equal(isNonEmptyString('  '), false);
  assert.equal(isNonEmptyString(4), false);
});
