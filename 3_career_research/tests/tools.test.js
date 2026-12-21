import test from 'node:test';
import assert from 'node:assert/strict';
import { createSearchTool } from '../src/services/search-tool.js';

test('wraps Tavily search and logs tool execution', async () => {
  const calls = [];
  const logs = [];
  const fakeTavily = {
    invoke: async ({ query }) => {
      calls.push(query);
      return {
        results: [{ title: 'Backend role', url: 'https://jobs.example/backend' }]
      };
    }
  };

  const searchTool = createSearchTool({
    tavilySearch: fakeTavily,
    logger: { info: (message) => logs.push(message) }
  });

  const result = JSON.parse(await searchTool.invoke({ query: 'Backend developer roles in India' }));

  assert.equal(calls.length, 1);
  assert.equal(result.results[0].url, 'https://jobs.example/backend');
  assert.equal(logs.length, 1);
});
