import { tool } from 'langchain';
import { TavilySearch } from '@langchain/tavily';
import { z } from 'zod';

export function createMarketSearchTool({ tavilySearch, logger = console }) {
  const client =
    tavilySearch ||
    new TavilySearch({
      maxResults: 5,
      searchDepth: 'basic',
      includeRawContent: false
    });

  return tool(
    async ({ query }) => {
      logger.info?.(`[tool] tavily_market_search query=${query.slice(0, 180)}`);

      try {
        const result = await client.invoke({ query });
        return JSON.stringify(result);
      } catch (error) {
        logger.warn?.(`[tool] tavily_market_search failed: ${error?.message || 'unknown error'}`);
        return JSON.stringify({
          error: 'External market search is unavailable. Do not invent prices or source URLs.'
        });
      }
    },
    {
      name: 'tavily_market_search',
      description: 'Search online prices or specifications for an explicit market comparison.',
      schema: z.object({
        query: z.string().min(5).max(500).describe('A specific product and market comparison query')
      })
    }
  );
}
