import test from 'node:test';
import assert from 'node:assert/strict';
import { createMarketSearchTool } from '../src/services/search-tool.js';

test('wraps the external market search service', async () => {
  const queries = [];
  const fakeSearch = {
    invoke: async ({ query }) => {
      queries.push(query);
      return {
        results: [{ url: 'https://market.example/asus', title: 'Market listing' }]
      };
    }
  };

  const searchTool = createMarketSearchTool({ tavilySearch: fakeSearch });
  const result = JSON.parse(
    await searchTool.invoke({ query: 'ASUS Vivobook current online price' })
  );

  assert.equal(queries.length, 1);
  assert.equal(result.results[0].url, 'https://market.example/asus');
});
