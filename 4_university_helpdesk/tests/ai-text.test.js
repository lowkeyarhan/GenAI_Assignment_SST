import test from 'node:test';
import assert from 'node:assert/strict';
import { getTextContent, getFinalAgentText } from '../src/services/aiText.js';

test('extracts text content blocks', () => {
  assert.equal(
    getTextContent([
      { type: 'text', text: 'A' },
      { type: 'text', text: 'B' }
    ]),
    'A\nB'
  );
});

test('selects the final assistant message rather than tool output', () => {
  assert.equal(
    getFinalAgentText({
      messages: [
        { type: 'tool', content: 'internal data' },
        { type: 'ai', content: 'Final answer' }
      ]
    }),
    'Final answer'
  );
  assert.equal(getFinalAgentText({ messages: [] }), '');
});
