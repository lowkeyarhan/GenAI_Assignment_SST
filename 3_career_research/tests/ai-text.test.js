import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getTextContent,
  getFinalAgentText,
  collectToolSourceUrls,
  formatSourceAppendix,
  stripModelGeneratedUrls
} from '../src/services/aiText.js';

test('extracts text from strings and content blocks', () => {
  assert.equal(getTextContent('  direct answer  '), 'direct answer');
  assert.equal(
    getTextContent([
      { type: 'text', text: 'A' },
      { type: 'text', text: 'B' }
    ]),
    'A\nB'
  );
});

test('selects final assistant message, not tool output', () => {
  assert.equal(
    getFinalAgentText({
      messages: [
        { type: 'tool', content: 'internal result' },
        { type: 'ai', content: 'Final answer' }
      ]
    }),
    'Final answer'
  );
});

test('collects only valid HTTP(S) URLs from tool results', () => {
  const result = {
    messages: [
      {
        type: 'tool',
        content: JSON.stringify({
          results: [
            { url: 'https://example.com/a' },
            { url: 'javascript:alert(1)' },
            { url: 'https://example.com/a' }
          ]
        })
      }
    ]
  };
  assert.deepEqual(collectToolSourceUrls(result), ['https://example.com/a']);
  assert.match(formatSourceAppendix(['https://example.com/a']), /Sources retrieved/);
});

test('removes unverified model-generated URLs', () => {
  assert.equal(
    stripModelGeneratedUrls('See https://fake.example/page'),
    'See [unverified URL omitted]'
  );
  assert.equal(stripModelGeneratedUrls('See [this](https://fake.example/page)'), 'See ');
});
